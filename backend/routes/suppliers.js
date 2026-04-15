import express from "express";
import pool from "../config/db.js";

const router = express.Router();

// GET all suppliers
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM suppliers ORDER BY supplier_id"
    );

    res.json(result.rows);
  } catch (err) {
    console.error("Failed to fetch suppliers:", err);
    res.status(500).json({ error: "Failed to fetch suppliers" });
  }
});

export default router;