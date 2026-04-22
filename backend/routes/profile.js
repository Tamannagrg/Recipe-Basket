import express from "express";
import pool from "../config/db.js";
import bcrypt from "bcryptjs";
import multer from "multer";
import path from "path";
import fs from "fs";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Ensure uploads/profiles folder exists
const uploadDir = "uploads/profiles";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer storage config for profile images
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const safeName = file.originalname
      .replace(/\s+/g, "-")
      .replace(ext, "")
      .toLowerCase();
    cb(null, `${Date.now()}-${safeName}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp/;
  const ext = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mime = allowedTypes.test(file.mimetype);

  if (ext && mime) {
    cb(null, true);
  } else {
    cb(new Error("Only jpg, jpeg, png, and webp images are allowed"));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 },
});

// GET logged-in user's profile
router.get("/me", protect, async (req, res) => {
  try {
    const userId = req.user.user_id;

    const result = await pool.query(
      `
      SELECT 
        user_id,
        full_name,
        email,
        phone,
        address,
        role,
        created_at,
        status,
        profile_image,
        date_of_birth
      FROM users
      WHERE user_id = $1
      `,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error fetching profile:", err);
    res.status(500).json({ message: "Server error while fetching profile" });
  }
});

// UPDATE account info: full name, email, profile image
router.put(
  "/account",
  protect,
  upload.single("profile_image"),
  async (req, res) => {
    try {
      const userId = req.user.user_id;
      const { full_name, email } = req.body;

      if (!full_name || !email) {
        return res
          .status(400)
          .json({ message: "Full name and email are required" });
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

      const trimmedName = full_name.trim();
      const trimmedEmail = email.trim().toLowerCase();

      if (!trimmedName || !trimmedEmail) {
        return res
          .status(400)
          .json({ message: "Full name and email are required" });
      }

      // Check if email is already used by another user
      const existingEmail = await pool.query(
        `SELECT user_id FROM users WHERE LOWER(email) = LOWER($1) AND user_id != $2`,
        [trimmedEmail, userId]
      );

      if (existingEmail.rows.length > 0) {
        return res.status(400).json({ message: "Email already in use" });
      }

      // Get current user to preserve/delete old image
      const currentUser = await pool.query(
        `SELECT profile_image FROM users WHERE user_id = $1`,
        [userId]
      );

      if (currentUser.rows.length === 0) {
        return res.status(404).json({ message: "User not found" });
      }

      let profileImagePath = currentUser.rows[0].profile_image;

      if (req.file) {
        profileImagePath = `/${req.file.path.replace(/\\/g, "/")}`;

        const oldImage = currentUser.rows[0].profile_image;
        if (oldImage) {
          const oldImagePath = oldImage.startsWith("/")
            ? oldImage.slice(1)
            : oldImage;

          if (fs.existsSync(oldImagePath)) {
            try {
              fs.unlinkSync(oldImagePath);
            } catch (unlinkErr) {
              console.error("Failed to delete old profile image:", unlinkErr);
            }
          }
        }
      }

      const updatedUser = await pool.query(
        `
        UPDATE users
        SET full_name = $1,
            email = $2,
            profile_image = $3
        WHERE user_id = $4
        RETURNING user_id, full_name, email, profile_image
        `,
        [trimmedName, trimmedEmail, profileImagePath, userId]
      );

      res.json({
        message: "Account info updated successfully",
        user: updatedUser.rows[0],
      });
    } catch (err) {
      console.error("Error updating account info:", err);
      res.status(500).json({ message: "Server error while updating account info" });
    }
  }
);

// UPDATE additional details: date of birth, phone, address
router.put("/details", protect, async (req, res) => {
  try {
    const userId = req.user.user_id;
    const { date_of_birth, phone, address } = req.body;

    const cleanedPhone = phone ? phone.trim() : null;
    const cleanedAddress = address ? address.trim() : null;
    const cleanedDob = date_of_birth ? date_of_birth : null;

    const updatedUser = await pool.query(
      `
      UPDATE users
      SET date_of_birth = $1,
          phone = $2,
          address = $3
      WHERE user_id = $4
      RETURNING user_id, date_of_birth, phone, address
      `,
      [cleanedDob, cleanedPhone, cleanedAddress, userId]
    );

    if (updatedUser.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      message: "Profile details updated successfully",
      user: updatedUser.rows[0],
    });
  } catch (err) {
    console.error("Error updating profile details:", err);
    res.status(500).json({ message: "Server error while updating details" });
  }
});

// CHANGE password
router.put("/password", protect, async (req, res) => {
  try {
    const userId = req.user.user_id;
    const { current_password, new_password, confirm_password } = req.body;

    if (!current_password || !new_password || !confirm_password) {
      return res.status(400).json({ message: "All password fields are required" });
    }

    if (new_password !== confirm_password) {
      return res.status(400).json({ message: "New passwords do not match" });
    }

    if (new_password.length < 6) {
      return res.status(400).json({
        message: "New password must be at least 6 characters long",
      });
    }

    if (!/\d/.test(new_password)) {
      return res.status(400).json({
        message: "New password must include at least one number",
      });
    }

    if (!/[!@#$%^&*(),.?":{}|<>_\-\\[\];'/+=`~]/.test(new_password)) {
      return res.status(400).json({
        message: "New password must include at least one special character",
      });
    }

    const userResult = await pool.query(
      `SELECT password FROM users WHERE user_id = $1`,
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const hashedPassword = userResult.rows[0].password;
    const isMatch = await bcrypt.compare(current_password, hashedPassword);

    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    const newHashedPassword = await bcrypt.hash(new_password, 10);

    await pool.query(
      `UPDATE users SET password = $1 WHERE user_id = $2`,
      [newHashedPassword, userId]
    );

    res.json({ message: "Password updated successfully" });
  } catch (err) {
    console.error("Error changing password:", err);
    res.status(500).json({ message: "Server error while changing password" });
  }
});

export default router;