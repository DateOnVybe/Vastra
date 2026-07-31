import {
  Truck,
  Package,
  Clock3,
  MapPinned,
  ShieldCheck,
} from "lucide-react";
import { PolicyLayout } from "../components/common/PolicyLayout";

const ShippingPolicy = () => {
  return (
    <PolicyLayout
      title="Shipping Policy"
      subtitle="Learn how we process, ship, and deliver your orders across India."
      lastUpdated="22 July 2026"
    >
      <div className="space-y-10">

        {/* Processing */}
        <section>
          <div className="flex items-center gap-3 mb-4">
            <Package className="w-6 h-6 text-[#7b1e3a]" />
            <h2 className="text-2xl font-semibold text-black">
              Order Processing
            </h2>
          </div>

          <p className="text-gray-700 leading-8">
            Every order placed with <strong>Vastramaya</strong> is carefully
            inspected, packed, and prepared before dispatch. Orders are
            generally processed within <strong>1–3 business days</strong>,
            excluding Sundays and public holidays.
          </p>
        </section>

        {/* Shipping */}
        <section>
          <div className="flex items-center gap-3 mb-4">
            <Truck className="w-6 h-6 text-[#7b1e3a]" />
            <h2 className="text-2xl font-semibold text-black">
              Shipping & Delivery
            </h2>
          </div>

          <p className="text-gray-700 leading-8">
            We currently deliver across most locations in India through trusted
            courier partners. Delivery timelines generally range between{" "}
            <strong>3–7 business days</strong> after dispatch depending on your
            location and courier availability.
          </p>
        </section>

        {/* Charges */}
        <section>
          <div className="flex items-center gap-3 mb-4">
            <MapPinned className="w-6 h-6 text-[#7b1e3a]" />
            <h2 className="text-2xl font-semibold text-black">
              Shipping Charges
            </h2>
          </div>

          <ul className="list-disc ml-6 space-y-3 text-gray-700 leading-8">
            <li>
              Shipping charges, if applicable, will be displayed during
              checkout before payment.
            </li>

            <li>
              Promotional offers such as free shipping may be available on
              selected orders or during special campaigns.
            </li>

            <li>
              Additional delivery charges may apply for certain remote or
              difficult-to-service locations.
            </li>
          </ul>
        </section>

        {/* Tracking */}
        <section>
          <div className="flex items-center gap-3 mb-4">
            <Clock3 className="w-6 h-6 text-[#7b1e3a]" />
            <h2 className="text-2xl font-semibold text-black">
              Order Tracking
            </h2>
          </div>

          <p className="text-gray-700 leading-8">
            Once your order has been dispatched, you will receive a shipping
            confirmation along with a tracking number via email or SMS (where
            applicable). You can use the tracking details to monitor your
            shipment until delivery.
          </p>
        </section>

        {/* Delays */}
        <section>
          <div className="flex items-center gap-3 mb-4">
            <ShieldCheck className="w-6 h-6 text-[#7b1e3a]" />
            <h2 className="text-2xl font-semibold text-black">
              Delivery Delays
            </h2>
          </div>

          <p className="text-gray-700 leading-8">
            While we strive to deliver every order within the estimated
            timeframe, delivery may occasionally be delayed due to weather
            conditions, natural disasters, festivals, public holidays,
            transportation disruptions, or circumstances beyond our control.
            We appreciate your patience in such situations.
          </p>
        </section>

        {/* Failed Delivery */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-black">
            Failed Delivery Attempts
          </h2>

          <p className="text-gray-700 leading-8">
            If delivery cannot be completed because of an incorrect address,
            unavailable recipient, or repeated failed delivery attempts, the
            shipment may be returned to us. In such cases, additional shipping
            charges may apply for re-dispatch.
          </p>
        </section>

        {/* Address */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-black">
            Shipping Address
          </h2>

          <p className="text-gray-700 leading-8">
            Customers are responsible for providing a complete and accurate
            shipping address while placing an order. Vastramaya is not
            responsible for delays or losses caused by incorrect or incomplete
            address information provided by the customer.
          </p>
        </section>

        {/* Contact */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-black">
            Need Assistance?
          </h2>

          <p className="text-gray-700 leading-8">
            For any shipping-related queries, please contact us at{" "}
            <a
              href="mailto:info.vastramaya@gmail.com"
              className="text-[#7b1e3a] underline hover:text-[#b8860b]"
            >
              info.vastramaya@gmail.com
            </a>
            .
          </p>
        </section>

      </div>
    </PolicyLayout>
  );
};

export default ShippingPolicy;