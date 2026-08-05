import { ShieldCheck, RotateCcw, PackageCheck, AlertTriangle } from "lucide-react";
import { PolicyLayout } from "../components/common/PolicyLayout";

const RefundPolicy = () => {
  return (
    <PolicyLayout
      title="Refund & Return Policy"
      subtitle="Please read our return, replacement, and refund terms before placing your order."
      lastUpdated="22 July 2026"
    >
      <div className="space-y-10">

        {/* Introduction */}
        <section>
          <div className="flex items-center gap-3 mb-4">
            <ShieldCheck className="w-6 h-6 text-[#7b1e3a]" />
            <h2 className="text-2xl font-semibold text-black">
              Our Commitment
            </h2>
          </div>

          <p className="text-gray-700 leading-8">
            At <strong>Vastramaya</strong>, every saree is carefully inspected
            before dispatch to ensure the highest quality. Since our products are
            traditional garments, we request customers to review product details,
            size, color, and fabric information before placing an order.
          </p>
        </section>

        {/* Return Eligibility */}
        <section>
          <div className="flex items-center gap-3 mb-4">
            <RotateCcw className="w-6 h-6 text-[#7b1e3a]" />
            <h2 className="text-2xl font-semibold text-black">
              Return Eligibility
            </h2>
          </div>

          <ul className="space-y-3 list-disc ml-6 text-gray-700 leading-8">
            <li>Returns must be requested within <strong>7 days</strong> of delivery only on damaged product. </li>
            <li>Unboxing Video should be shared for security purpose </li>

            <li>
              The product must be unused, unwashed, unworn, and in its original
              condition with all tags, packaging, and accessories intact.
            </li>

            <li>
              Items showing signs of use, washing, perfume, stains, alteration,
              or damage caused after delivery will not be accepted.
            </li>

            <li>
              Products purchased during clearance or special sale events may not
              be eligible for return unless they arrive damaged or incorrect.
            </li>
          </ul>
        </section>

        {/* Non Returnable */}
        <section>
          <div className="flex items-center gap-3 mb-4">
            <AlertTriangle className="w-6 h-6 text-[#7b1e3a]" />
            <h2 className="text-2xl font-semibold text-black">
              Non-Returnable Items
            </h2>
          </div>

          <ul className="space-y-3 list-disc ml-6 text-gray-700 leading-8">
            <li>Used or washed products.</li>
            <li>Customized or personalized orders.</li>
            <li>Gift cards or promotional items.</li>
            <li>Products without original tags or packaging.</li>
          </ul>
        </section>

        {/* Damaged Products */}
        <section>
          <div className="flex items-center gap-3 mb-4">
            <PackageCheck className="w-6 h-6 text-[#7b1e3a]" />
            <h2 className="text-2xl font-semibold text-black">
              Damaged or Incorrect Products
            </h2>
          </div>

          <p className="text-gray-700 leading-8">
            If you receive a damaged, defective, or incorrect item, please
            contact us within <strong>48 hours</strong> of delivery along with
            clear photographs and your order number. Once verified, we will
            arrange a replacement or process a refund as applicable.
          </p>
        </section>

        {/* Refunds */}
        <section>
         <h2 className="text-2xl font-semibold text-black">
            Refund Process
          </h2>

          <ul className="space-y-3 list-disc ml-6 text-gray-700 leading-8">
            <li>
              Approved refunds are processed after the returned item passes our
              quality inspection.
            </li>

            <li>
              Refunds are issued to the original payment method used during
              checkout.
            </li>

            <li>
              Refunds generally take <strong>5–10 business days</strong> to
              reflect depending on your bank or payment provider.
            </li>
          </ul>
        </section>

        {/* Cancellation */}
        <section>
          <h2 className="text-2xl font-semibold text-black">
            Order Cancellation
          </h2>

          <p className="text-gray-700 leading-8">
            Orders may be cancelled before they are dispatched from our
            warehouse. Once an order has been shipped, it cannot be cancelled and
            will be treated according to this Return & Refund Policy.
          </p>
        </section>

        {/* Contact */}
        <section>
          <h2 className="text-2xl font-semibold text-black">
            Need Assistance?
          </h2>

          <p className="text-gray-700 leading-8">
            If you have any questions regarding returns or refunds, please
            contact our customer support team at{" "}
            <a
              href="mailto:support@vastramaya.com"
              className="text-[#7b1e3a] underline hover:text-[#b8860b]"
            >
              support@vastramaya.com
            </a>
            .
          </p>
        </section>

      </div>
    </PolicyLayout>
  );
};

export default RefundPolicy;