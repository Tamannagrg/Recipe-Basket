import express from "express";
import pool from "../config/db.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { full_name, email, subject, message } = req.body;

    if (!full_name || !email || !message) {
      return res.status(400).json({
        message: "Please fill in all required fields.",
      });
    }

    await pool.query(
      `
      INSERT INTO contact_messages (full_name, email, subject, message)
      VALUES ($1, $2, $3, $4)
      `,
      [full_name, email, subject || null, message]
    );

    res.status(201).json({
      message: "Message sent successfully.",
    });
  } catch (err) {
    console.error("Error saving contact message:", err);
    res.status(500).json({
      message: "Server error while sending message.",
    });
  }
});

export default router;