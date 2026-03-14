import express from "express";
import db from "../config/db.js";

const router = express.Router();

router.get("/", (req, res) => {
  const sql = "SELECT * FROM categories ORDER BY category_id";
  db.query(sql, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json(err);
    }
    res.json(results.rows); // returns array of category objects
  });
});

export default router;