import express from "express";
import pool from "../config/db.js";

const router = express.Router();

function getAllowedNextStatuses(currentStatus) {
  const flow = {
    Placed: ["Confirmed", "Cancelled"],
    Confirmed: ["Preparing", "Cancelled"],
    Preparing: ["Out for Delivery", "Cancelled"],
    "Out for Delivery": ["Delivered"],
    Delivered: [],
    Cancelled: [],
  };

  return flow[currentStatus] || [];
}

// Get all orders
router.get("/orders", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
          o.order_id,
          o.user_id,
          u.full_name AS customer_name,
          u.email,
          o.full_name,
          o.phone,
          o.address,
          o.city,
          o.landmark,
          o.delivery_note,
          o.payment_method,
          o.payment_status,
          o.order_status,
          o.subtotal,
          o.delivery_charge,
          o.total_amount,
          o.cancel_reason,
          o.cancelled_by,
          o.cancelled_at,
          o.created_at
       FROM orders o
       JOIN users u ON o.user_id = u.user_id
       ORDER BY o.created_at DESC`
    );

    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching admin orders:", err);
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

// Get one order with items
router.get("/orders/:order_id", async (req, res) => {
  const order_id = parseInt(req.params.order_id, 10);

  try {
    const orderResult = await pool.query(
      `SELECT 
          o.order_id,
          o.user_id,
          u.full_name AS customer_name,
          u.email,
          o.full_name,
          o.phone,
          o.address,
          o.city,
          o.landmark,
          o.delivery_note,
          o.payment_method,
          o.payment_status,
          o.order_status,
          o.subtotal,
          o.delivery_charge,
          o.total_amount,
          o.cancel_reason,
          o.cancelled_by,
          o.cancelled_at,
          o.created_at
       FROM orders o
       JOIN users u ON o.user_id = u.user_id
       WHERE o.order_id = $1`,
      [order_id]
    );

    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    const itemsResult = await pool.query(
      `SELECT *
       FROM order_items
       WHERE order_id = $1
       ORDER BY order_item_id ASC`,
      [order_id]
    );

    res.json({
      order: orderResult.rows[0],
      items: itemsResult.rows,
    });
  } catch (err) {
    console.error("Error fetching admin order details:", err);
    res.status(500).json({ error: "Failed to fetch order details" });
  }
});

// Update order status
router.put("/orders/:order_id/status", async (req, res) => {
  const client = await pool.connect();

  try {
    const order_id = parseInt(req.params.order_id, 10);
    const { order_status, cancel_reason } = req.body;

    if (!order_status) {
      return res.status(400).json({ error: "order_status is required" });
    }

    await client.query("BEGIN");

    const currentOrderResult = await client.query(
      `SELECT *
       FROM orders
       WHERE order_id = $1
       FOR UPDATE`,
      [order_id]
    );

    if (currentOrderResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "Order not found" });
    }

    const currentOrder = currentOrderResult.rows[0];
    const currentStatus = currentOrder.order_status;
    const allowedNextStatuses = getAllowedNextStatuses(currentStatus);

    if (!allowedNextStatuses.includes(order_status)) {
      await client.query("ROLLBACK");
      return res.status(400).json({
        error: `Invalid status transition from ${currentStatus} to ${order_status}`,
      });
    }

    let newPaymentStatus = currentOrder.payment_status;
    let newCancelReason = currentOrder.cancel_reason;
    let newCancelledBy = currentOrder.cancelled_by;
    let newCancelledAt = currentOrder.cancelled_at;

    // If admin cancels the order
    if (order_status === "Cancelled") {
      if (!cancel_reason || !cancel_reason.trim()) {
        await client.query("ROLLBACK");
        return res.status(400).json({
          error: "Cancellation reason is required",
        });
      }

      newCancelReason = cancel_reason.trim();
      newCancelledBy = "admin";
      newCancelledAt = new Date();

      if (currentOrder.payment_status === "Paid") {
        newPaymentStatus = "Refunded";
      }
    }

    // If COD order is delivered, mark payment as paid
    if (
      order_status === "Delivered" &&
      currentOrder.payment_method === "COD"
    ) {
      newPaymentStatus = "Paid";
    }

    const shouldResetCancelSeen =
      order_status === "Cancelled" && newCancelledBy === "admin";

    const result = await client.query(
      `UPDATE orders
       SET order_status = $1,
           payment_status = $2,
           cancel_reason = $3,
           cancelled_by = $4,
           cancelled_at = $5,
           cancel_seen_by_customer = $6
       WHERE order_id = $7
       RETURNING *`,
      [
        order_status,
        newPaymentStatus,
        newCancelReason,
        newCancelledBy,
        newCancelledAt,
        shouldResetCancelSeen ? false : currentOrder.cancel_seen_by_customer,
        order_id,
      ]
    );

    await client.query("COMMIT");

    res.json({
      message: "Order status updated successfully",
      order: result.rows[0],
    });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Error updating order status:", err);
    res.status(500).json({ error: "Failed to update order status" });
  } finally {
    client.release();
  }
});


// Low stock alerts
router.get("/low-stock-alerts", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        p.product_id,
        i.ingredient_name,
        b.brand_name,
        p.weight,
        GREATEST(
          COALESCE(pu.total_purchased, 0) - COALESCE(oi.total_ordered, 0),
          0
        ) AS stock_quantity,
        CASE
          WHEN GREATEST(COALESCE(pu.total_purchased, 0) - COALESCE(oi.total_ordered, 0), 0) = 0 THEN 'out_of_stock'
          WHEN GREATEST(COALESCE(pu.total_purchased, 0) - COALESCE(oi.total_ordered, 0), 0) <= 5 THEN 'low_stock'
          ELSE 'in_stock'
        END AS stock_status
      FROM products p
      JOIN ingredients i ON p.ingredient_id = i.ingredient_id
      JOIN brands b ON p.brand_id = b.brand_id
      LEFT JOIN (
        SELECT product_id, SUM(quantity) AS total_purchased
        FROM purchases
        GROUP BY product_id
      ) pu ON pu.product_id = p.product_id
      LEFT JOIN (
        SELECT oi.product_id, SUM(oi.quantity) AS total_ordered
        FROM order_items oi
        JOIN orders o ON o.order_id = oi.order_id
        WHERE o.order_status IN ('Placed', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered')
        GROUP BY oi.product_id
      ) oi ON oi.product_id = p.product_id
      WHERE GREATEST(COALESCE(pu.total_purchased, 0) - COALESCE(oi.total_ordered, 0), 0) <= 5
      ORDER BY stock_quantity ASC, i.ingredient_name, b.brand_name
    `);

    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching low stock alerts:", err);
    res.status(500).json({ error: "Failed to fetch low stock alerts" });
  }
});

export default router;