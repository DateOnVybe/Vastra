import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";
import ErrorHandler from "../middlewares/errorMiddleware.js";
import database from "../database/db.js";
import { createShipment as createDelhiveryShipment } from "../utils/delhivery/CreateShipment.js";

// Ordered list of the "happy path" statuses — used to know what "next" means
// and to stop an admin from moving a shipment backward by mistake.
const STATUS_FLOW = ["pending", "packed", "shipped", "out_for_delivery", "delivered"];
const TERMINAL_STATUSES = ["delivered", "cancelled", "returned"];

// Builds a public tracking URL for the carrier.
const buildTrackingUrl = (carrier, trackingNumber) => {
  if (!trackingNumber) return null;
  const c = (carrier || "").toLowerCase();
  if (c === "ekart") {
    return `https://ekartlogistics.com/track/${trackingNumber}`;
  }
  if (c === "delhivery") {
    return `https://www.delhivery.com/track/package/${trackingNumber}`;
  }
  // Generic fallback
  return null;
};

// @desc    Create a real Delhivery shipment for an order (calls Delhivery's
//          API instead of expecting a manually-typed tracking number)
// @route   POST /api/v1/shipping/:orderId/create
// @access  Private/Admin
export const createShipment = catchAsyncErrors(async (req, res, next) => {
  const { orderId } = req.params;

  // Fetch the order + shipping info together
  const orderResult = await database.query(
    `SELECT o.*,
        s.full_name, s.phone, s.address, s.city, s.state, s.country, s.pincode
     FROM orders o
     LEFT JOIN shipping_info s ON s.order_id = o.id
     WHERE o.id = $1`,
    [orderId]
  );

  if (orderResult.rows.length === 0) {
    return next(new ErrorHandler("Order not found.", 404));
  }

  const order = orderResult.rows[0];

  if (order.payment_status !== "paid") {
    return next(new ErrorHandler("Cannot ship an order that hasn't been paid.", 400));
  }

  if (order.tracking_number) {
    return next(new ErrorHandler("Shipment already created for this order.", 400));
  }

  // FIX: this endpoint had no way to know shipment quantity — order_items
  // was never queried. Summing it here now.
  const itemsResult = await database.query(
    `SELECT COALESCE(SUM(quantity), 1) AS total_quantity FROM order_items WHERE order_id = $1`,
    [orderId]
  );
  const totalQuantity = Number(itemsResult.rows[0].total_quantity) || 1;

  // FIX: mapped to the field names your real createShipment() expects —
  // the deleted generateDelhiveryShipment.js used different field names
  // (full_name/address/etc as a separate shippingInfo object).
  const delhiveryOrder = {
    customerName: order.full_name,
    address: order.address,
    pincode: order.pincode,
    city: order.city,
    state: order.state,
    phone: order.phone,
    orderId,
    paymentMode: "Prepaid", // site is Razorpay-only
    amount: order.total_price,
    quantity: totalQuantity,
  };

  // FIX: createShipment() throws on failure rather than returning
  // { success: false } like the old util did — wrap in try/catch to keep
  // the same specific error messaging this endpoint had before.
  let shipmentResponse;
  try {
    shipmentResponse = await createDelhiveryShipment(delhiveryOrder);
  } catch (error) {
    console.error("DELHIVERY SHIPMENT FAILED:", error?.response?.data || error.message);
    return next(new ErrorHandler("Failed to create Delhivery shipment.", 500));
  }

  const waybill = shipmentResponse?.waybill;

  if (!waybill) {
    console.error("DELHIVERY RESPONSE MISSING WAYBILL:", shipmentResponse);
    return next(new ErrorHandler("Delhivery did not return a waybill number.", 500));
  }

  const carrier = "Delhivery";
  const trackingUrl = buildTrackingUrl(carrier, waybill);

  const result = await database.query(
    `UPDATE orders
     SET carrier = $1, tracking_number = $2, tracking_url = $3,
         shipping_status = 'packed'
     WHERE id = $4 RETURNING *`,
    [carrier, waybill, trackingUrl, orderId]
  );

  await database.query(
    `INSERT INTO order_tracking_events (order_id, status, note, created_by)
     VALUES ($1, 'packed', $2, $3)`,
    [orderId, `Shipment created via Delhivery — waybill ${waybill}`, req.user.id]
  );

  res.status(201).json({
    success: true,
    message: "Delhivery shipment created.",
    order: result.rows[0],
    waybill,
  });
});

// @desc    Add a tracking event / update shipment status
// @route   POST /api/v1/shipping/:orderId/events
// @access  Private/Admin
export const addTrackingEvent = catchAsyncErrors(async (req, res, next) => {
  const { orderId } = req.params;
  const { status, location, note } = req.body;

  if (!status) {
    return next(new ErrorHandler("Status is required.", 400));
  }

  const order = await database.query("SELECT * FROM orders WHERE id = $1", [orderId]);
  if (order.rows.length === 0) {
    return next(new ErrorHandler("Order not found.", 404));
  }

  const currentStatus = order.rows[0].shipping_status;
  if (TERMINAL_STATUSES.includes(currentStatus)) {
    return next(
      new ErrorHandler(`Order is already ${currentStatus} and cannot be updated further.`, 400)
    );
  }

  const event = await database.query(
    `INSERT INTO order_tracking_events (order_id, status, location, note, created_by)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [orderId, status, location || null, note || null, req.user.id]
  );

  // Keep the parent order row in sync with the latest status for fast lookups
  const updateFields = ["shipping_status = $1"];
  const values = [status];
  let idx = 2;

  if (status === "shipped") {
    updateFields.push(`shipped_at = $${idx++}`);
    values.push(new Date().toISOString());
  }
  if (status === "delivered") {
    updateFields.push(`delivered_at = $${idx++}`);
    values.push(new Date().toISOString());
    updateFields.push(`order_status = $${idx++}`);
    values.push("delivered");
  }
  if (status === "cancelled") {
    updateFields.push(`order_status = $${idx++}`);
    values.push("cancelled");
  }

  values.push(orderId);
  await database.query(
    `UPDATE orders SET ${updateFields.join(", ")} WHERE id = $${idx}`,
    values
  );

  res.status(201).json({
    success: true,
    message: "Tracking updated.",
    event: event.rows[0],
  });
});

// @desc    Get full tracking timeline + shipment info for an order
// @route   GET /api/v1/shipping/:orderId
// @access  Private (order owner or admin)
export const getOrderTracking = catchAsyncErrors(async (req, res, next) => {
  const { orderId } = req.params;
  const orderResult = await database.query(
    `SELECT
        o.*,
        s.full_name,
        s.phone,
        s.address,
        s.city,
        s.state,
        s.country,
        s.pincode
     FROM orders o
     LEFT JOIN shipping_info s
       ON s.order_id = o.id
     WHERE o.id = $1`,
    [orderId]
  );

  if (orderResult.rows.length === 0) {
    return next(new ErrorHandler("Order not found.", 404));
  }

  const order = orderResult.rows[0];

  // Only the order's owner or an admin can view tracking
  if (order.buyer_id !== req.user.id && req.user.role !== "Admin") {
    return next(new ErrorHandler("Not authorized to view this order.", 403));
  }

  const eventsResult = await database.query(
    `SELECT * FROM order_tracking_events WHERE order_id = $1 ORDER BY created_at ASC`,
    [orderId]
  );

  res.status(200).json({
    success: true,
    order,
    events: eventsResult.rows,
    statusFlow: STATUS_FLOW,
  });
});

// @desc    Get tracking for all of the logged-in user's orders (lightweight list)
// @route   GET /api/v1/shipping/me/all
// @access  Private
export const getMyShipments = catchAsyncErrors(async (req, res, next) => {
  const result = await database.query(
    `SELECT id, order_number, shipping_status, carrier, tracking_number, tracking_url,
            estimated_delivery, shipped_at, delivered_at, created_at
     FROM orders
     WHERE buyer_id = $1
     ORDER BY created_at DESC`,
    [req.user.id]
  );

  res.status(200).json({
    success: true,
    shipments: result.rows,
  });
});

// @desc    Webhook for Delhivery status updates. Once you have Delhivery's
//          actual webhook payload spec/signature scheme from their docs or
//          your account rep, map their fields into addTrackingEvent's shape
//          here (status names will need translating — Delhivery's internal
//          status strings differ from your STATUS_FLOW values above).
// @route   POST /api/v1/shipping/webhook/:carrier
// @access  Public (should be secured with a shared secret / signature check
//          once you have real carrier credentials)
export const carrierWebhook = catchAsyncErrors(async (req, res, next) => {
  const { carrier } = req.params;

  // TODO: verify the request actually came from Delhivery (signature/secret
  // header check) before trusting anything in req.body once this goes live.

  console.log(`[${carrier} webhook] received:`, req.body);

  res.status(200).json({ success: true, message: "Webhook received." });
});