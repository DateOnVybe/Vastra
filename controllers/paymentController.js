import crypto from "crypto";
import database from "../database/db.js";
import ErrorHandler from "../middlewares/errorMiddleware.js";
import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";

export const verifyRazorpayPayment = catchAsyncErrors(
  async (req, res, next) => {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return next(new ErrorHandler("Payment details missing.", 400));
    }

    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(
        razorpay_order_id + "|" + razorpay_payment_id
      )
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      return next(new ErrorHandler("Payment verification failed.", 400));
    }

    // Find payment
    const paymentResult = await database.query(
      `SELECT * FROM payments WHERE payment_intent_id = $1`,
      [razorpay_order_id]
    );

    if (paymentResult.rows.length === 0) {
      return next(new ErrorHandler("Payment not found.", 404));
    }

    const payment = paymentResult.rows[0];

    // Update payment table
    await database.query(
      `
      UPDATE payments
      SET payment_status = 'Paid'
      WHERE payment_intent_id = $1
      `,
      [razorpay_order_id]
    );

    // Update order
    await database.query(
      `
      UPDATE orders
      SET paid_at = NOW()
      WHERE id = $1
      `,
      [payment.order_id]
    );

    // Reduce stock

    const orderedItems = await database.query(
      `
      SELECT product_id, quantity
      FROM order_items
      WHERE order_id = $1
      `,
      [payment.order_id]
    );

    for (const item of orderedItems.rows) {
      await database.query(
        `
        UPDATE products
        SET stock = stock - $1
        WHERE id = $2
        `,
        [item.quantity, item.product_id]
      );
    }

    res.status(200).json({
      success: true,
      message: "Payment Verified Successfully",
    });
  }
);