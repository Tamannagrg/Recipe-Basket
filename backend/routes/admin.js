import express from "express";
import pool from "../config/db.js";

const router = express.Router();

router.get("/dashboard", async (req, res) => {
  try {
    const [
      totalOrdersResult,
      totalProductsResult,
      totalSuppliersResult,
      totalUsersResult,
      revenueResult,
      expensesResult,
      pendingOrdersResult,
      completedOrdersResult,
      cancelledOrdersResult,
      paidOrdersResult,
      lowStockResult,
      recentOrdersResult,
      recentPurchasesResult,
      salesChartResult,
      monthlySalesResult,
      topProductsResult,
      topSuppliersResult,
    ] = await Promise.all([
      // Total orders
      pool.query(`
        SELECT COUNT(*)::int AS total_orders
        FROM orders
      `),

      // Total products
      pool.query(`
        SELECT COUNT(*)::int AS total_products
        FROM products
      `),

      // Total suppliers
      pool.query(`
        SELECT COUNT(*)::int AS total_suppliers
        FROM suppliers
      `),

      // Total users
      pool.query(`
        SELECT COUNT(*)::int AS total_users
        FROM users
      `),

      // Total revenue
      // Online paid orders + delivered COD orders
      pool.query(`
        SELECT COALESCE(SUM(total_amount), 0)::float AS revenue
        FROM orders
        WHERE payment_status = 'Paid'
           OR (payment_method = 'COD' AND order_status = 'Delivered')
      `),

      // Total expenses from purchases
      pool.query(`
        SELECT COALESCE(SUM(price * quantity), 0)::float AS expenses
        FROM purchases
      `),

      // Pending orders
      pool.query(`
        SELECT COUNT(*)::int AS pending_orders
        FROM orders
        WHERE order_status IN ('Confirmed', 'Preparing', 'Out for Delivery')
      `),

      // Completed orders
      pool.query(`
        SELECT COUNT(*)::int AS completed_orders
        FROM orders
        WHERE order_status = 'Delivered'
      `),

      // Cancelled orders
      pool.query(`
        SELECT COUNT(*)::int AS cancelled_orders
        FROM orders
        WHERE order_status = 'Cancelled'
      `),

      // Paid orders count
      pool.query(`
        SELECT COUNT(*)::int AS paid_orders
        FROM orders
        WHERE payment_status = 'Paid'
           OR (payment_method = 'COD' AND order_status = 'Delivered')
      `),

      // Low stock products
      // Based on current purchase quantities only
      pool.query(`
        SELECT
          p.product_id,
          i.ingredient_name,
          b.brand_name,
          p.weight,
          COALESCE(SUM(pu.quantity), 0)::int AS stock,
          p.price
        FROM products p
        JOIN ingredients i ON p.ingredient_id = i.ingredient_id
        JOIN brands b ON p.brand_id = b.brand_id
        LEFT JOIN purchases pu ON p.product_id = pu.product_id
        GROUP BY p.product_id, i.ingredient_name, b.brand_name, p.weight, p.price
        HAVING COALESCE(SUM(pu.quantity), 0) <= 5
        ORDER BY stock ASC, i.ingredient_name ASC
        LIMIT 5
      `),

      // Recent orders
      pool.query(`
        SELECT
          order_id,
          full_name,
          total_amount,
          order_status,
          payment_status,
          payment_method,
          created_at
        FROM orders
        ORDER BY created_at DESC
        LIMIT 5
      `),

      // Recent purchases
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

      // Sales chart for last 7 days
      pool.query(`
        SELECT
          DATE(created_at) AS sales_date,
          COALESCE(SUM(total_amount), 0)::float AS total_sales
        FROM orders
        WHERE
          (
            payment_status = 'Paid'
            OR (payment_method = 'COD' AND order_status = 'Delivered')
          )
          AND created_at >= CURRENT_DATE - INTERVAL '6 days'
        GROUP BY DATE(created_at)
        ORDER BY sales_date ASC
      `),

      // Sales for current month
      pool.query(`
        SELECT COALESCE(SUM(total_amount), 0)::float AS monthly_sales
        FROM orders
        WHERE
          (
            payment_status = 'Paid'
            OR (payment_method = 'COD' AND order_status = 'Delivered')
          )
          AND DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE)
      `),

      // Top selling products from order_items
      pool.query(`
        SELECT
          p.product_id,
          i.ingredient_name,
          b.brand_name,
          p.weight,
          p.price,
          COALESCE(SUM(oi.quantity), 0)::int AS total_sold,
          COALESCE(SUM(oi.quantity * oi.price), 0)::float AS earnings
        FROM order_items oi
        JOIN products p ON oi.product_id = p.product_id
        JOIN ingredients i ON p.ingredient_id = i.ingredient_id
        JOIN brands b ON p.brand_id = b.brand_id
        JOIN orders o ON oi.order_id = o.order_id
        WHERE o.order_status != 'Cancelled'
        GROUP BY p.product_id, i.ingredient_name, b.brand_name, p.weight, p.price
        ORDER BY total_sold DESC, earnings DESC
        LIMIT 5
      `),

      // Top suppliers by total purchase amount
      pool.query(`
        SELECT
          s.supplier_id,
          s.supplier_name,
          COALESCE(SUM(pu.quantity * pu.price), 0)::float AS total_amount
        FROM purchases pu
        JOIN suppliers s ON pu.supplier_id = s.supplier_id
        GROUP BY s.supplier_id, s.supplier_name
        ORDER BY total_amount DESC
        LIMIT 5
      `),
    ]);

    // Fill missing days in the 7-day chart
    const salesMap = {};
    salesChartResult.rows.forEach((row) => {
      const key = new Date(row.sales_date).toISOString().split("T")[0];
      salesMap[key] = Number(row.total_sales);
    });

    const salesChart = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);

      const key = d.toISOString().split("T")[0];
      const label = d.toLocaleDateString("en-US", { weekday: "short" });

      salesChart.push({
        date: key,
        label,
        total_sales: salesMap[key] || 0,
      });
    }

    res.json({
      totalOrders: totalOrdersResult.rows[0]?.total_orders || 0,
      totalProducts: totalProductsResult.rows[0]?.total_products || 0,
      totalSuppliers: totalSuppliersResult.rows[0]?.total_suppliers || 0,
      totalUsers: totalUsersResult.rows[0]?.total_users || 0,
      revenue: revenueResult.rows[0]?.revenue || 0,
      expenses: expensesResult.rows[0]?.expenses || 0,
      monthlySales: monthlySalesResult.rows[0]?.monthly_sales || 0,
      pendingOrders: pendingOrdersResult.rows[0]?.pending_orders || 0,
      completedOrders: completedOrdersResult.rows[0]?.completed_orders || 0,
      cancelledOrders: cancelledOrdersResult.rows[0]?.cancelled_orders || 0,
      paidOrders: paidOrdersResult.rows[0]?.paid_orders || 0,
      lowStock: lowStockResult.rows || [],
      recentOrders: recentOrdersResult.rows || [],
      recentPurchases: recentPurchasesResult.rows || [],
      salesChart,
      topProducts: topProductsResult.rows || [],
      topSuppliers: topSuppliersResult.rows || [],
    });
  } catch (err) {
    console.error("Failed to fetch dashboard data:", err);
    res.status(500).json({
      error: err.message || "Failed to fetch dashboard data",
    });
  }
});

export default router;