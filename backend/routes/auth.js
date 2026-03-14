import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// const cookieOptions = {
//     httpOnly: true,
//     secure: process.env.NODE_ENV === "production",
//     sameSite: 'Strict',
//     maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
// };

const cookieOptions = {
    httpOnly: true,
    secure: false, // true only in production (https)
    sameSite: "Lax",
    maxAge: 30 * 24 * 60 * 60 * 1000,
};

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { 
        expiresIn: "30d" 
    });
};

//Register
router.post("/register", async (req, res) => {
    try{
        const { full_name,email, password, role} = req.body;

        const userRole = role || "customer";

        if (!full_name || !email || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const userExists = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
        if (userExists.rows.length > 0) {
            return res.status(400).json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await pool.query(
            "INSERT INTO users (full_name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING *", 
            [full_name, email, hashedPassword, userRole]
        );

        const token = generateToken(newUser.rows[0].user_id);

        res.cookie("token", token, cookieOptions);

        return res.status(201).json({user: newUser.rows[0] });
    } catch (error) {
        console.error("Register error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

//Login
router.post("/login", async (req, res) => {
    try{
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "All fields are required" });
    }

    const user = await pool.query("SELECT * FROM users WHERE email = $1", [email]);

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
          message: "Your account is deactivated."
        });
    }

    const token = generateToken(userData.user_id);

    res.cookie("token", token, cookieOptions);

    res.json({
        user: {
            user_id: userData.user_id, 
            full_name: userData.full_name, 
            email: userData.email,
            role: userData.role
        }
    });
    }catch(error){
        console.error("Login error:", error);
        res.status(500).json({ message: "Server error" });

    }
});

//Me
router.get("/me", protect, async (req, res) => {
    res.json(req.user);
    //return info of the logged in user form protect middleware
});

//Logout
router.post("/logout", async (req, res) => {
    res.clearCookie("token", '', { ...cookieOptions, maxAge: 1 });
    res.json({ message: "Logged out successfully" });
});

export default router;