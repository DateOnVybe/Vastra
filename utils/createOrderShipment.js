import database from "../database/db.js";
import { createShipment } from "./delhivery/CreateShipment.js";

// Called right after a real order is created in verifyRazorpayPayment.
// Never throws — a Delhivery failure must not undo a successful payment.
// On failure, the order simply stays at its default shipping_status
// ('pending') so it's visible on the admin dashboard for manual handling.
export async function createShipmentForOrder(orderId, payload, paymentMode = "Prepaid") {
  try {
    const totalQuantity =
      (payload.items || []).reduce((sum, item) => sum + (item.quantity || 1), 0) || 1;

    // Mapped to the exact field names your createShipment() expects.
    const order = {
      customerName: payload.full_name,
      address: payload.address,
      pincode: payload.pincode,
      city: payload.city,
      state: payload.state,
      phone: payload.phone,
      orderId: orderId,
      paymentMode, // "Prepaid" for Razorpay, "COD" for cash on delivery
      amount: payload.total_price,
      quantity: totalQuantity,
    };

    const result = await createShipment(order);

    const waybill = result?.waybill;

    if (!waybill) {
      console.error(`Delhivery response for order ${orderId} had no waybill:`, result);
      return { success: false };
    }

    const trackingUrl = `https://www.delhivery.com/track/package/${waybill}`;

    await database.query(
      `UPDATE orders
       SET carrier = 'Delhivery',
           tracking_number = $1,
           tracking_url = $2,
           shipping_status = 'packed'
       WHERE id = $3`,
      [waybill, trackingUrl, orderId]
    );

    await database.query(
      `INSERT INTO order_tracking_events (order_id, status, note)
       VALUES ($1, 'packed', 'Shipment created with Delhivery')`,
      [orderId]
    );

    console.log(`Delhivery shipment created for order ${orderId}: ${waybill}`);

    return { success: true, waybill };
  } catch (error) {
    console.error(`Shipment creation failed for order ${orderId}:`, error?.response?.data || error.message);
    return { success: false };
  }
}