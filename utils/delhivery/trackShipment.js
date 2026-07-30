import axios from "axios";
import { config } from "dotenv";

config({ path: "./config/config.env" });

export async function trackShipment(waybill) {
  try {
    const response = await axios.get(
      `${process.env.DELHIVERY_BASE_URL}/api/v1/packages/json/?waybill=${waybill}`,
      {
        headers: {
          Authorization: `Token ${process.env.DELHIVERY_TOKEN}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("❌ Tracking Failed");

    if (error.response) {
      console.error(error.response.data);
    } else {
      console.error(error.message);
    }

    throw error;
  }
}