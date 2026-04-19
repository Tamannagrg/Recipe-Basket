import express from "express";
import pool from "../config/db.js";

const router = express.Router();

/* =========================
   SALES REPORT
========================= */
router.get("/reports/sales", async (req, res) => {
  const { startDate, endDate } = req.query;

  try {
    let conditions = [];
    let values = [];

    if (startDate) {
      values.push(startDate);
      conditions.push(`DATE(o.created_at) >= $${values.length}`);
    }

    if (endDate) {
      values.push(endDate);
      conditions.push(`DATE(o.created_at) <= $${values.length}`);
    }

    const whereClause = conditions.length
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

    const salesQuery = await pool.query(
      `
      SELECT
        o.order_id,
        o.full_name AS customer_name,
        o.total_amount,
        o.payment_method,
        o.payment_status,
        o.order_status,
        o.created_at
      FROM orders o
      ${whereClause}
      ORDER BY o.created_at DESC, o.order_id DESC
      `,
      values
    );

    const orders = salesQuery.rows;

    // ✅ define paidOrders FIRST
    const paidOrders = orders.filter(
      (order) =>
        String(order.payment_status || "").toLowerCase() === "paid"
    );

    // ✅ then calculate totalSales
    const totalSales = paidOrders.reduce(
      (sum, order) => sum + Number(order.total_amount || 0),
      0
    );

    const totalOrders = orders.length;

    const averageOrderValue =
      paidOrders.length > 0 ? totalSales / paidOrders.length : 0;

    const summary = {
      totalSales,
      totalOrders,
      averageOrderValue,
    };

    res.json({ summary, orders });
  } catch (err) {
    console.error("Error fetching sales report:", err);
    res.status(500).json({ error: "Failed to fetch sales report" });
  }
});

/* =========================
   PURCHASE REPORT
========================= */
router.get("/reports/purchase", async (req, res) => {
  const { startDate, endDate } = req.query;

  try {
    let conditions = [];
    let values = [];

    if (startDate) {
      values.push(startDate);
      conditions.push(`DATE(pu.purchase_date) >= $${values.length}`);
    }

    if (endDate) {
      values.push(endDate);
      conditions.push(`DATE(pu.purchase_date) <= $${values.length}`);
    }

    const whereClause = conditions.length
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

    const purchasesQuery = await pool.query(
      `
      SELECT
        pu.purchase_id,
        pu.purchase_date,
        pu.quantity,
        pu.price AS unit_cost,
        (pu.quantity * pu.price) AS total_cost,
        i.ingredient_name,
        b.brand_name,
        p.weight,
        s.supplier_name
      FROM purchases pu
      LEFT JOIN products p ON pu.product_id = p.product_id
      LEFT JOIN ingredients i ON p.ingredient_id = i.ingredient_id
      LEFT JOIN brands b ON p.brand_id = b.brand_id
      LEFT JOIN suppliers s ON pu.supplier_id = s.supplier_id
      ${whereClause}
      ORDER BY pu.purchase_date DESC, pu.purchase_id DESC
      `,
      values
    );

    const purchases = purchasesQuery.rows;

    const totalPurchaseCost = purchases.reduce(
      (sum, item) => sum + Number(item.total_cost || 0),
      0
    );

    const totalPurchases = purchases.length;

    const totalQuantityPurchased = purchases.reduce(
      (sum, item) => sum + Number(item.quantity || 0),
      0
    );

    const averagePurchaseValue =
      totalPurchases > 0 ? totalPurchaseCost / totalPurchases : 0;

    const summary = {
      totalPurchaseCost,
      totalPurchases,
      totalQuantityPurchased,
      averagePurchaseValue,
    };

    res.json({ summary, purchases });
  } catch (err) {
    console.error("Error fetching purchase report:", err);
    res.status(500).json({ error: "Failed to fetch purchase report" });
  }
});

export default router;