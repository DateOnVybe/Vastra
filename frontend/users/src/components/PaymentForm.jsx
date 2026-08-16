import { useState } from "react";
import { Loader2, Lock } from "lucide-react";


const money = (n) =>
     `₹${Number(n || 0).toLocaleString("en-IN", {
       minimumFractionDigits: 2,
       maximumFractionDigits: 2,
     })}`;

const PaymentForm = ({ amount, onPlaceOrder, isPlacing }) => {
  const [errorMessage, setErrorMessage] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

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
          <span className="text-[#5B564E]">Amount to Pay</span>
          <span className="font-semibold text-[#2A2420]">
            {money(amount)}
          </span>
        </div>
      )}

      {/* Razorpay Box */}
      <div className="rounded-lg border border-[#E7DFD1] bg-[#F8F6F2] p-4">
        <p className="font-medium text-[#2A2420]">
          Razorpay Secure Checkout
        </p>

        <p className="text-sm text-[#666] mt-1">
          Secure online payment using Razorpay.
        </p>
      </div>

      {errorMessage && (
        <p className="text-xs text-[#8B1E3F]">{errorMessage}</p>
      )}

      {/* Razorpay Button */}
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