import express from "express";
import pool from "../config/db.js";

const router = express.Router();

router.get("/products", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        p.product_id,
        i.ingredient_name,
        b.brand_name,
        p.weight,
        p.price,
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
        JOIN orders o ON o.order_id = oi.order_item
        WHERE o.order_status IN ('Confirmed', 'Preparing', 'Out for Delivery', 'Delivered')
        GROUP BY oi.product_id
      ) oi ON oi.product_id = p.product_id
      ORDER BY i.ingredient_name, b.brand_name, p.weight
    `);

    res.json(result.rows);
  } catch (err) {
    console.error("Failed to fetch products:", err);
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

export default router;