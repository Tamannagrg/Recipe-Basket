import express from "express";
import pool from "../config/db.js";

const router = express.Router();

// Get all orders with basic info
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
      items: itemsResult.rows
    });
  } catch (err) {
    console.error("Error fetching admin order details:", err);
    res.status(500).json({ error: "Failed to fetch order details" });
  }
});

// Update order status
router.put("/orders/:order_id/status", async (req, res) => {
  const order_id = parseInt(req.params.order_id, 10);
  const { order_status } = req.body;

  const allowedStatuses = [
    "Confirmed",
    "Preparing",
    "Out for Delivery",
    "Delivered",
    "Cancelled"
  ];

  if (!order_status) {
    return res.status(400).json({ error: "order_status is required" });
  }

  if (!allowedStatuses.includes(order_status)) {
    return res.status(400).json({ error: "Invalid order status" });
  }

  try {
    const result = await pool.query(
      `UPDATE orders
       SET order_status = $1
       WHERE order_id = $2
       RETURNING *`,
      [order_status, order_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json({
      message: "Order status updated successfully",
      order: result.rows[0]
    });
  } catch (err) {
    console.error("Error updating order status:", err);
    res.status(500).json({ error: "Failed to update order status" });
  }
});

// Update payment status
router.put("/orders/:order_id/payment-status", async (req, res) => {
  const order_id = parseInt(req.params.order_id, 10);
  const { payment_status } = req.body;

  const allowedPaymentStatuses = [
    "Pending",
    "Paid",
    "Failed",
    "Refunded"
  ];

  if (!payment_status) {
    return res.status(400).json({ error: "payment_status is required" });
  }

  if (!allowedPaymentStatuses.includes(payment_status)) {
    return res.status(400).json({ error: "Invalid payment status" });
  }

  try {
    const result = await pool.query(
      `UPDATE orders
       SET payment_status = $1
       WHERE order_id = $2
       RETURNING *`,
      [payment_status, order_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json({
      message: "Payment status updated successfully",
      order: result.rows[0]
    });
  } catch (err) {
    console.error("Error updating payment status:", err);
    res.status(500).json({ error: "Failed to update payment status" });
  }
});

export default router;