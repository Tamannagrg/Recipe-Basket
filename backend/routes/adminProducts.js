import express from "express";
import pool from "../config/db.js";

const router = express.Router();

router.get("/products", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        ingredient_name,
        b.brand_name,
        p.weight,
        p.price,
        COALESCE(SUM(pu.quantity), 0) AS stock_quantity
        FROM products p
        JOIN ingredients i ON p.ingredient_id = i.ingredient_id
        JOIN brands b ON p.brand_id = b.brand_id
        LEFT JOIN purchases pu ON pu.product_id = p.product_id
        GROUP BY i.ingredient_name, b.brand_name, p.weight, p.price
        ORDER BY i.ingredient_name, b.brand_name
    `);

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

export default router;