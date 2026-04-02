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
    // eSewa sends base64-encoded JSON in `data` query param
    const encoded = req.query.data;
    if (!encoded) {
      return res.redirect(
        `${process.env.CLIENT_URL}/payment-failed?reason=no_data`
      );
    }

    const decoded = JSON.parse(Buffer.from(encoded, "base64").toString("utf-8"));
    console.log("eSewa decoded response:", decoded);

    // 1. Verify signature
    if (!verifySignature(decoded)) {
      console.error("Signature mismatch");
      return res.redirect(
        `${process.env.CLIENT_URL}/payment-failed?reason=invalid_signature`
      );
    }

    // 2. Check status
    if (decoded.status !== "COMPLETE") {
      return res.redirect(
        `${process.env.CLIENT_URL}/payment-failed?reason=not_complete`
      );
    }

    // 3. Extract order_id from transaction_uuid (format: "orderId-timestamp")
    const order_id = parseInt(decoded.transaction_uuid.split("-")[0]);

    // 4. Verify transaction with eSewa API
    const verifyUrl = `https://rc-epay.esewa.com.np/api/epay/transaction/status/?product_code=${process.env.ESEWA_PRODUCT_CODE}&transaction_uuid=${decoded.transaction_uuid}&total_amount=${decoded.total_amount}`;

    const verifyRes = await fetch(verifyUrl);
    const verifyData = await verifyRes.json();
    console.log("eSewa verify response:", verifyData);

    if (verifyData.status !== "COMPLETE") {
      return res.redirect(
        `${process.env.CLIENT_URL}/payment-failed?reason=verification_failed`
      );
    }

    // 5. Update order payment status
    await pool.query(
      `UPDATE orders 
       SET payment_status = 'Paid', 
           esewa_transaction_code = $1
       WHERE order_id = $2`,
      [decoded.transaction_code, order_id]
    );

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
  console.log("eSewa payment failed:", req.query);
  return res.redirect(
    `${process.env.CLIENT_URL}/payment-failed?reason=cancelled`
  );
});

export default router;