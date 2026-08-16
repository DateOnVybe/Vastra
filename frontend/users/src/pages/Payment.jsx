import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, Check } from "lucide-react";
import { toast } from "react-toastify";
import PaymentForm from "../components/PaymentForm";
import { placeOrder, placeCODOrder, verifyRazorpayPayment, markPaymentFailed } from "../store/slices/orderSlice";
import { toggleAuthPopup } from "../store/slices/popupSlice";

const money = (n) =>
     `₹${Number(n || 0).toLocaleString("en-IN", {
       minimumFractionDigits: 2,
       maximumFractionDigits: 2,
     })}`;

const DISCOUNT_PERCENT = 10;

const inputClasses =
  "w-full rounded-lg border border-[#E7DFD1] bg-white px-3.5 py-2.5 text-sm text-[#2A2420] " +
  "placeholder:text-[#A79E8E] outline-none transition " +
  "focus:border-[#8B1E3F] focus:ring-2 focus:ring-[#8B1E3F]/15";
const labelClasses = "block text-xs font-medium text-[#5B564E] mb-1.5";

const Payment = () => {
  const { authUser } = useSelector((state) => state.auth);
  const { cart } = useSelector((state) => state.cart);
  const { placingOrder } = useSelector((state) => state.order);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  const [shippingDetails, setShippingDetails] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
  });

  const items = cart || [];
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discountAmount = (subtotal * DISCOUNT_PERCENT) / 100;
  const total = subtotal - discountAmount;
  const shippingCharge = total > 1999 ? 0 : 99;
  const tax = total * 0.05;
  const totalWithTax = total + tax + shippingCharge;

  useEffect(() => {
    if (!authUser) {
      dispatch(toggleAuthPopup());
      navigate("/cart", { replace: true });
    }
  }, [authUser, dispatch, navigate]);

  if (!authUser) {
    return null;
  }

  if (!items.length) {
    navigate("/cart", { replace: true });
    return null;
  }

  const handleShippingChange = (e) => {
    setShippingDetails({ ...shippingDetails, [e.target.name]: e.target.value });
  };

  const handleShippingSubmit = (e) => {
    e.preventDefault();
    setStep(2);
  };

  const handlePlaceOrder = async () => {
    const resultAction = await dispatch(
      placeOrder({
        full_name: shippingDetails.fullName,
        phone: shippingDetails.phone,
        address: shippingDetails.address,
        city: shippingDetails.city,
        state: shippingDetails.state,
        pincode: shippingDetails.pincode,
        country: shippingDetails.country,
        orderedItems: items,
        paymentMethod: "razorpay",
      })
    );

    if (!placeOrder.fulfilled.match(resultAction)) return;

    // CHANGED: no orderId comes back anymore — no order exists yet, only
    // a pending Razorpay order + payment record. The real order is only
    // created after successful verification.
    const { razorpayOrder, key } = resultAction.payload;

    if (!razorpayOrder || !key) {
      console.error("Missing razorpayOrder or key in response:", resultAction.payload);
      toast.error("Couldn't start payment. Please try again.");
      return;
    }

    if (!window.Razorpay) {
      console.error("Razorpay SDK not loaded. Check index.html script tag.");
      toast.error("Payment couldn't load. Please refresh and try again.");
      return;
    }

    const options = {
      key,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      name: "Vastramaya",
      description: "Order Payment",
      order_id: razorpayOrder.id,
      handler: async function (response) {
        // Never trust this callback alone — the backend recomputes the
        // signature from razorpay_order_id + razorpay_payment_id and only
        // creates the real order if it genuinely matches.
        const verifyResult = await dispatch(
          verifyRazorpayPayment({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          })
        );

        if (verifyRazorpayPayment.fulfilled.match(verifyResult)) {
          const order = verifyResult.payload?.order;
          navigate(order?.id ? `/order-success/${order.id}` : "/order-success");
        } else {
          // CHANGED: no real order exists on a failed/rejected verification,
          // so there's no orderId to route to. Pass the reason via state
          // instead of a URL param.
          navigate("/order-failed", {
            state: { reason: "Payment verification failed." },
          });
        }
      },
      prefill: {
        name: shippingDetails.fullName,
        contact: shippingDetails.phone,
      },
      theme: {
        color: "#8B1E3F",
      },
      modal: {
        ondismiss: function () {
          // User closed the Razorpay popup without paying — mark the
          // pending payment failed. No order was ever created for it, so
          // there's nothing else to clean up.
          dispatch(
            markPaymentFailed({
              razorpay_order_id: razorpayOrder.id,
              reason: "Payment cancelled by user",
            })
          );
          toast.info("Payment cancelled.");
        },
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.on("payment.failed", function (response) {
      dispatch(
        markPaymentFailed({
          razorpay_order_id: response.error?.metadata?.order_id || razorpayOrder.id,
          reason: response.error?.description,
        })
      );
      navigate("/order-failed", {
        state: { reason: response.error?.description || "Payment failed." },
      });
    });
    rzp.open();
  };

  const handleCODOrder = async () => {
    const resultAction = await dispatch(
      placeCODOrder({
        full_name: shippingDetails.fullName,
        phone: shippingDetails.phone,
        address: shippingDetails.address,
        city: shippingDetails.city,
        state: shippingDetails.state,
        pincode: shippingDetails.pincode,
        country: shippingDetails.country,
        orderedItems: items,
      })
    );

    if (!placeCODOrder.fulfilled.match(resultAction)) return;

    const order = resultAction.payload?.order;
    navigate(order?.id ? `/order-success/${order.id}` : "/order-success");
  };

  return (
    <div className="min-h-screen bg-[#FBF8F3]">
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-8 md:py-12">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <button
            onClick={() => (step === 1 ? navigate("/cart") : setStep(1))}
            className="text-[#5B564E] hover:text-[#8B1E3F] transition"
            aria-label="Back"
          >
            <ArrowLeft size={20} />
          </button>
          <h1
            className="text-2xl md:text-3xl text-[#2A2420]"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            Checkout
          </h1>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-3 mb-8">
          {[
            { n: 1, label: "Shipping" },
            { n: 2, label: "Payment" },
          ].map((s, i) => (
            <div key={s.n} className="flex items-center gap-3">
              <div
                className={`flex items-center gap-2 text-sm font-medium ${step >= s.n ? "text-[#8B1E3F]" : "text-[#A79E8E]"
                  }`}
              >
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs
                    ${step > s.n
                      ? "bg-[#8B1E3F] text-white"
                      : step === s.n
                        ? "border-2 border-[#8B1E3F]"
                        : "border border-[#E7DFD1]"
                    }`}
                >
                  {step > s.n ? <Check size={13} /> : s.n}
                </span>
                {s.label}
              </div>
              {i === 0 && <div className="w-10 h-px bg-[#E7DFD1]" />}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-[1fr_360px] gap-10">
          {/* Step content */}
          <div>
            {step === 1 && (
              <form
                onSubmit={handleShippingSubmit}
                className="bg-white border border-[#EFE8DA] rounded-2xl p-6"
              >
                <h2 className="text-sm font-semibold text-[#2A2420] mb-4">Shipping Details</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className={labelClasses}>Full name</label>
                    <input
                      name="fullName"
                      value={shippingDetails.fullName}
                      onChange={handleShippingChange}
                      required
                      className={inputClasses}
                    />
                  </div>
                  <div>
                    <label className={labelClasses}>Phone</label>
                    <input
                      name="phone"
                      value={shippingDetails.phone}
                      onChange={handleShippingChange}
                      required
                      className={inputClasses}
                    />
                  </div>
                  <div>
                    <label className={labelClasses}>Pincode</label>
                    <input
                      name="pincode"
                      value={shippingDetails.pincode}
                      onChange={handleShippingChange}
                      required
                      className={inputClasses}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClasses}>Address</label>
                    <input
                      name="address"
                      value={shippingDetails.address}
                      onChange={handleShippingChange}
                      required
                      className={inputClasses}
                    />
                  </div>
                  <div>
                    <label className={labelClasses}>City</label>
                    <input
                      name="city"
                      value={shippingDetails.city}
                      onChange={handleShippingChange}
                      required
                      className={inputClasses}
                    />
                  </div>
                  <div>
                    <label className={labelClasses}>State</label>
                    <input
                      name="state"
                      value={shippingDetails.state}
                      onChange={handleShippingChange}
                      required
                      className={inputClasses}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full mt-6 rounded-lg bg-[#8B1E3F] text-white text-sm font-medium py-3
                    hover:bg-[#6E1731] transition-colors"
                >
                  Continue to Payment
                </button>

              </form>
            )}

            {step === 2 && (
              <div className="bg-white border border-[#EFE8DA] rounded-2xl p-6">
                <h2 className="text-sm font-semibold text-[#2A2420] mb-4">Payment</h2>
                <PaymentForm
                  amount={totalWithTax}
                  onPlaceOrder={handlePlaceOrder}
                  onCODOrder={handleCODOrder}
                  isPlacing={placingOrder}
                />
              </div>
            )}
          </div>

          {/* Order summary */}
          <div className="bg-white border border-[#EFE8DA] rounded-2xl p-6 h-fit">
            <h2 className="text-sm font-semibold text-[#2A2420] mb-4">Order Summary</h2>
            <div className="space-y-2 text-sm max-h-48 overflow-y-auto mb-4">
              {items.map((item) => (
                <div key={item.product.id} className="flex justify-between text-[#5B564E]">
                  <span className="truncate pr-2">
                    {item.product.name} × {item.quantity}
                  </span>
                  <span className="shrink-0">{money(item.product.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-[#EFE8DA] pt-3 space-y-1.5 text-sm">
              <div className="flex justify-between text-[#5B564E]">
                <span>Subtotal</span>
                <span>{money(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#3E7A4E]">
                <span>Discount ({DISCOUNT_PERCENT}% off)</span>
                <span>-{money(discountAmount)}</span>
              </div>
              <div className="flex justify-between text-[#5B564E]">
                <span>Tax (5%)</span>
                <span>{money(tax)}</span>
              </div>
              <div className="flex justify-between text-[#5B564E]">
                <span>Shipping</span>
                <span>{shippingCharge === 0 ? "Free" : money(shippingCharge)}</span>
              </div>
              <div className="flex justify-between font-semibold text-[#2A2420] pt-2 border-t border-[#EFE8DA] mt-2">
                <span>Total</span>
                <span>{money(totalWithTax)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payment;