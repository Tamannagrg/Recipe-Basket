import express from "express";
import pool from "../config/db.js";
import multer from "multer";
import path from "path";
import fs from "fs";

const router = express.Router();

const uploadPath = "uploads/products";

if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + "-" + file.originalname.replace(/\s+/g, "-");
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

router.get("/products", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        p.product_id,
        p.image,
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
        JOIN orders o ON o.order_id = oi.order_id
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

router.put("/products/:id/image", upload.single("image"), async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.file) {
      return res.status(400).json({ error: "Image file is required" });
    }

    const imagePath = `/uploads/products/${req.file.filename}`;

    const result = await pool.query(
      `
      UPDATE products
      SET image = $1
      WHERE product_id = $2
      RETURNING *
      `,
      [imagePath, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json({
      message: "Product image updated successfully",
      product: result.rows[0],
    });
  } catch (err) {
    console.error("Failed to update product image:", err);
    res.status(500).json({ error: "Failed to update product image" });
  }
});

export default router;