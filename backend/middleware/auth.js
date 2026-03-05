import jwt from "jsonwebtoken";
import pool from "../config/db.js";

export const protect = async (req, res, next) => {
    try{
        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await pool.query(
            "SELECT user_id, full_name, email, role FROM users WHERE user_id = $1", 
            [decoded.id]);

        if(user.rows.length === 0) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        req.user = user.rows[0];
        next();

    } catch (error) {
        console.error("Error protecting route", error);
        return res.status(401).json({ message: "Unauthorized" });
    }
}

// Only allow admins
export const isAdmin = (req, res, next) => {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }
    next();
  };