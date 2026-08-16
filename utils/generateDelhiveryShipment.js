import axios from "axios";

export const generateDelhiveryShipment = async (order, shippingInfo) => {
  try {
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
          quantity: order.order_items?.length || 1,
        },
      ],
      pickup_location: {
        name: process.env.DELHIVERY_PICKUP_LOCATION,
      },
    };

    const response = await axios.post(
      "https://track.delhivery.com/api/cmu/create.json",
      `format=json&data=${JSON.stringify(payload)}`,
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