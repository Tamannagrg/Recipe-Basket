import express from "express";
import pool from "../config/db.js";

const router = express.Router();

router.post("/cart", async (req, res) => {
    if (!req.body) {
      return res.status(400).json({ error: "Request body missing" });
    }
  
    const { user_id } = req.body;
  
    if (!user_id) {
      return res.status(400).json({ error: "user_id is required" });
    }
  
    try {
      const existingCart = await pool.query(
        "SELECT * FROM cart WHERE user_id = $1",
        [user_id]
      );
  
      if (existingCart.rows.length > 0) {
        return res.json(existingCart.rows[0]);
      }
  
      const newCart = await pool.query(
        "INSERT INTO cart (user_id) VALUES ($1) RETURNING *",
        [user_id]
      );
  
      res.json(newCart.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).send("Error creating cart");
    }
  });

  router.post("/cart/add", async (req, res) => {
    const { cart_id, product_id, ingredient_id } = req.body;
  
    if (!cart_id || !product_id || !ingredient_id) {
      return res.status(400).json({ error: "cart_id, product_id, ingredient_id are required" });
    }
  
    try {
      // 1️⃣ Check total stock from purchases
      const stockQuery = await pool.query(
        `SELECT COALESCE(SUM(quantity),0) AS total_stock
         FROM purchases
         WHERE product_id = $1`,
        [product_id]
      );
      const totalStock = parseInt(stockQuery.rows[0].total_stock);
  
      // 2️⃣ Check quantity already in cart (active + inactive)
      const cartQuery = await pool.query(
        `SELECT COALESCE(SUM(quantity),0) AS in_cart
         FROM cart_items
         WHERE product_id = $1 AND cart_id = $2`,
        [product_id, cart_id]
      );
      const inCart = parseInt(cartQuery.rows[0].in_cart);
  
      if (inCart + 1 > totalStock) {
        return res.status(400).json({ error: "Not enough stock available" });
      }
  
      // 3️⃣ Check if item already exists (active or inactive)
      const existingItem = await pool.query(
        `SELECT * FROM cart_items 
         WHERE cart_id = $1 AND ingredient_id = $2`,
        [cart_id, ingredient_id]
      );
  
      if (existingItem.rows.length > 0) {
        // Reactivate if inactive, and increase quantity
        const updated = await pool.query(
          `UPDATE cart_items
           SET quantity = quantity + 1,
               is_active = TRUE
           WHERE cart_item_id = $1
           RETURNING *`,
          [existingItem.rows[0].cart_item_id]
        );
        return res.json(updated.rows[0]);
      }
  
      // 4️⃣ Insert new item if it doesn't exist
      const newItem = await pool.query(
        `INSERT INTO cart_items (cart_id, product_id, ingredient_id)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [cart_id, product_id, ingredient_id]
      );
  
      res.json(newItem.rows[0]);
  
    } catch (err) {
      console.error("Error adding to cart with stock/reactivate:", err);
      res.status(500).send("Error adding to cart");
    }
  });

  router.get("/cart/:cart_id", async (req, res) => {
    const { cart_id } = req.params;
  
    try {
      // Fetch all active cart items with product, ingredient, brand details
      const itemsQuery = await pool.query(
        `SELECT ci.cart_item_id,
                ci.quantity,
                ci.is_active,
                p.product_id,
                p.weight,
                p.price,
                i.ingredient_name,
                b.brand_name
         FROM cart_items ci
         LEFT JOIN products p ON ci.product_id = p.product_id
         LEFT JOIN ingredients i ON ci.ingredient_id = i.ingredient_id
         LEFT JOIN brands b ON p.brand_id = b.brand_id
         WHERE ci.cart_id = $1`,
        [cart_id]
      );
  
      const items = itemsQuery.rows.map(item => {
        // If product price or quantity is missing, mark as out of stock
        const outOfStock = !item.price || item.quantity <= 0;
  
        return {
          cart_item_id: item.cart_item_id,
          ingredient_name: item.ingredient_name,
          brand_name: item.brand_name,
          product_id: item.product_id,
          weight: item.weight,
          quantity: outOfStock ? 0 : item.quantity,
          price: outOfStock ? 0 : item.price,
          outOfStock
        };
      });
  
      // Calculate total price
      const total_price = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
      res.json({
        cart_id,
        items,
        total_price
      });
  
    } catch (err) {
      console.error("Error fetching cart items:", err);
      res.status(500).json({ error: "Error fetching cart items" });
    }
  });

  router.post("/cart/increase", async (req, res) => {
    let { cart_item_id, amount } = req.body;
    amount = amount || 1;
  
    if (!cart_item_id) return res.status(400).json({ error: "cart_item_id required" });
  
    try {
        // 1️⃣ Find the item WITHOUT filtering by is_active
        const itemQuery = await pool.query(
            `SELECT product_id, quantity, is_active FROM cart_items WHERE cart_item_id = $1`,
            [cart_item_id]
        );
        
        if (itemQuery.rows.length === 0) return res.status(404).json({ error: "Cart item not found" });
        
        const product_id = itemQuery.rows[0].product_id;
        const currentQty = itemQuery.rows[0].quantity;
        const wasInactive = !itemQuery.rows[0].is_active;
        
        // 2️⃣ Stock check remains the same
        const stockQuery = await pool.query(
            `SELECT COALESCE(SUM(quantity),0) AS total_stock
            FROM purchases
            WHERE product_id = $1`,
            [product_id]
        );
        const totalStock = parseInt(stockQuery.rows[0].total_stock);
        
        if (currentQty + amount > totalStock) {
            return res.status(400).json({ error: "Not enough stock available" });
        }
        
        // 3️⃣ Update quantity and reactivate if it was inactive
        const updated = await pool.query(
            `UPDATE cart_items
            SET quantity = quantity + $1,
                is_active = TRUE
            WHERE cart_item_id = $2
            RETURNING *`,
            [amount, cart_item_id]
        );
        
        res.json(updated.rows[0]);
  
    } catch (err) {
      console.error("Error increasing quantity with stock check:", err);
      res.status(500).send("Error increasing quantity");
    }
  });

  router.post("/cart/decrease", async (req, res) => {
    let { cart_item_id, amount } = req.body;
    amount = amount || 1;
  
    if (!cart_item_id) return res.status(400).json({ error: "cart_item_id required" });
  
    try {
      const item = await pool.query(
        `SELECT quantity FROM cart_items WHERE cart_item_id = $1 AND is_active = TRUE`,
        [cart_item_id]
      );
  
      if (item.rows.length === 0) return res.status(404).json({ error: "Cart item not found" });
  
      let newQty = item.rows[0].quantity - amount;
  
      if (newQty <= 0) {
        // soft delete
        const removed = await pool.query(
          `UPDATE cart_items SET is_active = FALSE, quantity = 0 WHERE cart_item_id = $1 RETURNING *`,
          [cart_item_id]
        );
        return res.json(removed.rows[0]);
      }
  
      const updated = await pool.query(
        `UPDATE cart_items SET quantity = $1 WHERE cart_item_id = $2 RETURNING *`,
        [newQty, cart_item_id]
      );
  
      res.json(updated.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).send("Error decreasing quantity");
    }
  });

  router.post("/cart/remove", async (req, res) => {
    const { cart_item_id } = req.body;
  
    if (!cart_item_id) return res.status(400).json({ error: "cart_item_id required" });
  
    try {
      const removed = await pool.query(
        `UPDATE cart_items SET is_active = FALSE WHERE cart_item_id = $1 RETURNING *`,
        [cart_item_id]
      );
  
      if (removed.rows.length === 0) return res.status(404).json({ error: "Cart item not found" });
  
      res.json(removed.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).send("Error removing cart item");
    }
  });

  router.post("/cart/switch", async (req, res) => {
    const { cart_item_id, new_product_id } = req.body;
  
    if (!cart_item_id || !new_product_id)
      return res.status(400).json({ error: "cart_item_id and new_product_id required" });
  
    try {
      const updated = await pool.query(
        `UPDATE cart_items
         SET product_id = $1
         WHERE cart_item_id = $2 AND is_active = TRUE
         RETURNING *`,
        [new_product_id, cart_item_id]
      );
  
      if (updated.rows.length === 0) return res.status(404).json({ error: "Cart item not found" });
  
      res.json(updated.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).send("Error switching product");
    }
  });
  export default router;