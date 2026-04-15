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
      expensesChartResult,
      monthlySalesResult,
      topProductsResult,
      topSuppliersResult,
      orderStatusDistributionResult,
      paymentMethodDistributionResult,
      categoryDistributionResult,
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

      // Total users = customers only
      pool.query(`
        SELECT COUNT(*)::int AS total_users
        FROM users
        WHERE LOWER(role) = 'customer'
      `),

      // Total revenue
      pool.query(`
        SELECT COALESCE(SUM(total_amount), 0)::float AS revenue
        FROM orders
        WHERE payment_status = 'Paid'
           OR (payment_method = 'COD' AND order_status = 'Delivered')
      `),

      // Total expenses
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

      // Paid orders
      pool.query(`
        SELECT COUNT(*)::int AS paid_orders
        FROM orders
        WHERE payment_status = 'Paid'
           OR (payment_method = 'COD' AND order_status = 'Delivered')
      `),

      // Low stock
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

      // Recent orders: only name + statuses + amount
      pool.query(`
        SELECT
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

      // Sales chart: last 7 days revenue
      pool.query(`
        SELECT
          DATE(created_at) AS chart_date,
          COALESCE(SUM(total_amount), 0)::float AS total_sales
        FROM orders
        WHERE (
          payment_status = 'Paid'
          OR (payment_method = 'COD' AND order_status = 'Delivered')
        )
          AND created_at >= CURRENT_DATE - INTERVAL '6 days'
        GROUP BY DATE(created_at)
        ORDER BY chart_date ASC
      `),

      // Expenses chart: last 7 days purchases
      pool.query(`
        SELECT
          DATE(purchase_date) AS chart_date,
          COALESCE(SUM(price * quantity), 0)::float AS total_expenses
        FROM purchases
        WHERE purchase_date >= CURRENT_DATE - INTERVAL '6 days'
        GROUP BY DATE(purchase_date)
        ORDER BY chart_date ASC
      `),

      // This month sales
      pool.query(`
        SELECT COALESCE(SUM(total_amount), 0)::float AS monthly_sales
        FROM orders
        WHERE (
          payment_status = 'Paid'
          OR (payment_method = 'COD' AND order_status = 'Delivered')
        )
          AND DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE)
      `),

      // Top selling products
      pool.query(`
        SELECT
          p.product_id,
          i.ingredient_name,
          b.brand_name,
          p.weight,
          p.price,
          COALESCE(SUM(oi.quantity), 0)::int AS total_sold,
          COALESCE(SUM(oi.quantity * p.price), 0)::float AS earnings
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

      // Top suppliers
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

      // Pie chart 1: order status distribution
      pool.query(`
        SELECT
          order_status AS label,
          COUNT(*)::int AS value
        FROM orders
        GROUP BY order_status
        ORDER BY value DESC
      `),

      // Pie chart 2: payment method distribution
      pool.query(`
        SELECT
          payment_method AS label,
          COUNT(*)::int AS value
        FROM orders
        GROUP BY payment_method
        ORDER BY value DESC
      `),

      // Pie chart 3: recipe category distribution
      pool.query(`
        SELECT
          c.category_name AS label,
          COUNT(rc.recipe_id)::int AS value
        FROM categories c
        LEFT JOIN recipe_categories rc
          ON c.category_id = rc.category_id
        GROUP BY c.category_id, c.category_name
        ORDER BY value DESC, c.category_name ASC
      `),
    ]);

    // Build 7-day sales + expenses analytics
    const salesMap = {};
    salesChartResult.rows.forEach((row) => {
      const key = new Date(row.chart_date).toISOString().split("T")[0];
      salesMap[key] = Number(row.total_sales);
    });

    const expensesMap = {};
    expensesChartResult.rows.forEach((row) => {
      const key = new Date(row.chart_date).toISOString().split("T")[0];
      expensesMap[key] = Number(row.total_expenses);
    });

    const salesExpensesChart = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);

      const key = d.toISOString().split("T")[0];
      const label = d.toLocaleDateString("en-US", { weekday: "short" });

      salesExpensesChart.push({
        date: key,
        label,
        sales: salesMap[key] || 0,
        expenses: expensesMap[key] || 0,
      });
    }

    res.set("Cache-Control", "no-store");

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
      salesExpensesChart,
      topProducts: topProductsResult.rows || [],
      topSuppliers: topSuppliersResult.rows || [],
      orderStatusDistribution: orderStatusDistributionResult.rows || [],
      paymentMethodDistribution: paymentMethodDistributionResult.rows || [],
      categoryDistribution: categoryDistributionResult.rows || [],
    });
  } catch (err) {
    console.error("Failed to fetch dashboard data:", err);
    res.status(500).json({
      error: err.message || "Failed to fetch dashboard data",
    });
  }
});

export default router;