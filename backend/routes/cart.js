import express from "express";
import pool from "../config/db.js";

const router = express.Router();

router.post("/cart", async (req, res) => {
  const { user_id } = req.body;

  if (!user_id) {
    return res.status(400).json({ error: "user_id is required" });
  }

  try {
    // Try to get existing cart
    const existingCart = await pool.query(
      "SELECT * FROM cart WHERE user_id = $1",
      [user_id]
    );

    if (existingCart.rows.length > 0) {
      return res.json(existingCart.rows[0]);
    }

    // Insert new cart
    const newCart = await pool.query(
      "INSERT INTO cart (user_id) VALUES ($1) RETURNING *",
      [user_id]
    );

    res.json(newCart.rows[0]);

  } catch (err) {
    // 🔥 Handle duplicate error (IMPORTANT)
    if (err.code === "23505") {
      const existingCart = await pool.query(
        "SELECT * FROM cart WHERE user_id = $1",
        [user_id]
      );
      return res.json(existingCart.rows[0]);
    }

    console.error(err);
    res.status(500).send("Error creating cart");
  }
});

router.post("/cart/add", async (req, res) => {
  const { cart_id, product_id, ingredient_id, recipe_id } = req.body;

  if (!cart_id || !product_id || !ingredient_id) {
    return res.status(400).json({
      error: "cart_id, product_id and ingredient_idare required",
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Check if same product already exists in cart
    const existingItem = await client.query(
      `SELECT *
       FROM cart_items
       WHERE cart_id = $1
         AND product_id = $2
         AND ingredient_id = $3
         AND is_active = TRUE
       LIMIT 1`,
      [cart_id, product_id, ingredient_id]
    );

    let cartItemId;

    if (existingItem.rows.length > 0) {
      cartItemId = existingItem.rows[0].cart_item_id;

      // increase quantity by 1
      await client.query(
        `UPDATE cart_items
         SET quantity = quantity + 1
         WHERE cart_item_id = $1`,
        [cartItemId]
      );
    } else {
      const insertedItem = await client.query(
        `INSERT INTO cart_items (cart_id, product_id, ingredient_id, quantity, is_active)
         VALUES ($1, $2, $3, 1, TRUE)
         RETURNING *`,
        [cart_id, product_id, ingredient_id]
      );

      cartItemId = insertedItem.rows[0].cart_item_id;
    }

    // Link cart item to recipe if not already linked
    if (recipe_id) {
      await client.query(
        `INSERT INTO cart_item_recipes (cart_item_id, recipe_id)
         VALUES ($1, $2)
         ON CONFLICT DO NOTHING`,
        [cartItemId, recipe_id]
      );
    }

    await client.query("COMMIT");

    res.json({
      message: "Added to cart",
      cart_item_id: cartItemId,
    });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Error adding to cart:", err);
    res.status(500).json({ error: "Error adding to cart" });
  } finally {
    client.release();
  }
});

router.get("/cart/:cart_id", async (req, res) => {
  const cart_id = parseInt(req.params.cart_id, 10);

  try {
    const itemsQuery = await pool.query(
      `SELECT
          ci.cart_item_id,
          ci.quantity,
          ci.is_active,
          p.product_id,
          p.weight,
          p.price,
          p.image AS product_image,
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
       WHERE ci.cart_id = $1
       GROUP BY
         ci.cart_item_id,
         ci.quantity,
         ci.is_active,
         p.product_id,
         p.weight,
         p.price,
         p.image,
         i.ingredient_id,
         i.ingredient_name,
         b.brand_name,
         pu.total_purchased,
         oi.total_ordered
       ORDER BY ci.cart_item_id`,
      [cart_id]
    );

    const items = itemsQuery.rows.map((item) => ({
      cart_item_id: item.cart_item_id,
      ingredient_id: item.ingredient_id,
      ingredient_name: item.ingredient_name,
      brand_name: item.brand_name,
      product_id: item.product_id,
      weight: item.weight,
      quantity: Number(item.quantity),
      price: Number(item.price || 0),
      is_active: item.is_active,
      stock: Number(item.stock || 0),
      image: item.product_image,
      linked_recipes: item.linked_recipes || [],
    }));

    for (const item of items) {
      const alternatives = await pool.query(
        `SELECT p.product_id
         FROM products p
         JOIN purchases pu ON p.product_id = pu.product_id
         WHERE p.ingredient_id = $1
         GROUP BY p.product_id
         HAVING SUM(pu.quantity) > 0`,
        [item.ingredient_id]
      );

      item.noAlternative = alternatives.rows.length === 0;
    }

    const total_price = items
      .filter((item) => item.is_active && item.quantity > 0 && item.stock > 0)
      .reduce((sum, item) => sum + item.price * item.quantity, 0);

    res.json({
      cart_id,
      items,
      total_price,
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
  
    if (!cart_item_id) {
      return res.status(400).json({ error: "cart_item_id required" });
    }
  
    try {
      const removed = await pool.query(
        `UPDATE cart_items
         SET is_active = FALSE, quantity = 0
         WHERE cart_item_id = $1
         RETURNING *`,
        [cart_item_id]
      );
  
      if (removed.rows.length === 0) {
        return res.status(404).json({ error: "Cart item not found" });
      }
  
      res.json(removed.rows[0]);
    } catch (err) {
      console.error("Error removing cart item:", err);
      res.status(500).json({ error: "Error removing cart item" });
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

  router.post("/cart/clear", async (req, res) => {
    const { cart_id } = req.body;
  
    if (!cart_id) {
      return res.status(400).json({ error: "cart_id is required" });
    }
  
    try {
      // Option 1 (recommended): HARD DELETE
      await pool.query(
        `DELETE FROM cart_items WHERE cart_id = $1`,
        [cart_id]
      );
  
      res.json({ message: "Cart cleared successfully" });
  
    } catch (err) {
      console.error("Error clearing cart:", err);
      res.status(500).json({ error: "Error clearing cart" });
    }
  });

  router.post("/cart/delete-item", async (req, res) => {
    const { cart_item_id } = req.body;
  
    if (!cart_item_id) {
      return res.status(400).json({ error: "cart_item_id required" });
    }
  
    try {
      const deleted = await pool.query(
        `DELETE FROM cart_items
         WHERE cart_item_id = $1
         RETURNING *`,
        [cart_item_id]
      );
  
      if (deleted.rows.length === 0) {
        return res.status(404).json({ error: "Cart item not found" });
      }
  
      res.json({
        message: "Cart item deleted permanently",
        item: deleted.rows[0],
      });
    } catch (err) {
      console.error("Error deleting cart item:", err);
      res.status(500).json({ error: "Error deleting cart item" });
    }
  });
  
  router.post("/cart/remove-recipe-link", async (req, res) => {
    const { cart_item_id, recipe_id } = req.body;
  
    if (!cart_item_id || !recipe_id) {
      return res.status(400).json({ error: "cart_item_id and recipe_id are required" });
    }
  
    const client = await pool.connect();
  
    try {
      await client.query("BEGIN");
  
      await client.query(
        `DELETE FROM cart_item_recipes
         WHERE cart_item_id = $1 AND recipe_id = $2`,
        [cart_item_id, recipe_id]
      );
  
      const remainingLinks = await client.query(
        `SELECT COUNT(*)::int AS count
         FROM cart_item_recipes
         WHERE cart_item_id = $1`,
        [cart_item_id]
      );
  
      if (remainingLinks.rows[0].count === 0) {
        await client.query(
          `DELETE FROM cart_items
           WHERE cart_item_id = $1`,
          [cart_item_id]
        );
      }
  
      await client.query("COMMIT");
  
      res.json({ message: "Recipe link removed successfully" });
    } catch (err) {
      await client.query("ROLLBACK");
      console.error("Error removing recipe link:", err);
      res.status(500).json({ error: "Error removing recipe link" });
    } finally {
      client.release();
    }
  });

  export default router;