import express from "express";
import pool from "../config/db.js";

const router = express.Router();

// GET purchase history
router.get("/purchases", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        ingredients.ingredient_name AS ingredient,
        brands.brand_name,
        suppliers.supplier_name,
        purchases.purchase_date,
      FROM purchases
      JOIN products ON purchases.product_id = products.product_id
      JOIN ingredients ON products.ingredient_id = ingredients.ingredient_id
      JOIN brands ON products.brand_id = brands.brand_id
      JOIN suppliers ON purchases.supplier_id = suppliers.supplier_id
      ORDER BY purchases.purchase_date
    `);

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch purchases" });
  }
});

export default router;