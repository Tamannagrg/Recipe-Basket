import express from "express";
import pool from "../config/db.js";

const router = express.Router();

// GET all recipes for admin
router.get("/recipes", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        recipe_id, 
        recipe_name, 
        cooking_time, 
        author_name, 
        created_at, 
        updated_at
      FROM recipes
      ORDER BY recipe_id
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch recipes for admin" });
  }
});

export default router;