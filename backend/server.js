import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/auth.js";
import adminRoutes from "./routes/admin.js";
import adminUsers from "./routes/adminUsers.js";
import recipesRoute from "./routes/recipes.js";
import categoriesRouter from "./routes/categories.js";
import cart from "./routes/cart.js";
import products from "./routes/products.js";
import ordersRoutes from "./routes/orders.js"

import adminRecipesRoutes from "./routes/adminRecipes.js";
import supplierRoutes from "./routes/suppliers.js";
import purchaseRoutes from "./routes/purchases.js";
import adminProductsRoutes from "./routes/adminProducts.js";
import adminOrdersRoutes from "./routes/adminOrders.js";

import esewaRoutes from "./routes/esewa.js";

dotenv.config();

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/recipes", recipesRoute);
app.use("/api/categories", categoriesRouter);
app.use("/api", cart);
app.use("/api", products);
app.use("/api", ordersRoutes);

app.use("/api/admin", adminRoutes);
app.use("/api/admin", adminUsers);
app.use("/api/admin", adminRecipesRoutes);
app.use("/api/suppliers", supplierRoutes);
app.use("/api/admin", purchaseRoutes);
app.use("/api/admin", adminProductsRoutes);
app.use("/api/admin", adminOrdersRoutes);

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