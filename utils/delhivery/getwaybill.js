import axios from "axios";
import { config } from "dotenv";

config({ path: "./config/config.env" });

export async function getWaybill() {
  try {
    const response = await axios.get(
      `${process.env.DELHIVERY_BASE_URL}/waybill/api/fetch/json/?count=1`,
      {
        headers: {
          Authorization: `Token ${process.env.DELHIVERY_TOKEN}`,
          Accept: "application/json",
        },
      }
    );

    const waybill = response.data?.waybill;

    if (!waybill) {
      throw new Error("No waybill received from Delhivery.");
    }

    return waybill;
  } catch (error) {
    console.error("❌ Failed to fetch Waybill");

    if (error.response) {
      console.error(error.response.data);
    } else {
      console.error(error.message);
    }

    throw error;
  }
}