import axios from "axios";
import { config } from "dotenv";

config({ path: "./config/config.env" });

export async function getWaybill() {
  try {
    // FIX: endpoint was "/waybill/api/fetch/json/" — the documented,
    // correct path is "/waybill/api/bulk/json/".
    const response = await axios.get(
      `${process.env.DELHIVERY_BASE_URL}/waybill/api/bulk/json/?count=1`,
      {
        headers: {
          Authorization: `Token ${process.env.DELHIVERY_TOKEN}`,
          Accept: "application/json",
        },
      }
    );

    console.log("WAYBILL RAW RESPONSE:", response.data);

    let waybill = null;

    // Delhivery's bulk waybill response can come back in a few shapes
    // depending on account/API version — handle the common ones.
    if (typeof response.data === "string" && response.data.trim()) {
      // Sometimes returned as a plain comma-separated string of waybills.
      waybill = response.data.split(",")[0].trim();
    } else if (Array.isArray(response.data?.waybills) && response.data.waybills.length) {
      waybill = response.data.waybills[0];
    } else if (response.data?.waybill) {
      waybill = response.data.waybill;
    }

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