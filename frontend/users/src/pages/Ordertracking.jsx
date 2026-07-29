import { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Package,
  PackageCheck,
  Truck,
  Home,
  XCircle,
  MapPin,
  ExternalLink,
  Check,
} from "lucide-react";
import { fetchOrderTracking } from "../store/slices/trackingSlice";

const STATUS_META = {
  pending: { label: "Order Placed", icon: Package },
  packed: { label: "Packed", icon: PackageCheck },
  shipped: { label: "Shipped", icon: Truck },
  out_for_delivery: { label: "Out for Delivery", icon: Truck },
  delivered: { label: "Delivered", icon: Home },
  cancelled: { label: "Cancelled", icon: XCircle },
  returned: { label: "Returned", icon: XCircle },
};

const formatDate = (iso) => {
  if (!iso) return "";
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

const OrderTracking = () => {
  const { orderId } = useParams();
  const dispatch = useDispatch();
  const { order, events, statusFlow, loading } = useSelector((state) => state.tracking);

  useEffect(() => {
    dispatch(fetchOrderTracking(orderId));
  }, [dispatch, orderId]);

  if (loading && !order) {
    return (
      <div className="min-h-screen bg-[#FBF8F3] flex items-center justify-center">
        <p className="text-sm text-[#8C8577]">Loading tracking info…</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#FBF8F3] flex flex-col items-center justify-center text-center px-4">
        <Package size={32} className="text-[#D4AF37] mb-3" />
        <h1
          className="text-2xl text-[#2A2420]"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          Order not found
        </h1>
        <Link to="/orders" className="text-sm text-[#8B1E3F] hover:underline mt-3">
          Back to my orders
        </Link>
      </div>
    );
  }

  const isTerminalBad = ["cancelled", "returned"].includes(order.shipping_status);
  const currentStepIndex = statusFlow.indexOf(order.shipping_status);

  return (
    <div className="min-h-screen bg-[#FBF8F3]">
      <div className="max-w-3xl mx-auto px-4 md:px-6 py-8 md:py-12">
        {/* Header */}
        <div className="mb-8">
          <p className="text-xs text-[#8C8577]">Order #{order.order_number || order.id}</p>
          <h1
            className="text-3xl text-[#2A2420] mt-1"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            {STATUS_META[order.shipping_status]?.label || "Tracking"}
          </h1>
          {order.estimated_delivery && !isTerminalBad && (
            <p className="text-sm text-[#8C8577] mt-1">
              Estimated delivery: {new Date(order.estimated_delivery).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          )}
        </div>

        {/* Carrier card */}
        {order.tracking_number && (
          <div className="bg-white border border-[#EFE8DA] rounded-2xl p-5 mb-6 flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="text-xs text-[#8C8577]">Carrier</p>
              <p className="text-sm font-medium text-[#2A2420]">{order.carrier}</p>
              <p className="text-xs text-[#8C8577] mt-1">
                Tracking #: <span className="text-[#2A2420]">{order.tracking_number}</span>
              </p>
            </div>
            {order.tracking_url && (
              <a
                href={order.tracking_url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 text-sm font-medium text-[#8B1E3F]
                  border border-[#8B1E3F]/30 rounded-lg px-4 py-2 hover:bg-[#8B1E3F]/6 transition"
              >
                Track on {order.carrier}
                <ExternalLink size={14} />
              </a>
            )}
          </div>
        )}

        {/* Progress steps */}
        {!isTerminalBad && (
          <div className="bg-white border border-[#EFE8DA] rounded-2xl p-6 mb-6">
            <div className="flex items-center justify-between">
              {statusFlow.map((status, i) => {
                const Icon = STATUS_META[status]?.icon || Package;
                const reached = i <= currentStepIndex;
                return (
                  <div key={status} className="flex-1 flex flex-col items-center relative">
                    {i > 0 && (
                      <div
                        className={`absolute top-4 right-1/2 w-full h-0.5 -z-0 ${
                          i <= currentStepIndex ? "bg-[#8B1E3F]" : "bg-[#EFE8DA]"
                        }`}
                      />
                    )}
                    <span
                      className={`relative z-10 w-9 h-9 rounded-full flex items-center justify-center
                        ${reached ? "bg-[#8B1E3F] text-white" : "bg-[#F5F1E8] text-[#A79E8E]"}`}
                    >
                      {i < currentStepIndex ? <Check size={15} /> : <Icon size={15} />}
                    </span>
                    <span
                      className={`text-[11px] text-center mt-2 leading-tight ${
                        reached ? "text-[#2A2420] font-medium" : "text-[#A79E8E]"
                      }`}
                    >
                      {STATUS_META[status]?.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Cancelled/returned banner */}
        {isTerminalBad && (
          <div className="bg-[#8B1E3F]/8 border border-[#8B1E3F]/20 rounded-2xl p-5 mb-6 flex items-center gap-3">
            <XCircle size={20} className="text-[#8B1E3F] shrink-0" />
            <p className="text-sm text-[#8B1E3F]">
              This order has been {order.shipping_status}.
            </p>
          </div>
        )}

        {/* Shipping address */}
        {order.full_name && (
          <div className="bg-white border border-[#EFE8DA] rounded-2xl p-5 mb-6">
            <h3 className="text-sm font-semibold text-[#2A2420] flex items-center gap-1.5 mb-2">
              <MapPin size={14} /> Shipping to
            </h3>
            <p className="text-sm text-[#5B564E]">
              {order.full_name} · {order.phone}
              <br />
              {order.address_line1}
              {order.address_line2 && `, ${order.address_line2}`}
              <br />
              {order.city}, {order.state} — {order.pincode}
            </p>
          </div>
        )}

        {/* Timeline */}
        <div className="bg-white border border-[#EFE8DA] rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-[#2A2420] mb-4">Tracking History</h3>

          {events.length === 0 ? (
            <p className="text-sm text-[#8C8577]">No tracking updates yet.</p>
          ) : (
            <div className="space-y-5">
              {[...events].reverse().map((event, i) => {
                const Icon = STATUS_META[event.status]?.icon || Package;
                return (
                  <div key={event.id} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <span className="w-8 h-8 rounded-full bg-[#8B1E3F]/10 text-[#8B1E3F] flex items-center justify-center shrink-0">
                        <Icon size={14} />
                      </span>
                      {i < events.length - 1 && <div className="w-px flex-1 bg-[#EFE8DA] mt-1" />}
                    </div>
                    <div className="pb-4">
                      <p className="text-sm font-medium text-[#2A2420]">
                        {STATUS_META[event.status]?.label || event.status}
                      </p>
                      {event.location && (
                        <p className="text-xs text-[#8C8577] mt-0.5">{event.location}</p>
                      )}
                      {event.note && <p className="text-xs text-[#8C8577] mt-0.5">{event.note}</p>}
                      <p className="text-xs text-[#A79E8E] mt-0.5">{formatDate(event.created_at)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;