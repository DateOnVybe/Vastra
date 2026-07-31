import axios from "axios";

export const sendWhatsAppOrder = async (orderData) => {
  const { data } = await axios.post(
    "/api/v1/whatsapp/send",
    orderData,
    {
      withCredentials: true,
    }
  );

  return data;
};