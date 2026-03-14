import express from "express";
import pool from "../config/db.js";

const router = express.Router();


// Get all users
router.get("/users", async (req, res) => {
  try {

    const users = await pool.query(
      "SELECT user_id, full_name, email, role, status FROM users WHERE role = 'customer' ORDER BY user_id"
    );

    res.json(users.rows);

  } catch (error) {
    console.error("Fetch users error:", error);
    res.status(500).json({ message: "Server error" });
  }
});


// Search users
router.get("/users/search", async (req, res) => {

  const { query } = req.query;

  try {

    const users = await pool.query(
      `SELECT user_id, full_name, email, role
       FROM users
       WHERE role = 'customer' 
       AND (full_name ILIKE $1 OR email ILIKE $1)`,
      [`%${query}%`]
    );

    res.json(users.rows);

  } catch (error) {
    console.error("Search users error:", error);
    res.status(500).json({ message: "Server error" });
  }
});


// Delete user
router.delete("/users/:id", async (req, res) => {

  const { id } = req.params;

  try {

    await pool.query(
      `DELETE FROM users WHERE user_id=$1 AND role = 'customer'`,
      [id]
    );

    res.json({ message: "User deleted successfully" });

  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/users/:id/status", async (req, res) => {
  try {

    const { status } = req.body;
    const { id } = req.params;

    const user = await pool.query(
      "UPDATE users SET status=$1 WHERE user_id=$2 RETURNING *",
      [status, id]
    );

    res.json(user.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;