import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

const getCookieOptions = (rememberMe = false) => ({
  httpOnly: true,
  secure: false, // true only in production (https)
  sameSite: "Lax",
  maxAge: rememberMe ? 7 * 24 * 60 * 60 *1000 : undefined,
});

const generateToken = (id, rememberMe = false) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: rememberMe ? "30d" : "1d",
  });
};

// Register
router.post("/register", async (req, res) => {
  try {
    const { full_name, email, password, role } = req.body;

    const userRole = role || "customer";

    // 1. Required fields
    if (!full_name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // 2. Full name validation
    if (full_name.trim().length < 3) {
      return res.status(400).json({
        message: "Full name must be at least 3 characters long",
      });
    }

    // 3. Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return res.status(400).json({
        message: "Please enter a valid email address",
      });
    }

    // 4. Password validations (same as password route)
    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long",
      });
    }

    if (!/\d/.test(password)) {
      return res.status(400).json({
        message: "Password must include at least one number",
      });
    }

    if (!/[!@#$%^&*(),.?":{}|<>_\-\\[\];'/+=`~]/.test(password)) {
      return res.status(400).json({
        message: "Password must include at least one special character",
      });
    }

    // 5. Check if user already exists
    const userExists = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (userExists.rows.length > 0) {
      return res.status(400).json({ message: "Email already exists" });
    }

    // 6. Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 7. Insert user
    const newUser = await pool.query(
      "INSERT INTO users (full_name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING *",
      [full_name.trim(), email.toLowerCase(), hashedPassword, userRole]
    );

    // 8. Generate token
    const token = generateToken(newUser.rows[0].user_id, true);

    res.cookie("token", token, getCookieOptions(false));

    return res.status(201).json({ user: newUser.rows[0] });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password, rememberMe } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const user = await pool.query("SELECT * FROM users WHERE email = $1", [
      email,
    ]);

    if (user.rows.length === 0) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const userData = user.rows[0];

    const isMatch = await bcrypt.compare(password, userData.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    if (userData.status?.toLowerCase() === "inactive") {
      return res.status(403).json({
        message: "Your account is deactivated.",
      });
    }

    const token = generateToken(userData.user_id, rememberMe);

    res.cookie("token", token, getCookieOptions(rememberMe));

    res.json({
      user: {
        user_id: userData.user_id,
        full_name: userData.full_name,
        email: userData.email,
        role: userData.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Me
router.get("/me", protect, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
        user_id,
        full_name,
        email,
        phone,
        address,
        date_of_birth,
        profile_image,
        role
       FROM users
       WHERE user_id = $1`,
      [req.user.user_id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error fetching user:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// Logout
router.post("/logout", async (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: false,
    sameSite: "Lax",
  });
  res.json({ message: "Logged out successfully" });
});

export default router;