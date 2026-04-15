import express from "express";
import crypto from "crypto";
import pool from "../config/db.js";

const router = express.Router();

// Helper: generate HMAC-SHA256 signature
function generateSignature(message, secret) {
  return crypto
    .createHmac("sha256", secret)
    .update(message)
    .digest("base64");
}

// Helper: verify signature from eSewa
function verifySignature(data) {
  const secret = process.env.ESEWA_SECRET_KEY;
  const message = `transaction_code=${data.transaction_code},status=${data.status},total_amount=${data.total_amount},transaction_uuid=${data.transaction_uuid},product_code=${data.product_code},signed_field_names=${data.signed_field_names}`;
  const expected = generateSignature(message, secret);
  return expected === data.signature;
}

// POST /api/esewa/initiate — returns payment form fields
router.post("/esewa/initiate", async (req, res) => {
  const { order_id, user_id } = req.body;

  if (!order_id || !user_id) {
    return res.status(400).json({ error: "order_id and user_id are required" });
  }

  try {
    const orderResult = await pool.query(
      `SELECT * FROM orders WHERE order_id = $1 AND user_id = $2`,
      [order_id, user_id]
    );

    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    const order = orderResult.rows[0];
    const amount = Number(order.total_amount);
    const transaction_uuid = `${order_id}-${Date.now()}`;
    const product_code = process.env.ESEWA_PRODUCT_CODE;

    // eSewa v2 requires this exact signed_field_names and signature
    const signed_field_names = "total_amount,transaction_uuid,product_code";
    const message = `total_amount=${amount},transaction_uuid=${transaction_uuid},product_code=${product_code}`;
    const signature = generateSignature(message, process.env.ESEWA_SECRET_KEY);

    // Save transaction_uuid so we can verify later
    await pool.query(
      `UPDATE orders SET transaction_uuid = $1 WHERE order_id = $2`,
      [transaction_uuid, order_id]
    );

    res.json({
      amount,
      tax_amount: 0,
      total_amount: amount,
      transaction_uuid,
      product_code,
      product_service_charge: 0,
      product_delivery_charge: 0,
      success_url: process.env.ESEWA_SUCCESS_URL,
      failure_url: process.env.ESEWA_FAILURE_URL,
      signed_field_names,
      signature,
    });
  } catch (err) {
    console.error("eSewa initiate error:", err);
    res.status(500).json({ error: "Failed to initiate payment" });
  }
});

// GET /api/esewa/success — eSewa redirects here after payment
router.get("/esewa/success", async (req, res) => {
  try {
    const encoded = req.query.data;

    if (!encoded) {
      return res.redirect(
        `${process.env.CLIENT_URL}/payment-failed?reason=no_data`
      );
    }

    const decoded = JSON.parse(Buffer.from(encoded, "base64").toString("utf-8"));

    if (!verifySignature(decoded)) {
      return res.redirect(
        `${process.env.CLIENT_URL}/payment-failed?reason=invalid_signature`
      );
    }

    if (decoded.status !== "COMPLETE") {
      return res.redirect(
        `${process.env.CLIENT_URL}/payment-failed?reason=not_complete`
      );
    }

    const order_id = parseInt(decoded.transaction_uuid.split("-")[0]);

    const verifyUrl = `https://rc-epay.esewa.com.np/api/epay/transaction/status/?product_code=${process.env.ESEWA_PRODUCT_CODE}&transaction_uuid=${decoded.transaction_uuid}&total_amount=${decoded.total_amount}`;

    const verifyRes = await fetch(verifyUrl);
    const verifyData = await verifyRes.json();

    if (verifyData.status !== "COMPLETE") {
      return res.redirect(
        `${process.env.CLIENT_URL}/payment-failed?reason=verification_failed`
      );
    }

    const orderResult = await pool.query(
      `UPDATE orders
       SET payment_status = 'Paid',
           order_status = 'Placed',
           esewa_transaction_code = $1
       WHERE order_id = $2
       RETURNING cart_id`,
      [decoded.transaction_code, order_id]
    );

    if (orderResult.rows.length > 0) {
      const cart_id = orderResult.rows[0].cart_id;
      await pool.query(`DELETE FROM cart_items WHERE cart_id = $1`, [cart_id]);
    }

    return res.redirect(
      `${process.env.CLIENT_URL}/payment-success?order_id=${order_id}`
    );
  } catch (err) {
    console.error("eSewa success handler error:", err);
    return res.redirect(
      `${process.env.CLIENT_URL}/payment-failed?reason=server_error`
    );
  }
});

// GET /api/esewa/failure
router.get("/esewa/failure", async (req, res) => {
  try {
    console.log("eSewa payment failed:", req.query);

    let order_id = null;

    if (req.query.transaction_uuid) {
      order_id = parseInt(String(req.query.transaction_uuid).split("-")[0], 10);
    }

    if (order_id) {
      await pool.query(
        `UPDATE orders
         SET payment_status = 'Failed',
             order_status = 'Payment Failed'
         WHERE order_id = $1
           AND payment_method = 'eSewa'
           AND payment_status = 'Pending'`,
        [order_id]
      );
    }

    return res.redirect(
      `${process.env.CLIENT_URL}/payment-failed?reason=payment_failed`
    );
  } catch (err) {
    console.error("eSewa failure handler error:", err);
    return res.redirect(
      `${process.env.CLIENT_URL}/payment-failed?reason=server_error`
    );
  }
});

router.post("/esewa/retry", async (req, res) => {
  const { order_id, user_id } = req.body;

  if (!order_id || !user_id) {
    return res.status(400).json({
      error: "order_id and user_id are required",
    });
  }

  try {
    const orderResult = await pool.query(
      `SELECT *
       FROM orders
       WHERE order_id = $1
         AND user_id = $2
         AND payment_method = 'eSewa'`,
      [order_id, user_id]
    );

    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    const order = orderResult.rows[0];

    if (
      !["Pending", "Failed"].includes(order.payment_status) ||
      !["Pending Payment", "Payment Failed"].includes(order.order_status)
    ) {
      return res.status(400).json({
        error: "This order is not available for payment retry",
      });
    }

    const amount = Number(order.total_amount);
    const transaction_uuid = `${order.order_id}-${Date.now()}`;
    const product_code = process.env.ESEWA_PRODUCT_CODE;

    const signed_field_names = "total_amount,transaction_uuid,product_code";
    const message = `total_amount=${amount},transaction_uuid=${transaction_uuid},product_code=${product_code}`;
    const signature = generateSignature(message, process.env.ESEWA_SECRET_KEY);

    await pool.query(
      `UPDATE orders
       SET transaction_uuid = $1,
           payment_status = 'Pending',
           order_status = 'Pending Payment'
       WHERE order_id = $2`,
      [transaction_uuid, order.order_id]
    );

    return res.json({
      amount,
      tax_amount: 0,
      total_amount: amount,
      transaction_uuid,
      product_code,
      product_service_charge: 0,
      product_delivery_charge: 0,
      success_url: process.env.ESEWA_SUCCESS_URL,
      failure_url: process.env.ESEWA_FAILURE_URL,
      signed_field_names,
      signature,
    });
  } catch (err) {
    console.error("eSewa retry error:", err);
    return res.status(500).json({ error: "Failed to retry payment" });
  }
});

export default router;