import express from "express";
import pool from "../config/db.js";

const router = express.Router();

// Get all customer users
router.get("/users", async (req, res) => {
  try {
    const users = await pool.query(
      `SELECT user_id, full_name, email, role, status, profile_image
       FROM users
       WHERE role = 'customer'
       ORDER BY user_id ASC`
    );

    res.json(users.rows);
  } catch (error) {
    console.error("Fetch users error:", error);
    res.status(500).json({ message: "Server error while fetching users" });
  }
});

// Search customer users
router.get("/users/search", async (req, res) => {
  const { query = "" } = req.query;

  try {
    const users = await pool.query(
      `SELECT user_id, full_name, email, role, status, profile_image
       FROM users
       WHERE role = 'customer'
       AND (
         full_name ILIKE $1
         OR email ILIKE $1
       )
       ORDER BY user_id ASC`,
      [`%${query.trim()}%`]
    );

    res.json(users.rows);
  } catch (error) {
    console.error("Search users error:", error);
    res.status(500).json({ message: "Server error while searching users" });
  }
});

// Update user status
router.put("/users/:id/status", async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ message: "Status is required" });
  }

  const normalizedStatus = status.toLowerCase();

  if (!["active", "inactive"].includes(normalizedStatus)) {
    return res.status(400).json({ message: "Invalid status value" });
  }

  try {
    const updatedUser = await pool.query(
      `UPDATE users
       SET status = $1
       WHERE user_id = $2
       AND role = 'customer'
       RETURNING user_id, full_name, email, role, status, profile_image`,
      [normalizedStatus, id]
    );

    if (updatedUser.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      message: `User ${normalizedStatus === "active" ? "activated" : "deactivated"} successfully`,
      user: updatedUser.rows[0],
    });
  } catch (error) {
    console.error("Update status error:", error);
    res.status(500).json({ message: "Server error while updating status" });
  }
});

export default router;