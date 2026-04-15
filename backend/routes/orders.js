import express from "express";
import pool from "../config/db.js";

const router = express.Router();

// Create order
router.post("/orders", async (req, res) => {
  const client = await pool.connect();

  try {
    const {
      user_id,
      full_name,
      phone,
      address,
      city,
      landmark,
      delivery_note,
      payment_method,
    } = req.body;

    if (!user_id) {
      return res.status(400).json({ error: "user_id is required" });
    }

    if (!full_name || !phone || !address || !city || !payment_method) {
      return res.status(400).json({
        error: "full_name, phone, address, city and payment_method are required",
      });
    }

    await client.query("BEGIN");

    const cartResult = await client.query(
      `SELECT * FROM cart WHERE user_id = $1`,
      [user_id]
    );

    if (cartResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(400).json({ error: "Cart not found for this user" });
    }

    const cart_id = cartResult.rows[0].cart_id;

    const cartItemsQuery = await client.query(
      `SELECT
          ci.cart_item_id,
          ci.quantity,
          ci.is_active,
          p.product_id,
          p.weight,
          p.price,
          i.ingredient_id,
          i.ingredient_name,
          b.brand_name,
          GREATEST(
            COALESCE(pu.total_purchased, 0) - COALESCE(oi.total_ordered, 0),
            0
          ) AS stock,
          COALESCE(
            json_agg(
              DISTINCT jsonb_build_object(
                'recipe_id', r.recipe_id,
                'recipe_name', r.recipe_name,
                'recipe_image', r.image
              )
            ) FILTER (WHERE r.recipe_id IS NOT NULL),
            '[]'
          ) AS linked_recipes
       FROM cart_items ci
       LEFT JOIN products p ON ci.product_id = p.product_id
       LEFT JOIN ingredients i ON ci.ingredient_id = i.ingredient_id
       LEFT JOIN brands b ON p.brand_id = b.brand_id
       LEFT JOIN cart_item_recipes cir ON ci.cart_item_id = cir.cart_item_id
       LEFT JOIN recipes r ON cir.recipe_id = r.recipe_id
       LEFT JOIN (
         SELECT product_id, SUM(quantity) AS total_purchased
         FROM purchases
         GROUP BY product_id
       ) pu ON p.product_id = pu.product_id
       LEFT JOIN (
         SELECT oi.product_id, SUM(oi.quantity) AS total_ordered
         FROM order_items oi
         JOIN orders o ON o.order_id = oi.order_id
         WHERE o.order_status IN ('Confirmed', 'Preparing', 'Out for Delivery', 'Delivered')
         GROUP BY oi.product_id
       ) oi ON p.product_id = oi.product_id
       WHERE ci.cart_id = $1 AND ci.is_active = TRUE AND ci.quantity > 0
       GROUP BY
        ci.cart_item_id,
        ci.quantity,
        ci.is_active,
        p.product_id,
        p.weight,
        p.price,
        i.ingredient_id,
        i.ingredient_name,
        b.brand_name,
        pu.total_purchased,
        oi.total_ordered
       ORDER BY ci.cart_item_id`,
      [cart_id]
    );

    const cartItems = cartItemsQuery.rows;

    if (cartItems.length === 0) {
      await client.query("ROLLBACK");
      return res.status(400).json({ error: "Your cart is empty" });
    }

    const availableItems = cartItems.filter((item) => {
      const stock = parseInt(item.stock, 10);
      return stock > 0 && item.quantity <= stock;
    });

    const removedItems = cartItems.filter((item) => {
      const stock = parseInt(item.stock, 10);
      return stock <= 0 || item.quantity > stock;
    });

    if (availableItems.length === 0) {
      await client.query("ROLLBACK");
      return res.status(400).json({
        error: "No items in your cart are currently in stock",
      });
    }

    const subtotal = availableItems.reduce(
      (sum, item) => sum + Number(item.price) * Number(item.quantity),
      0
    );

    const delivery_charge = 100;
    const total_amount = subtotal + delivery_charge;

    const initialPaymentStatus = "Pending";
    const initialOrderStatus =
      payment_method === "COD" ? "Placed" : "Pending Payment";

    const orderResult = await client.query(
      `INSERT INTO orders
      (
        cart_id,
        user_id,
        full_name,
        phone,
        address,
        city,
        landmark,
        delivery_note,
        payment_method,
        payment_status,
        order_status,
        subtotal,
        delivery_charge,
        total_amount
      )
      VALUES
      ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *`,
      [
        cart_id,
        user_id,
        full_name,
        phone,
        address,
        city,
        landmark || null,
        delivery_note || null,
        payment_method,
        initialPaymentStatus,
        initialOrderStatus,
        subtotal,
        delivery_charge,
        total_amount,
      ]
    );

    const order = orderResult.rows[0];

    for (const item of availableItems) {
      await client.query(
        `INSERT INTO order_items
        (
          order_id,
          product_id,
          ingredient_id,
          ingredient_name,
          brand_name,
          weight,
          quantity,
          price,
          recipe_id
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          order.order_id,
          item.product_id,
          item.ingredient_id,
          item.ingredient_name,
          item.brand_name,
          item.weight,
          item.quantity,
          item.price,
          item.linked_recipes?.[0]?.recipe_id || null,
        ]
      );
    }

    if (payment_method === "COD") {
      await client.query(`DELETE FROM cart_items WHERE cart_id = $1`, [cart_id]);
    }

    await client.query("COMMIT");

    return res.status(201).json({
      message: "Order placed successfully",
      order_id: order.order_id,
      total_amount: Number(order.total_amount),
      payment_status: order.payment_status,
      payment_method: order.payment_method,
      order_status: order.order_status,
      removed_items: removedItems.map((item) => item.ingredient_name),
    });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Order creation error:", err);
    return res.status(500).json({ error: "Failed to create order" });
  } finally {
    client.release();
  }
});

// Get orders of logged in user
router.get("/orders/user/:user_id", async (req, res) => {
  const user_id = parseInt(req.params.user_id, 10);

  try {
    const ordersResult = await pool.query(
      `SELECT *
       FROM orders
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [user_id]
    );

    res.json(ordersResult.rows);
  } catch (err) {
    console.error("Error fetching user orders:", err);
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

// Get one order with items
router.get("/orders/:order_id", async (req, res) => {
  const order_id = parseInt(req.params.order_id, 10);

  try {
    const orderResult = await pool.query(
      `SELECT *
       FROM orders
       WHERE order_id = $1`,
      [order_id]
    );

    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    const itemsResult = await pool.query(
      `SELECT *
       FROM order_items
       WHERE order_id = $1`,
      [order_id]
    );

    res.json({
      order: orderResult.rows[0],
      items: itemsResult.rows,
    });
  } catch (err) {
    console.error("Error fetching order details:", err);
    res.status(500).json({ error: "Failed to fetch order details" });
  }
});

// Customer cancel order
router.put("/orders/:order_id/cancel", async (req, res) => {
  const client = await pool.connect();

  try {
    const order_id = parseInt(req.params.order_id, 10);
    const { user_id } = req.body;

    if (!order_id || !user_id) {
      return res.status(400).json({ error: "order_id and user_id are required" });
    }

    await client.query("BEGIN");

    const orderResult = await client.query(
      `SELECT *
       FROM orders
       WHERE order_id = $1 AND user_id = $2
       FOR UPDATE`,
      [order_id, user_id]
    );

    if (orderResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "Order not found" });
    }

    const order = orderResult.rows[0];

    if (!["Placed", "Confirmed"].includes(order.order_status)) {
      await client.query("ROLLBACK");
      return res.status(400).json({
        error: "You can only cancel orders that are still Placed or Confirmed",
      });
    }

    if (order.order_status === "Cancelled") {
      await client.query("ROLLBACK");
      return res.status(400).json({ error: "Order is already cancelled" });
    }

    const newPaymentStatus =
      order.payment_status === "Paid" ? "Refunded" : order.payment_status;

    const updateResult = await client.query(
      `UPDATE orders
       SET order_status = $1,
           payment_status = $2,
           cancel_reason = $3,
           cancelled_by = $4,
           cancelled_at = NOW(),
           cancel_seen_by_customer = TRUE
       WHERE order_id = $5
       RETURNING *`,
      [
        "Cancelled",
        newPaymentStatus,
        "Cancelled by customer",
        "customer",
        order_id,
      ]
    );

    await client.query("COMMIT");

    res.json({
      message: "Order cancelled successfully",
      order: updateResult.rows[0],
    });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Error cancelling order:", err);
    res.status(500).json({ error: "Failed to cancel order" });
  } finally {
    client.release();
  }
});

// Reorder: add previous order items back to cart
router.post("/orders/:order_id/reorder", async (req, res) => {
  const client = await pool.connect();

  try {
    const order_id = parseInt(req.params.order_id, 10);
    const { user_id } = req.body;

    if (!order_id || !user_id) {
      return res.status(400).json({ error: "order_id and user_id are required" });
    }

    await client.query("BEGIN");

    // 1. Find the order
    const orderResult = await client.query(
      `SELECT * FROM orders WHERE order_id = $1 AND user_id = $2`,
      [order_id, user_id]
    );

    if (orderResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "Order not found" });
    }

    // 2. Get or create cart for user
    let cartResult = await client.query(`SELECT * FROM cart WHERE user_id = $1`, [
      user_id,
    ]);

    let cart_id;

    if (cartResult.rows.length === 0) {
      const newCart = await client.query(
        `INSERT INTO cart (user_id) VALUES ($1) RETURNING *`,
        [user_id]
      );
      cart_id = newCart.rows[0].cart_id;
    } else {
      cart_id = cartResult.rows[0].cart_id;
    }

    // 3. Get order items
    const orderItemsResult = await client.query(
      `SELECT * FROM order_items WHERE order_id = $1`,
      [order_id]
    );

    const orderItems = orderItemsResult.rows;

    if (orderItems.length === 0) {
      await client.query("ROLLBACK");
      return res.status(400).json({ error: "No items found in this order" });
    }

    // 4. Add each item to cart
    for (const item of orderItems) {
      const existingItem = await client.query(
        `SELECT * FROM cart_items
         WHERE cart_id = $1 AND ingredient_id = $2`,
        [cart_id, item.ingredient_id]
      );

      let cart_item_id;

      if (existingItem.rows.length > 0) {
        cart_item_id = existingItem.rows[0].cart_item_id;

        await client.query(
          `UPDATE cart_items
           SET product_id = $1,
               quantity = quantity + $2,
               is_active = TRUE
           WHERE cart_item_id = $3`,
          [item.product_id, item.quantity, cart_item_id]
        );
      } else {
        const insertedCartItem = await client.query(
          `INSERT INTO cart_items (cart_id, product_id, ingredient_id, quantity, is_active)
           VALUES ($1, $2, $3, $4, TRUE)
           RETURNING cart_item_id`,
          [cart_id, item.product_id, item.ingredient_id, item.quantity]
        );
        cart_item_id = insertedCartItem.rows[0].cart_item_id;
      }
    
      if (item.recipe_id) {
        await client.query(
          `INSERT INTO cart_item_recipes (cart_item_id, recipe_id)
           VALUES ($1, $2)
           ON CONFLICT DO NOTHING`,
          [cart_item_id, item.recipe_id]
        );
      }
    }

    await client.query("COMMIT");

    res.json({
      message: "Items added to cart successfully",
      cart_id,
    });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Reorder error:", err);
    res.status(500).json({ error: "Failed to reorder items" });
  } finally {
    client.release();
  }
});

// Get unseen admin-cancelled order notifications for user
router.get("/orders/user/:user_id/cancel-notifications", async (req, res) => {
  const user_id = parseInt(req.params.user_id, 10);

  try {
    const result = await pool.query(
      `SELECT
          order_id,
          order_status,
          payment_status,
          cancel_reason,
          cancelled_by,
          cancelled_at,
          total_amount,
          created_at
       FROM orders
       WHERE user_id = $1
         AND order_status = 'Cancelled'
         AND cancelled_by = 'admin'
         AND cancel_seen_by_customer = FALSE
       ORDER BY cancelled_at DESC`,
      [user_id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching cancel notifications:", err);
    res.status(500).json({ error: "Failed to fetch cancel notifications" });
  }
});

// Mark admin cancellation notifications as seen
router.put("/orders/mark-cancel-notifications-seen", async (req, res) => {
  const { user_id, order_ids } = req.body;

  if (!user_id || !Array.isArray(order_ids) || order_ids.length === 0) {
    return res.status(400).json({
      error: "user_id and order_ids are required",
    });
  }

  try {
    const result = await pool.query(
      `UPDATE orders
       SET cancel_seen_by_customer = TRUE
       WHERE user_id = $1
         AND order_id = ANY($2::int[])
         AND order_status = 'Cancelled'
         AND cancelled_by = 'admin'
       RETURNING order_id`,
      [user_id, order_ids]
    );

    res.json({
      message: "Cancel notifications marked as seen",
      updated_order_ids: result.rows.map((row) => row.order_id),
    });
  } catch (err) {
    console.error("Error marking cancel notifications as seen:", err);
    res.status(500).json({
      error: "Failed to mark cancel notifications as seen",
    });
  }
});

export default router;