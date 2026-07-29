import { Link, useParams } from "react-router-dom";
import { XCircle, RotateCcw } from "lucide-react";

const OrderFailed = () => {
  const { orderId } = useParams();

  return (
    <div className="min-h-screen bg-[#FBF8F3] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center">
        <div className="w-16 h-16 rounded-full bg-[#8B1E3F]/10 flex items-center justify-center mx-auto mb-6">
          <XCircle size={32} className="text-[#8B1E3F]" />
        </div>

        <h1
          className="text-3xl text-[#2A2420]"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          Payment Not Completed
        </h1>
        <p className="text-sm text-[#8C8577] mt-2">
          Your payment couldn't be processed. No amount has been charged. You can try again from
          your cart.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 mt-8">
          <Link
            to="/payment"
            className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-[#8B1E3F]
              text-white text-sm font-medium py-3 hover:bg-[#6E1731] transition-colors"
          >
            <RotateCcw size={15} />
            Try Again
          </Link>
          <Link
            to="/cart"
            className="flex-1 flex items-center justify-center gap-2 rounded-lg border border-[#E7DFD1]
              text-[#5B564E] text-sm font-medium py-3 hover:border-[#8B1E3F]/40 hover:text-[#8B1E3F] transition-colors"
          >
            Back to Cart
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderFailed;