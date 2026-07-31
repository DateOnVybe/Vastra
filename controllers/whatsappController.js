import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";

export const createWhatsAppOrder = catchAsyncErrors(async (req, res) => {
  const {
    fullName,
    phone,
    address,
    city,
    state,
    pincode,
    cart,
    total,
  } = req.body;

  let message = `🛍️ *NEW ORDER - VASTRAMAYA*%0A%0A`;

  message += `👤 Name: ${fullName}%0A`;
  message += `📞 Phone: ${phone}%0A`;
  message += `🏠 Address: ${address}%0A`;
  message += `${city}, ${state} - ${pincode}%0A%0A`;

  message += `🛒 *Products*%0A`;

  cart.forEach((item) => {
    message += `• ${item.product.name}%0A`;
    message += `Qty: ${item.quantity}%0A`;
    message += `Price: ₹${item.product.price}%0A%0A`;
  });

  message += `💰 Total: ₹${total}`;

  const whatsappURL = `https://wa.me/919277137837?text=${message}`;

  res.status(200).json({
    success: true,
    whatsappURL,
  });
});