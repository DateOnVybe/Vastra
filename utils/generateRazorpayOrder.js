import database from "../database/db.js";
import Razorpay from "razorpay";

export async function generateRazorpayOrder(orderId, totalPrice) {
  try {
    console.log("========== RAZORPAY ==========");
    console.log("Order ID:", orderId);
    console.log("Amount:", totalPrice);

    console.log("KEY:", process.env.RAZORPAY_KEY_ID);
    console.log("SECRET:", process.env.RAZORPAY_KEY_SECRET ? "FOUND" : "MISSING");

    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      throw new Error("Razorpay keys are missing from environment variables.");
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const options = {
  amount: Math.round(totalPrice * 100),
  currency: "INR",
  receipt: `rcpt_${orderId.split("-")[0]}`,
};

    console.log("Creating Razorpay Order with options:", options);

    const order = await razorpay.orders.create(options);

    console.log("Razorpay Order Created");
    console.log(order);

    await database.query(
      `
      INSERT INTO payments
      (order_id,payment_type,payment_status,payment_intent_id)
      VALUES ($1,$2,$3,$4)
      `,
      [orderId, "Online", "Pending", order.id]
    );

    console.log("Payment inserted into DB");

    return {
      success: true,
      order,
    };
  } catch (error) {
    console.log("========= RAZORPAY ERROR =========");
    console.log("error.message:", error?.message);
    console.log("error.statusCode:", error?.statusCode);
    console.log("error.error (Razorpay body):", error?.error);
    console.log("Full error object:", JSON.stringify(error, Object.getOwnPropertyNames(error), 2));

    return {
      success: false,
      message: error?.error?.description || error?.message || "Unknown Razorpay error",
    };
  }
}