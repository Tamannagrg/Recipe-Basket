import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/auth.js";
import adminRoutes from "./routes/admin.js";
import adminUsersRoutes from "./routes/adminUsers.js";
import recipesRoutes from "./routes/recipes.js";
import categoriesRoutes from "./routes/categories.js";
import cartRoutes from "./routes/cart.js";
import productsRoutes from "./routes/products.js";
import ordersRoutes from "./routes/orders.js";
import profileRoutes from "./routes/profile.js";
import contactRoutes from "./routes/contact.js";

import adminRecipesRoutes from "./routes/adminRecipes.js";
import supplierRoutes from "./routes/suppliers.js";
import adminPurchasesRoutes from "./routes/adminPurchases.js";
import adminProductsRoutes from "./routes/adminProducts.js";
import adminOrdersRoutes from "./routes/adminOrders.js";
import reportRoutes from "./routes/reports.js";
import adminContactRoutes from "./routes/adminContact.js";

import esewaRoutes from "./routes/esewa.js";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/recipes", recipesRoutes);
app.use("/api/categories", categoriesRoutes);
app.use("/api", cartRoutes);
app.use("/api", productsRoutes);
app.use("/api", ordersRoutes);
app.use("/api/profile", profileRoutes);
app.use("/uploads", express.static("uploads"));
app.use("/api/contact", contactRoutes);

app.use("/api/admin", adminRoutes);
app.use("/api/admin", adminUsersRoutes);
app.use("/api/admin", adminRecipesRoutes);
app.use("/api/admin", adminPurchasesRoutes);
app.use("/api/admin", adminProductsRoutes);
app.use("/api/admin", adminOrdersRoutes);
app.use("/api/admin", reportRoutes);
app.use("/api/admin/contact-messages", adminContactRoutes);

app.use("/api/suppliers", supplierRoutes);
app.use("/api", esewaRoutes);

const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

process.on("uncaughtException", (err) => {
  console.error("UNCAUGHT EXCEPTION:", err);
});

process.on("unhandledRejection", (err) => {
  console.error("UNHANDLED REJECTION:", err);
});