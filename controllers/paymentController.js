import crypto from "crypto";
import database from "../database/db.js";
import ErrorHandler from "../middlewares/errorMiddleware.js";
import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";
import { createShipmentForOrder } from "../utils/createOrderShipment.js";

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
    `SELECT * FROM payments WHERE razorpay_order_id = $1`,
    [razorpay_order_id]
  );

  if (paymentResult.rows.length === 0) {
    return next(new ErrorHandler("Payment not found.", 404));
  }

  const payment = paymentResult.rows[0];

  // Idempotency guard — if this payment was already verified (and the
  // real order already created), just return it instead of creating a
  // second order.
  if (payment.payment_status === "Paid" && payment.order_id) {
    const existingOrder = await database.query("SELECT * FROM orders WHERE id = $1", [
      payment.order_id,
    ]);
    return res.status(200).json({
      success: true,
      message: "Payment already verified.",
      order: existingOrder.rows[0],
    });
  }

  const payload = payment.pending_payload;

  if (!payload) {
    return next(new ErrorHandler("No pending order data found for this payment.", 400));
  }

  if (req.user && payload.buyer_id !== req.user.id) {
    return next(new ErrorHandler("Not authorized for this payment.", 403));
  }

  // ==========================================
  // CREATE THE REAL ORDER NOW — only reachable after signature verification
  // has passed, so an order only ever exists in the DB for a genuinely
  // completed payment.
  // ==========================================

  const orderResult = await database.query(
    `INSERT INTO orders
      (buyer_id, total_price, tax_price, shipping_price, payment_method, payment_status, paid_at)
     VALUES ($1, $2, $3, $4, 'razorpay', 'paid', NOW())
     RETURNING *`,
    [payload.buyer_id, payload.total_price, payload.tax_price, payload.shipping_price]
  );

  const order = orderResult.rows[0];
  const orderId = order.id;

  const values = [];
  const placeholders = [];

  payload.items.forEach((item, index) => {
    values.push(
      orderId,
      item.product_id,
      item.quantity,
      item.price,
      item.image,
      item.title
    );

    const offset = index * 6;
    placeholders.push(
      `($${offset + 1},$${offset + 2},$${offset + 3},$${offset + 4},$${offset + 5},$${offset + 6})`
    );
  });

  await database.query(
    `INSERT INTO order_items
      (order_id,product_id,quantity,price,image,title)
      VALUES ${placeholders.join(",")}`,
    values
  );

  await database.query(
    `INSERT INTO shipping_info
      (order_id,full_name,state,city,country,address,pincode,phone)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8)`,
    [
      orderId,
      payload.full_name,
      payload.state,
      payload.city,
      payload.country,
      payload.address,
      payload.pincode,
      payload.phone,
    ]
  );

  for (const item of payload.items) {
    await database.query(
      `UPDATE products SET stock = GREATEST(stock - $1, 0) WHERE id = $2`,
      [item.quantity, item.product_id]
    );
  }

  await database.query(
    `UPDATE payments
     SET payment_status = 'Paid',
         order_id = $1,
         razorpay_payment_id = $2,
         razorpay_signature = $3,
         pending_payload = NULL
     WHERE razorpay_order_id = $4`,
    [orderId, razorpay_payment_id, razorpay_signature, razorpay_order_id]
  );

  // NEW: create the Delhivery shipment automatically now that payment is
  // confirmed. This never throws or blocks the response below — the
  // customer's payment already succeeded, so a shipping API hiccup must
  // not affect that. On failure it just logs and leaves the order at its
  // default 'pending' shipping_status for manual handling.
  createShipmentForOrder(orderId, payload).catch((err) => {
    console.error(`Shipment creation crashed for order ${orderId}:`, err);
  });

  res.status(200).json({
    success: true,
    message: "Payment Verified Successfully",
    order,
  });
});

// @desc    Mark a payment as failed/cancelled — called when the Razorpay
//          popup is dismissed without completing payment, or the
//          `payment.failed` event fires client-side. Since no order was
//          ever created for a pending payment, this only needs to update
//          the payments row itself — nothing to clean up in orders.
// @route   POST /api/v1/payment/failed
// @access  Private
export const markPaymentFailed = catchAsyncErrors(async (req, res, next) => {
  const { razorpay_order_id, reason } = req.body;

  if (!razorpay_order_id) {
    return next(new ErrorHandler("razorpay_order_id is required.", 400));
  }

  const paymentResult = await database.query(
    `SELECT * FROM payments WHERE razorpay_order_id = $1`,
    [razorpay_order_id]
  );

  if (paymentResult.rows.length === 0) {
    return next(new ErrorHandler("Payment not found.", 404));
  }

  const payment = paymentResult.rows[0];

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
    `UPDATE payments
     SET payment_status = 'Failed', pending_payload = NULL
     WHERE razorpay_order_id = $1`,
    [razorpay_order_id]
  );

  res.status(200).json({
    success: true,
    message: reason || "Payment was not completed.",
  });
});