import axios from "axios";
import { config } from "dotenv";
import { getWaybill } from "./getwaybill.js";

config({ path: "./config/config.env" });

export async function createShipment(order) {
  try {
    const waybill = await getWaybill();

    const shipment = {
      shipments: [
        {
          name: order.customerName,
          add: order.address,
          pin: order.pincode,
          city: order.city,
          state: order.state,
          country: "India",
          phone: order.phone,
          order: order.orderId,
          payment_mode: order.paymentMode,
          return_pin: "226022",
          return_city: "Lucknow",
          return_phone: "9277137837",
          return_add: "VASTRAMAYA 1 B2C",
          return_state: "Uttar Pradesh",
          return_country: "India",
          products_desc: "Saree",
          hsn_code: "5407",
          cod_amount:
            order.paymentMode === "COD"
              ? order.amount
              : 0,
          order_date: new Date().toISOString(),
          total_amount: order.amount,
          seller_add: "Vastramaya",
          seller_name: "Vastramaya",
          seller_inv: order.orderId,
          quantity: order.quantity,
          waybill,
          shipment_width: 25,
          shipment_height: 5,
          weight: 0.8,
          shipping_mode: "Surface",
        },
      ],
      pickup_location: {
        name: "VASTRAMAYA 1 B2C",
      },
    };

    const response = await axios.post(
      `${process.env.DELHIVERY_BASE_URL}/api/cmu/create.json`,
      `format=json&data=${JSON.stringify(shipment)}`,
      {
        headers: {
          Authorization: `Token ${process.env.DELHIVERY_TOKEN}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    // FIX: waybill was generated above but never returned — the calling
    // code needs it to save tracking_number into the orders table.
    return { ...response.data, waybill };
  } catch (error) {
    console.error("❌ Shipment Creation Failed");

    if (error.response) {
      console.error(error.response.data);
    } else {
      console.error(error.message);
    }

    throw error;
  }
}