import axios from "axios";

// Default parcel weight in grams, used when order items don't carry their
// own weight data. Adjust this (or wire in real per-product weights) once
// you have that data — it affects Delhivery's rate/serviceability check.
const DEFAULT_PARCEL_WEIGHT_GRAMS = 500;

export const generateDelhiveryShipment = async (order, shippingInfo) => {
  try {
    const totalQuantity = (order.order_items || []).reduce(
      (sum, item) => sum + (item.quantity || 1),
      0
    ) || 1;

    const payload = {
      shipments: [
        {
          name: shippingInfo.full_name,
          add: shippingInfo.address,
          city: shippingInfo.city,
          state: shippingInfo.state,
          country: shippingInfo.country,
          pin: shippingInfo.pincode,
          phone: shippingInfo.phone,
          order: order.id,
          payment_mode: "Prepaid", // since you're on Razorpay
          total_amount: order.total_price,
          products_desc: "Saree",
          quantity: totalQuantity,
          // FIX: weight was missing entirely — required by Delhivery for
          // rate/serviceability calculation.
          weight: DEFAULT_PARCEL_WEIGHT_GRAMS,
        },
      ],
      pickup_location: {
        name: process.env.DELHIVERY_PICKUP_LOCATION,
      },
    };

    // FIX: the JSON payload must be URL-encoded before being placed inside
    // an application/x-www-form-urlencoded body — raw JSON.stringify()
    // output can contain characters (&, =, +, spaces) that corrupt the
    // encoded body if not escaped.
    const body = `format=json&data=${encodeURIComponent(JSON.stringify(payload))}`;

    const response = await axios.post(
      "https://track.delhivery.com/api/cmu/create.json",
      body,
      {
        headers: {
          Authorization: `Token ${process.env.DELHIVERY_API_TOKEN}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    return { success: true, data: response.data };
  } catch (error) {
    console.error("Delhivery shipment error:", error.response?.data || error.message);
    return { success: false, error: error.response?.data || error.message };
  }
};