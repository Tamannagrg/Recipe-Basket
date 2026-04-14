import express from "express";
import pool from "../config/db.js";

const router = express.Router();

router.get("/products/by-ingredient/:name", async (req, res) => {
    const { name } = req.params;
  
    try {
      const result = await pool.query(
        `SELECT p.product_id, p.weight, p.price, p.image, b.brand_name
         FROM products p
         JOIN ingredients i ON p.ingredient_id = i.ingredient_id
         JOIN brands b ON p.brand_id = b.brand_id
         WHERE i.ingredient_name = $1`,
        [name]
      );
  
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Error fetching product options" });
    }
  });

  router.get("/products/stock/:product_id", async (req, res) => {
    const { product_id } = req.params;
  
    const result = await pool.query(
      `SELECT COALESCE(SUM(quantity),0) AS stock
       FROM purchases
       WHERE product_id = $1`,
      [product_id]
    );
  
    res.json({ stock: parseInt(result.rows[0].stock) });
  });

  export default router;