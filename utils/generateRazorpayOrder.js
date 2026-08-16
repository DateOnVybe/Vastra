import database from "../database/db.js";
import Razorpay from "razorpay";

export async function generateRazorpayOrder(orderId, totalPrice) {
  try {
    console.log("========== RAZORPAY ==========");
    console.log("Order ID:", orderId);
    console.log("Received Amount:", totalPrice);

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    console.log("RAZORPAY KEY:", keyId ? "FOUND" : "MISSING");
    console.log(
      "RAZORPAY SECRET:",
      keySecret ? "FOUND" : "MISSING"
    );

    if (!keyId || !keySecret) {
      throw new Error(
        "Razorpay keys are missing from environment variables."
      );
    }

    if (!orderId) {
      throw new Error("Order ID is missing.");
    }

    const numericAmount = Number(totalPrice);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      throw new Error(`Invalid order amount: ${totalPrice}`);
    }

    // INR → paise
    const amountInPaise = Math.round(numericAmount * 100);

    if (amountInPaise < 100) {
      throw new Error(
        `Razorpay amount must be at least ₹1. Received: ${amountInPaise} paise`
      );
    }

    console.log("Amount INR:", numericAmount);
    console.log("Amount Paise:", amountInPaise);

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    // Must be unique and <= 40 characters
    const receipt = `rcpt_${String(orderId)
      .replace(/-/g, "")
      .slice(0, 30)}`;

    const options = {
      amount: amountInPaise,
      currency: "INR",
      receipt,
    };

    console.log(
      "Creating Razorpay order:",
      JSON.stringify(options, null, 2)
    );

    // ==========================================
    // RAZORPAY API
    // ==========================================

    const razorpayOrder = await razorpay.orders.create(options);

    console.log("========== RAZORPAY SUCCESS ==========");
    console.log("Razorpay Order ID:", razorpayOrder.id);
    console.log("Razorpay Amount:", razorpayOrder.amount);
    console.log("Razorpay Currency:", razorpayOrder.currency);
    console.log("Razorpay Status:", razorpayOrder.status);

    // ==========================================
    // SAVE PAYMENT IN DATABASE
    // ==========================================

    console.log("Saving payment into database...");

    try {
      // FIX: the payments table has no "payment_intent_id" column — this
      // is leftover from an old Stripe-based design. The actual column is
      // "razorpay_order_id", which is what this insert should populate.
      const paymentResult = await database.query(
        `
        INSERT INTO payments
        (
          order_id,
          payment_type,
          payment_status,
          razorpay_order_id
        )
        VALUES ($1, $2, $3, $4)
        RETURNING *
        `,
        [
          orderId,
          "Online",
          "Pending",
          razorpayOrder.id,
        ]
      );

      console.log("Payment DB record created:");
      console.log(paymentResult.rows[0]);
    } catch (dbError) {
      console.error("========== PAYMENT DATABASE ERROR ==========");
      console.error("Message:", dbError.message);
      console.error("Code:", dbError.code);
      console.error("Detail:", dbError.detail);
      console.error("Constraint:", dbError.constraint);
      console.error("Table:", dbError.table);
      console.error("Column:", dbError.column);

      throw new Error(
        `Razorpay order was created, but saving payment failed: ${dbError.message}`
      );
    }

    return {
      success: true,
      order: razorpayOrder,
    };

  } catch (error) {
    console.error("========== RAZORPAY ERROR ==========");

    console.error("Message:", error?.message);
    console.error("Status:", error?.statusCode);
    console.error("Error:", error?.error);

    if (error?.error) {
      console.error(
        "Razorpay Description:",
        error.error.description
      );

      console.error(
        "Razorpay Code:",
        error.error.code
      );

      console.error(
        "Razorpay Source:",
        error.error.source
      );

      console.error(
        "Razorpay Reason:",
        error.error.reason
      );
    }

    return {
      success: false,
      message:
        error?.error?.description ||
        error?.message ||
        "Unable to create Razorpay order.",
    };
  }
}