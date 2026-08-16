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

  // FIX: this table has no "payment_intent_id" column — the actual column
  // is "razorpay_order_id". The old query would 500 on every single
  // verification attempt.
  const paymentResult = await database.query(
    `SELECT * FROM payments WHERE razorpay_order_id = $1`,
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

  // FIX: same column name correction, plus now also saving the
  // razorpay_payment_id and razorpay_signature this table already has
  // columns for, so the payment record is actually complete.
  await database.query(
    `UPDATE payments
     SET payment_status = 'Paid',
         razorpay_payment_id = $1,
         razorpay_signature = $2
     WHERE razorpay_order_id = $3`,
    [razorpay_payment_id, razorpay_signature, razorpay_order_id]
  );

  // Also sync the orders table's own payment_status column — the
  // admin dashboard and "My Orders" pages read this directly off the
  // order row, not the payments table.
  const orderResult = await database.query(
    `UPDATE orders SET paid_at = NOW(), payment_status = 'paid' WHERE id = $1 RETURNING *`,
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

  // FIX: same column name correction as above.
  const paymentResult = await database.query(
    `SELECT * FROM payments WHERE razorpay_order_id = $1`,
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

  // FIX: same column name correction.
  await database.query(
    `UPDATE payments SET payment_status = 'Failed' WHERE razorpay_order_id = $1`,
    [razorpay_order_id]
  );

  // Sync orders.payment_status too, and mark order_status as 'Cancelled'
  // so it's clearly distinguishable from real pending orders on the
  // admin dashboard instead of sitting there as "Processing" forever.
  await database.query(
    `UPDATE orders SET payment_status = 'failed', order_status = 'Cancelled' WHERE id = $1`,
    [payment.order_id]
  );

  res.status(200).json({
    success: true,
    message: reason || "Payment was not completed.",
  });
});