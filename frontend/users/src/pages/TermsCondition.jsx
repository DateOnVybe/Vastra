import {
  FileText,
  ShoppingBag,
  CreditCard,
  ShieldCheck,
  Copyright,
  AlertCircle,
} from "lucide-react";

import { PolicyLayout } from "../components/common/PolicyLayout";

const TermsConditions = () => {
  return (
    <PolicyLayout
      title="Terms & Conditions"
      subtitle="Please read these terms carefully before using our website or placing an order."
      lastUpdated="22 July 2026"
    >
      <div className="space-y-10">

        {/* Acceptance */}
        <section>
          <div className="flex items-center gap-3 mb-4">
            <FileText className="w-6 h-6 text-[#7b1e3a]" />
            <h2 className="text-2xl font-semibold text-black">
              Acceptance of Terms
            </h2>
          </div>

          <p className="text-gray-700 leading-8">
            By accessing or using the Vastramaya website, you agree to be bound
            by these Terms & Conditions, our Privacy Policy, Shipping Policy,
            and Refund Policy. If you do not agree with these terms, please do
            not use our website.
          </p>
        </section>

        {/* Products */}
        <section>
          <div className="flex items-center gap-3 mb-4">
            <ShoppingBag className="w-6 h-6 text-[#7b1e3a]" />
            <h2 className="text-2xl font-semibold text-black">
              Products & Availability
            </h2>
          </div>

          <ul className="list-disc ml-6 space-y-3 text-gray-700 leading-8">
            <li>All products are subject to availability.</li>
            <li>
              We reserve the right to discontinue or modify any product without
              prior notice.
            </li>
            <li>
              Product images are provided for illustration purposes. Minor
              variations in colour may occur due to lighting, photography, or
              differences in screen settings.
            </li>
            <li>
              Handmade and woven products may naturally contain slight
              variations in texture or finish.
            </li>
          </ul>
        </section>

        {/* Pricing */}
        <section>
          <div className="flex items-center gap-3 mb-4">
            <CreditCard className="w-6 h-6 text-[#7b1e3a]" />
            <h2 className="text-2xl font-semibold text-black">
              Pricing & Payments
            </h2>
          </div>

          <ul className="list-disc ml-6 space-y-3 text-gray-700 leading-8">
            <li>All prices are displayed in Indian Rupees (INR).</li>
            <li>
              Prices may change without prior notice.
            </li>
            <li>
              Orders will only be processed after successful payment
              authorization.
            </li>
            <li>
              We reserve the right to cancel orders in cases of pricing errors,
              payment failures, suspected fraud, or product unavailability.
            </li>
          </ul>
        </section>

        {/* User Responsibilities */}
        <section>
          <div className="flex items-center gap-3 mb-4">
            <ShieldCheck className="w-6 h-6 text-[#7b1e3a]" />
            <h2 className="text-2xl font-semibold text-black">
              User Responsibilities
            </h2>
          </div>

          <p className="text-gray-700 leading-8">
            Users agree to provide accurate information while placing orders,
            creating accounts, or communicating with us. Any misuse of the
            website, fraudulent activity, or violation of applicable laws may
            result in suspension or termination of access.
          </p>
        </section>

        {/* Intellectual Property */}
        <section>
          <div className="flex items-center gap-3 mb-4">
            <Copyright className="w-6 h-6 text-[#7b1e3a]" />
            <h2 className="text-2xl font-semibold text-black">
              Intellectual Property
            </h2>
          </div>

          <p className="text-gray-700 leading-8">
            All website content, including logos, designs, graphics,
            photographs, product descriptions, text, and other materials, is
            the property of Vastramaya or its licensors and is protected under
            applicable intellectual property laws. No content may be copied,
            reproduced, distributed, or used without prior written permission.
          </p>
        </section>

        {/* Limitation */}
        <section>
          <div className="flex items-center gap-3 mb-4">
            <AlertCircle className="w-6 h-6 text-[#7b1e3a]" />
            <h2 className="text-2xl font-semibold text-black">
              Limitation of Liability
            </h2>
          </div>

          <p className="text-gray-700 leading-8">
            Vastramaya shall not be liable for any indirect, incidental,
            consequential, or special damages arising from the use of our
            website or products, except where liability cannot be excluded under
            applicable law.
          </p>
        </section>

        {/* Orders */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-black">
            Order Acceptance
          </h2>

          <p className="text-gray-700 leading-8">
            Receipt of an order confirmation does not constitute acceptance of
            your order. We reserve the right to accept, reject, or cancel any
            order at our sole discretion, including in cases of stock
            unavailability, incorrect pricing, suspected fraudulent activity, or
            legal restrictions.
          </p>
        </section>

        {/* Privacy */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-black">
            Privacy
          </h2>

          <p className="text-gray-700 leading-8">
            Your use of our website is also governed by our Privacy Policy,
            which explains how we collect, use, and protect your personal
            information.
          </p>
        </section>

        {/* Governing Law */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-black">
            Governing Law
          </h2>

          <p className="text-gray-700 leading-8">
            These Terms & Conditions shall be governed by and interpreted in
            accordance with the laws of India. Any disputes arising from the use
            of this website shall be subject to the jurisdiction of the
            competent courts where Vastramaya conducts its principal business.
          </p>
        </section>

        {/* Changes */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-black">
            Changes to These Terms
          </h2>

          <p className="text-gray-700 leading-8">
            We reserve the right to update or modify these Terms & Conditions at
            any time. Updated versions will be published on this page with a
            revised "Last Updated" date.
          </p>
        </section>

        {/* Contact */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-black">
            Contact Us
          </h2>

          <p className="text-gray-700 leading-8">
            If you have any questions regarding these Terms & Conditions, please
            contact us at {" "}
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

export default TermsConditions;