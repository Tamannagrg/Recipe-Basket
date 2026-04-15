import express from "express";
import pool from "../config/db.js";

const router = express.Router();

router.get("/dashboard", async (req, res) => {
  try {
    const [
      usersResult,
      recipesResult,
      productsResult,
      suppliersResult,
      ordersResult,
      purchasesResult,
      lowStockResult,
      recentOrdersResult,
      recentPurchasesResult,
    ] = await Promise.all([
      pool.query(`SELECT COUNT(*)::int AS count FROM users`),
      pool.query(`SELECT COUNT(*)::int AS count FROM recipes`),
      pool.query(`SELECT COUNT(*)::int AS count FROM products`),
      pool.query(`SELECT COUNT(*)::int AS count FROM suppliers`),
      pool.query(`SELECT COUNT(*)::int AS count FROM orders`),
      pool.query(`SELECT COUNT(*)::int AS count FROM purchases`),

      pool.query(`
        SELECT
          p.product_id,
          i.ingredient_name,
          b.brand_name,
          p.weight,
          COALESCE(SUM(pu.quantity), 0) AS stock
        FROM products p
        JOIN ingredients i ON p.ingredient_id = i.ingredient_id
        JOIN brands b ON p.brand_id = b.brand_id
        LEFT JOIN purchases pu ON p.product_id = pu.product_id
        GROUP BY p.product_id, i.ingredient_name, b.brand_name, p.weight
        HAVING COALESCE(SUM(pu.quantity), 0) <= 5
        ORDER BY stock ASC, i.ingredient_name ASC
        LIMIT 8
      `),

      pool.query(`
        SELECT
          order_id,
          full_name,
          total_amount,
          order_status,
          payment_status,
          created_at
        FROM orders
        ORDER BY created_at DESC
        LIMIT 5
      `),

      pool.query(`
        SELECT
          pu.purchase_id,
          i.ingredient_name,
          b.brand_name,
          s.supplier_name,
          pu.quantity,
          pu.price AS purchase_price,
          pu.purchase_date
        FROM purchases pu
        JOIN products p ON pu.product_id = p.product_id
        JOIN ingredients i ON p.ingredient_id = i.ingredient_id
        JOIN brands b ON p.brand_id = b.brand_id
        JOIN suppliers s ON pu.supplier_id = s.supplier_id
        ORDER BY pu.purchase_date DESC, pu.purchase_id DESC
        LIMIT 5
      `),
    ]);

    res.json({
      totalUsers: usersResult.rows[0].count,
      totalRecipes: recipesResult.rows[0].count,
      totalProducts: productsResult.rows[0].count,
      totalSuppliers: suppliersResult.rows[0].count,
      totalOrders: ordersResult.rows[0].count,
      totalPurchases: purchasesResult.rows[0].count,
      lowStockProducts: lowStockResult.rows,
      recentOrders: recentOrdersResult.rows,
      recentPurchases: recentPurchasesResult.rows,
    });
  } catch (err) {
    console.error("Failed to fetch dashboard data:", err);
    res.status(500).json({ error: "Failed to fetch dashboard data" });
  }
});

export default router;