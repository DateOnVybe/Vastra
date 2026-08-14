import database from "../database/db.js";
import Razorpay from "razorpay";

export async function generateRazorpayOrder(orderId, totalPrice) {
  try {
    console.log("========== RAZORPAY ==========");
    console.log("Order ID:", orderId);
    console.log("Received Amount:", totalPrice);

    // --------------------------------------------------
    // 1. CHECK RAZORPAY ENVIRONMENT VARIABLES
    // --------------------------------------------------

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

    // --------------------------------------------------
    // 2. VALIDATE ORDER ID
    // --------------------------------------------------

    if (!orderId) {
      throw new Error("Order ID is missing.");
    }

    // --------------------------------------------------
    // 3. VALIDATE TOTAL PRICE
    // --------------------------------------------------

    const numericAmount = Number(totalPrice);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      throw new Error(
        `Invalid order amount: ${totalPrice}`
      );
    }

    // Razorpay accepts amount in paise
    const amountInPaise = Math.round(numericAmount * 100);

    if (amountInPaise <= 0) {
      throw new Error(
        `Invalid Razorpay amount in paise: ${amountInPaise}`
      );
    }

    console.log("Amount in INR:", numericAmount);
    console.log("Amount in Paise:", amountInPaise);

    // --------------------------------------------------
    // 4. CREATE RAZORPAY CLIENT
    // --------------------------------------------------

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    // --------------------------------------------------
    // 5. CREATE UNIQUE RECEIPT
    // --------------------------------------------------

    const receipt = `rcpt_${String(orderId).replace(/-/g, "").slice(0, 30)}`;

    const options = {
      amount: amountInPaise,
      currency: "INR",
      receipt,
    };

    console.log(
      "Creating Razorpay Order with options:",
      options
    );

    // --------------------------------------------------
    // 6. CREATE RAZORPAY ORDER
    // --------------------------------------------------

    const razorpayOrder = await razorpay.orders.create(options);

    console.log("========== RAZORPAY ORDER CREATED ==========");
    console.log("Razorpay Order ID:", razorpayOrder.id);
    console.log("Razorpay Amount:", razorpayOrder.amount);
    console.log("Razorpay Currency:", razorpayOrder.currency);
    console.log("Razorpay Status:", razorpayOrder.status);

    // --------------------------------------------------
    // 7. SAVE PAYMENT INFORMATION IN DATABASE
    // --------------------------------------------------

    console.log("Saving payment information to database...");

    await database.query(
      `
      INSERT INTO payments
      (
        order_id,
        payment_type,
        payment_status,
        payment_intent_id
      )
      VALUES ($1, $2, $3, $4)
      `,
      [
        orderId,
        "Online",
        "Pending",
        razorpayOrder.id,
      ]
    );

    console.log("✅ Payment inserted into database.");

    // --------------------------------------------------
    // 8. RETURN SUCCESS
    // --------------------------------------------------

    return {
      success: true,
      order: razorpayOrder,
    };
  } catch (error) {
    // --------------------------------------------------
    // ERROR HANDLING
    // --------------------------------------------------

    console.error("========== RAZORPAY ERROR ==========");

    console.error("Message:", error?.message);
    console.error("Status Code:", error?.statusCode);
    console.error("Error Body:", error?.error);

    // Razorpay usually provides useful details here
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

    console.error(
      "Full Error:",
      JSON.stringify(
        error,
        Object.getOwnPropertyNames(error),
        2
      )
    );

    return {
      success: false,
      message:
        error?.error?.description ||
        error?.message ||
        "Unable to create Razorpay order.",
    };
  }
}