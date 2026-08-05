import { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { CheckCircle2, Package, ArrowRight } from "lucide-react";
import { fetchOrderTracking } from "../store/slices/trackingSlice";

const money = (n) =>
  `₹${Number(n || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const OrderSuccess = () => {
  const { orderId } = useParams();
  const dispatch = useDispatch();
  const { order, loading } = useSelector((state) => state.tracking);

  useEffect(() => {
    if (orderId) dispatch(fetchOrderTracking(orderId));
  }, [dispatch, orderId]);

  const totalPaid = order?.total_price ?? order?.total_amount ?? order?.amount ?? 0;

  return (
    <div className="min-h-screen bg-[#FBF8F3] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center">
        <div className="w-16 h-16 rounded-full bg-[#3E7A4E]/10 flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 size={32} className="text-[#3E7A4E]" />
        </div>

        <h1
          className="text-3xl text-[#2A2420]"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          Order Confirmed
        </h1>
        <p className="text-sm text-[#8C8577] mt-2">
          Thank you for shopping with Vastramaya. Your saree is being prepared with care.
        </p>

        {loading ? (
          <div className="mt-8 text-sm text-[#8C8577]">Loading order details…</div>
        ) : order ? (
          <div className="bg-white border border-[#EFE8DA] rounded-2xl p-6 mt-8 text-left">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#8C8577]">Order number</span>
              <span className="font-medium text-[#2A2420]">
                #{order.order_number || order.id?.slice(0, 8)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm mt-2">
              <span className="text-[#8C8577]">Total paid</span>
              <span className="font-medium text-[#2A2420]">{money(totalPaid)}</span>
            </div>
            <div className="flex items-center justify-between text-sm mt-2">
              <span className="text-[#8C8577]">Payment status</span>
              <span className="font-medium text-[#3E7A4E] capitalize">
                {order.payment_status || "paid"}
              </span>
            </div>
          </div>
        ) : null}

        <div className="flex flex-col sm:flex-row gap-3 mt-8">
          {order && (
            <Link
              to={`/orders/${order.id}/tracking`}
              className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-[#8B1E3F]
                text-white text-sm font-medium py-3 hover:bg-[#6E1731] transition-colors"
            >
              <Package size={15} />
              Track Order
            </Link>
          )}
          <Link
            to="/products"
            className="flex-1 flex items-center justify-center gap-2 rounded-lg border border-[#E7DFD1]
              text-[#5B564E] text-sm font-medium py-3 hover:border-[#8B1E3F]/40 hover:text-[#8B1E3F] transition-colors"
          >
            Continue Shopping
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;