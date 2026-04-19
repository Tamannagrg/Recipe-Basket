import express from "express";
import pool from "../config/db.js";
import { protect, isAdmin } from "../middleware/auth.js";

const router = express.Router();

// Get all contact messages
router.get("/", protect, isAdmin, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT *
      FROM contact_messages
      ORDER BY created_at DESC
    `);

    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching contact messages:", err);
    res.status(500).json({ message: "Server error." });
  }
});

// Mark message as read
router.put("/:id/read", protect, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(
      `UPDATE contact_messages SET is_read = TRUE WHERE message_id = $1`,
      [id]
    );

    res.json({ message: "Message marked as read." });
  } catch (err) {
    console.error("Error updating message:", err);
    res.status(500).json({ message: "Server error." });
  }
});

export default router;