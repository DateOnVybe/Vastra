import React from "react";
import PageHero from "../components/common/PageHero";
import { PolicyLayout, PolicySection } from "../components/common/PolicyLayout";

const PrivacyPolicy = () => {
    return (
        <>
            <PageHero
                eyebrow="Legal"
                title="Privacy Policy"
                subtitle="Your trust is the finest thread in our weave. Here is how we care for the information you share with us."
                crumbs={[
                    {
                        label: "Home",
                        href: "/",
                    },
                    {
                        label: "Privacy Policy",
                    },
                ]}
            />

            <div className="max-w-3xl mx-auto px-6 py-2 font-sans text-black leading-8">

                <PolicyLayout updated="21 July 2026">
                    <PolicySection className="mb-8 pb-7 border-b border-neutral-200">
                        <h2 className="font-serif text-2xl font-semibold text-[#6b1626] mb-3 tracking-wide">
                            1. Information we collect
                        </h2>
                        <p className="text-base tracking-wide">
                            We collect the information you provide when you create an account,
                            place an order, subscribe to our journal, or contact our atelier —
                            including your name, email, shipping address, phone number, and order
                            history. We also collect limited technical data (device, browser, IP)
                            to keep the site secure and running well.
                        </p>
                    </PolicySection>

                    <PolicySection className="mb-9 pb-7 border-b border-neutral-200">
                        <h2 className="font-serif text-2xl font-semibold text-[#6b1626] mb-3 tracking-wide">
                            2. How we use your information
                        </h2>
                        <p className="text-base tracking-wide">
                            Your details help us fulfil orders, personalise your Vastramaya
                            experience, notify you of dispatches, respond to enquiries, and—with
                            your permission—send you private previews and offers. We never sell
                            your data.
                        </p>
                    </PolicySection>

                    <PolicySection className="mb-9 pb-7 border-b border-neutral-200">
                        <h2 className="font-serif text-2xl font-semibold text-[#6b1626] mb-3 tracking-wide">
                            3. Cookies
                        </h2>
                        <p className="text-base tracking-wide">
                            We use essential cookies to keep the site working and optional cookies
                            to understand which weaves you love. You may accept or decline
                            non-essential cookies at any time via our cookie banner.
                        </p>
                    </PolicySection>

                    <PolicySection className="mb-9 pb-7 border-b border-neutral-200">
                        <h2 className="font-serif text-2xl font-semibold text-[#6b1626] mb-3 tracking-wide">
                            4. Sharing with partners
                        </h2>
                        <p className="text-base tracking-wide">
                            We share only what is necessary with trusted logistics, payment, and
                            analytics partners, all bound by confidentiality. We do not share your
                            data with advertisers.
                        </p>
                    </PolicySection>

                    <PolicySection className="mb-9 pb-7 border-b border-neutral-200">
                        <h2 className="font-serif text-2xl font-semibold text-[#6b1626] mb-3 tracking-wide">
                            5. Data retention
                        </h2>
                        <p className="text-base tracking-wide">
                            We retain your data only as long as needed for the purpose it was
                            collected, or as required by law. You may request deletion of your
                            account at any time.
                        </p>
                    </PolicySection>

                    <PolicySection className="mb-9 pb-7 border-b border-neutral-200">
                        <h2 className="font-serif text-2xl font-semibold text-[#6b1626] mb-3 tracking-wide">
                            6. Your rights
                        </h2>

                        <p className="text-base tracking-wide">
                            You may access, correct, download, or delete your personal data by
                            writing to{" "}
                            <a
                                href="mailto:info.vastramaya@gmail.com"
                                className="text-[#6b1626] font-medium underline underline-offset-2 hover:text-[#b8860b] transition-colors"
                            >
                                info.vastramaya@gmail.com.com
                            </a>
                            .
                        </p>

                    </PolicySection>

                    <PolicySection className="mb-9 pb-7 border-b border-neutral-200">
                        <h2 className="font-serif text-2xl font-semibold text-[#6b1626] mb-3 tracking-wide">
                            7. Security
                        </h2>
                        <p className="text-base tracking-wide">
                            We use TLS encryption, PCI-compliant payment gateways, and strict
                            internal access controls. No system is perfect—please tell us at once
                            if you notice anything amiss.
                        </p>
                    </PolicySection>

                    <PolicySection className="mb-0 pb-0 border-none">
                        <h2 className="font-serif text-2xl font-semibold text-[#6b1626] mb-3 tracking-wide">
                            8. Contact
                        </h2>
                        <p className="text-base tracking-wide">
                            Questions? Write to our Data Protection Officer at{" "}
                            <a
                                href="mailto:  info.vastramaya@gmail.com"
                                className="text-[#6b1626] font-medium underline underline-offset-2 hover:text-[#b8860b] transition-colors"
                            >
                                  info.vastramaya@gmail.com.com
                            </a>
                            .
                        </p>
                    </PolicySection>
                </PolicyLayout>

            </div >
        </>
    );
};

export default PrivacyPolicy;