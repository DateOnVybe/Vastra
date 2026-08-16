import { useState } from "react";
import { Loader2, Lock, Banknote } from "lucide-react";

const money = (n) =>
  `₹${Number(n || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const PaymentForm = ({ amount, onPlaceOrder, onCODOrder, isPlacing }) => {
  const [method, setMethod] = useState("razorpay"); // "razorpay" | "cod"
  const [errorMessage, setErrorMessage] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setErrorMessage("");
    setIsProcessing(true);

    try {
      if (method === "cod") {
        await onCODOrder();
      } else {
        await onPlaceOrder();
      }
    } catch (error) {
      setErrorMessage("Unable to place order.");
    }

    setIsProcessing(false);
  };

  const busy = isProcessing || isPlacing;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {typeof amount === "number" && (
        <div className="flex items-center justify-between text-sm bg-[#F5F1E8] rounded-lg px-4 py-3">
          <span className="text-[#5B564E]">Amount to Pay</span>
          <span className="font-semibold text-[#2A2420]">
            {money(amount)}
          </span>
        </div>
      )}

      {/* Payment method selection */}
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => setMethod("razorpay")}
          className={`w-full text-left rounded-lg border p-4 transition-colors ${
            method === "razorpay"
              ? "border-[#8B1E3F] bg-[#8B1E3F]/5"
              : "border-[#E7DFD1] bg-[#F8F6F2]"
          }`}
        >
          <p className="font-medium text-[#2A2420]">Razorpay Secure Checkout</p>
          <p className="text-sm text-[#666] mt-1">
            Secure online payment using Razorpay.
          </p>
        </button>

        <button
          type="button"
          onClick={() => setMethod("cod")}
          className={`w-full text-left rounded-lg border p-4 transition-colors ${
            method === "cod"
              ? "border-[#8B1E3F] bg-[#8B1E3F]/5"
              : "border-[#E7DFD1] bg-[#F8F6F2]"
          }`}
        >
          <p className="font-medium text-[#2A2420] flex items-center gap-2">
            <Banknote size={16} />
            Cash on Delivery
          </p>
          <p className="text-sm text-[#666] mt-1">
            Pay in cash when your order arrives.
          </p>
        </button>
      </div>

      {errorMessage && (
        <p className="text-xs text-[#8B1E3F]">{errorMessage}</p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#8B1E3F]
        text-white text-sm font-medium py-3.5 hover:bg-[#6E1731]
        transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {busy && <Loader2 size={16} className="animate-spin" />}

        {busy
          ? "Processing..."
          : method === "cod"
          ? "Place Order (Pay on Delivery)"
          : `Pay via Razorpay ${typeof amount === "number" ? money(amount) : ""}`}
      </button>

      <p className="flex items-center justify-center gap-1.5 text-xs text-[#A79E8E]">
        <Lock size={11} />
        Your information remains secure.
      </p>
    </form>
  );
};

export default PaymentForm;