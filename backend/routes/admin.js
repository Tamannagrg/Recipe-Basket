import express from "express";
import { protect, isAdmin } from "../middleware/auth.js";

const router = express.Router();

// Example admin test route
router.get("/dashboard", protect, isAdmin, (req, res) => {
    res.json({ message: "Welcome Admin" });
});

export default router;