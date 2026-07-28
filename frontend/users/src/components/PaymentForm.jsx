import { useState } from "react";
// import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Lock, Loader2 } from "lucide-react";
import { setOrderStep } from "../store/slices/orderSlice";
import { clearCart } from "../store/slices/cartSlice";

const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

// const cardElementOptions = {
//   style: {
//     base: {
//       fontSize: "14px",
//       color: "#2A2420",
//       "::placeholder": { color: "#A79E8E" },
//     },
//     invalid: { color: "#8B1E3F" },
//   },
// };

const PaymentForm = ({ amount, onPlaceOrder, isPlacing }) => {
  // const clientSecret = useSelector((state) => state.order.paymentIntent);
  // // // const stripe = useStripe();
  // const elements = useElements();
  const [errorMessage, setErrorMessage] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setErrorMessage("");
    setIsProcessing(true);

    try {
      await onPlaceOrder();
    } catch (error) {
      setErrorMessage("Unable to initiate payment.");
    }

    setIsProcessing(false);
  };

  const busy = isProcessing || isPlacing;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {typeof amount === "number" && (
        <div className="flex items-center justify-between text-sm bg-[#F5F1E8] rounded-lg px-4 py-3">
          <span className="text-[#5B564E]">Amount to pay</span>
          <span className="font-semibold text-[#2A2420]">{money(amount)}</span>
        </div>
      )}

      <div className="rounded-lg border border-[#E7DFD1] bg-[#F8F6F2] p-4">
        <p className="font-medium">
          Razorpay Secure Checkout
        </p>

        <p className="text-sm text-[#666] mt-1">
          After clicking Pay, Razorpay will open securely.
        </p>
      </div>

      {errorMessage && <p className="text-xs text-[#8B1E3F]">{errorMessage}</p>}

      <button
        type="submit"
        disabled={busy}
        className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#8B1E3F] text-white
          text-sm font-medium py-3.5 hover:bg-[#6E1731] transition-colors
          disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {busy && <Loader2 size={16} className="animate-spin" />}
        {busy ? "Processing…" : `Pay ${typeof amount === "number" ? money(amount) : ""}`}
      </button>

      <p className="flex items-center justify-center gap-1.5 text-xs text-[#A79E8E]">
        <Lock size={11} />
        Payments are encrypted and processed securely.
      </p>
    </form>
  );
};

export default PaymentForm;