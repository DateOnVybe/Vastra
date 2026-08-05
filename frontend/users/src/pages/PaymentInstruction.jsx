import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { MessageCircle, Copy, CheckCircle, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { placeOrder } from "../store/slices/orderSlice";

import paymentQR from "../assets/paymentQR.png";

const money = (n) =>
  `₹${Number(n || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const PaymentInstructions = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const {
    amount = 0,
    shipping = {},
    items = [],
  } = location.state || {};

  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // ===========================
  // CHANGE THESE DETAILS
  // ===========================

  const WHATSAPP_NUMBER = "919277137837";
  const UPI_ID = "QR918660610204-0210@unionbankofindia";

  // ===========================

  const copyUPI = () => {
    navigator.clipboard.writeText(UPI_ID);
    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  const buildWhatsAppMessage = () => {
    let message = "";

    message += "🌸 *NEW ORDER - VASTRAMAYA* 🌸\n\n";

    message += "━━━━━━━━━━━━━━━━━━━━━━\n";
    message += "👤 *CUSTOMER DETAILS*\n";
    message += "━━━━━━━━━━━━━━━━━━━━━━\n";

    message += `Name : ${shipping.fullName}\n`;
    message += `Phone : ${shipping.phone}\n`;
    message += `Address : ${shipping.address}\n`;
    message += `${shipping.city}, ${shipping.state}\n`;
    message += `Pincode : ${shipping.pincode}\n\n`;

    message += "━━━━━━━━━━━━━━━━━━━━━━\n";
    message += "🛍 *ORDER ITEMS*\n";
    message += "━━━━━━━━━━━━━━━━━━━━━━\n";

    items.forEach((item, index) => {
      message += `${index + 1}. ${item.product.name}\n`;
      message += `   Qty : ${item.quantity}\n`;
      message += `   Price : ${money(item.product.price)}\n\n`;
    });

    message += "━━━━━━━━━━━━━━━━━━━━━━\n";
    message += `💰 *TOTAL AMOUNT : ${money(amount)}*\n`;
    message += "━━━━━━━━━━━━━━━━━━━━━━\n\n";

    message += "✅ I have successfully completed the payment.\n\n";

    message += "🧾 *UPI Transaction ID / Reference Number*\n";
    message += "__________________________\n\n";

    message += "📷 I have attached the payment screenshot.\n\n";

    message += "Kindly verify my payment and confirm my order.\n\n";

    message += "Thank you ❤️";

    return encodeURIComponent(message);
  };

  const handlePaymentDone = async () => {
    setSubmitting(true);

    const resultAction = await dispatch(
      placeOrder({
        full_name: shipping.fullName,
        phone: shipping.phone,
        address: shipping.address,
        city: shipping.city,
        state: shipping.state,
        pincode: shipping.pincode,
        country: shipping.country || "India",
        orderedItems: items,
        paymentMethod: "whatsapp",
      })
    );

    setSubmitting(false);

    // Always open WhatsApp regardless of order-save outcome, so the
    // customer can still reach you even if something went wrong saving it.
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${buildWhatsAppMessage()}`,
      "_blank"
    );

    if (placeOrder.fulfilled.match(resultAction)) {
      // FIX: the backend response returns `orderId` directly, not a
      // nested `order.id` — that mismatch was why navigate() always
      // fell back to the id-less "/order-success" path.
      const orderId = resultAction.payload?.orderId;
      navigate(orderId ? `/order-success/${orderId}` : "/order-success");
    }
    // If it failed, placeOrder's own rejected-case toast already told the
    // user; we just don't navigate away, so they stay on this page.
  };

  return (
    <div className="min-h-screen bg-[#FBF8F3] py-12 px-4">

      <div className="max-w-xl mx-auto bg-white rounded-2xl shadow-lg border border-[#EFE8DA] p-8">

        <h1
          className="text-4xl text-center text-[#2A2420]"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          Complete Your Payment
        </h1>

        <p className="text-center text-[#777] mt-3">
          Scan the QR Code below and complete your payment.
        </p>

        <div className="mt-8 bg-[#F9F5EE] rounded-xl p-5 flex justify-between">

          <span className="text-[#555]">
            Amount to Pay
          </span>

          <span className="font-bold text-xl text-[#8B1E3F]">
            {money(amount)}
          </span>

        </div>

        <div className="mt-8 flex justify-center">

          <img
            src={paymentQR}
            alt="Payment QR"
            className="w-72 rounded-xl border"
          />

        </div>

        <div className="mt-8">

          <p className="font-semibold mb-2">
            UPI ID
          </p>

          <div className="flex">

            <input
              readOnly
              value={UPI_ID}
              className="flex-1 border rounded-l-lg px-4 py-3 bg-gray-50 text-black"
            />

            <button
              onClick={copyUPI}
              className="bg-[#8B1E3F] text-white px-5 rounded-r-lg hover:bg-[#721833]"
            >
              <Copy size={18} />
            </button>

          </div>

          {copied && (
            <p className="text-green-600 text-sm mt-2">
              UPI ID Copied Successfully
            </p>
          )}

        </div>

        <div className="mt-10 bg-yellow-50 border border-yellow-300 rounded-xl p-5">

          <h2 className="font-semibold text-lg">
            Instructions
          </h2>

          <ul className="mt-4 space-y-3 text-[#555]">

            <li>✅ Scan the QR Code.</li>

            <li>
              ✅ Pay exactly <b>{money(amount)}</b>.
            </li>

            <li>✅ Save the payment screenshot.</li>

            <li>✅ Click the WhatsApp button below.</li>

            <li>✅ WhatsApp will automatically open with your order details.</li>

            <li>✅ Attach your payment screenshot.</li>

            <li>✅ Enter the UPI Transaction ID.</li>

            <li>✅ Click Send.</li>

          </ul>

        </div>

        <button
          onClick={handlePaymentDone}
          disabled={submitting}
          className="w-full mt-10 bg-green-600 hover:bg-green-700 transition rounded-xl py-4 text-white font-semibold
            flex justify-center items-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {submitting ? (
            <>
              <LoaderCircle size={18} className="animate-spin" />
              Saving your order...
            </>
          ) : (
            <>
              <MessageCircle />
              I HAVE COMPLETED PAYMENT
            </>
          )}
        </button>

        <div className="mt-8 flex items-center justify-center gap-2 text-[#777]">

          <CheckCircle
            className="text-green-600"
            size={18}
          />

          Your order will be confirmed after payment verification.

        </div>

      </div>

    </div>
  );
};

export default PaymentInstructions;