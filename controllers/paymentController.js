import crypto from "crypto";
import database from "../database/db.js";
import ErrorHandler from "../middlewares/errorMiddleware.js";
import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";

export const verifyRazorpayPayment = catchAsyncErrors(async (req, res, next) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return next(new ErrorHandler("Payment details missing.", 400));
  }

  const generatedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(razorpay_order_id + "|" + razorpay_payment_id)
    .digest("hex");

  if (generatedSignature !== razorpay_signature) {
    return next(new ErrorHandler("Payment verification failed.", 400));
  }

  const paymentResult = await database.query(
    `SELECT * FROM payments WHERE payment_intent_id = $1`,
    [razorpay_order_id]
  );

  if (paymentResult.rows.length === 0) {
    return next(new ErrorHandler("Payment not found.", 404));
  }

  const payment = paymentResult.rows[0];

  if (req.user) {
    const orderCheck = await database.query("SELECT buyer_id FROM orders WHERE id = $1", [
      payment.order_id,
    ]);
    if (orderCheck.rows.length === 0) {
      return next(new ErrorHandler("Order not found.", 404));
    }
    if (orderCheck.rows[0].buyer_id !== req.user.id) {
      return next(new ErrorHandler("Not authorized for this payment.", 403));
    }
  }

  // Idempotency guard — don't redo stock deduction if already verified
  if (payment.payment_status === "Paid") {
    const existingOrder = await database.query("SELECT * FROM orders WHERE id = $1", [
      payment.order_id,
    ]);
    return res.status(200).json({
      success: true,
      message: "Payment already verified.",
      order: existingOrder.rows[0],
    });
  }

  await database.query(
    `UPDATE payments SET payment_status = 'Paid' WHERE payment_intent_id = $1`,
    [razorpay_order_id]
  );

  const orderResult = await database.query(
    `UPDATE orders SET paid_at = NOW() WHERE id = $1 RETURNING *`,
    [payment.order_id]
  );

  const orderedItems = await database.query(
    `SELECT product_id, quantity FROM order_items WHERE order_id = $1`,
    [payment.order_id]
  );

  for (const item of orderedItems.rows) {
    await database.query(
      `UPDATE products SET stock = GREATEST(stock - $1, 0) WHERE id = $2`,
      [item.quantity, item.product_id]
    );
  }

  res.status(200).json({
    success: true,
    message: "Payment Verified Successfully",
    order: orderResult.rows[0],
  });
});

// @desc    Mark a payment as failed/cancelled — called when the Razorpay
//          popup is dismissed without completing payment, or the
//          `payment.failed` event fires client-side. Keeps the payment row
//          from sitting at 'Pending' forever with no record of what happened.
// @route   POST /api/v1/payment/failed
// @access  Private
export const markPaymentFailed = catchAsyncErrors(async (req, res, next) => {
  const { razorpay_order_id, reason } = req.body;

  if (!razorpay_order_id) {
    return next(new ErrorHandler("razorpay_order_id is required.", 400));
  }

  const paymentResult = await database.query(
    `SELECT * FROM payments WHERE payment_intent_id = $1`,
    [razorpay_order_id]
  );

  if (paymentResult.rows.length === 0) {
    return next(new ErrorHandler("Payment not found.", 404));
  }

  const payment = paymentResult.rows[0];

  if (req.user) {
    const orderCheck = await database.query("SELECT buyer_id FROM orders WHERE id = $1", [
      payment.order_id,
    ]);
    if (orderCheck.rows.length === 0) {
      return next(new ErrorHandler("Order not found.", 404));
    }
    if (orderCheck.rows[0].buyer_id !== req.user.id) {
      return next(new ErrorHandler("Not authorized for this payment.", 403));
    }
  }

  // Don't overwrite a payment that's already been successfully verified —
  // a late "dismiss" event firing after a fast success shouldn't undo it.
  if (payment.payment_status === "Paid") {
    return res.status(200).json({
      success: true,
      message: "Payment was already completed.",
      alreadyPaid: true,
    });
  }

  await database.query(
    `UPDATE payments SET payment_status = 'Failed' WHERE payment_intent_id = $1`,
    [razorpay_order_id]
  );

  res.status(200).json({
    success: true,
    message: reason || "Payment was not completed.",
  });
});