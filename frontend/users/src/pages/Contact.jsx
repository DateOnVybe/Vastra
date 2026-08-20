import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Instagram,
  MessageCircle,
} from "lucide-react";
import { useState } from "react";
import PageHero from "../components/common/PageHero";

const ADMIN_EMAIL = "vermaansh30122005@gmail.com";

export default function ContactPage() {
  const navigate = useNavigate();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();

    setSubmitting(true);
    setError("");

    const formData = new FormData(e.target);

    try {
      const res = await fetch(
        `https://formsubmit.co/ajax/${ADMIN_EMAIL}`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
          },
          body: formData,
        }
      );

      if (!res.ok) {
        throw new Error("Request failed");
      }

      navigate("/contact?sent=true");
    } catch (err) {
      setError(
        "Something went wrong. Please try again or WhatsApp us."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* ================= PAGE HERO ================= */}
      <PageHero
        eyebrow="Say Namaste"
        title="We would love to hear from you"
        subtitle="Whether it's a bespoke commission or a question about a weave, our atelier team responds within one working day."
        crumbs={[
          {
            label: "Home",
            href: "/",
          },
          {
            label: "Contact",
          },
        ]}
      />

      {/* ================= CONTACT SECTION ================= */}
      <section
        className="
          container-luxe
          py-16
          md:py-24
          grid
          lg:grid-cols-[1.2fr_1fr]
          gap-10
          lg:gap-16
        "
        style={{
          color: "#171717",
        }}
      >
        {/* =====================================================
            CONTACT FORM
        ====================================================== */}

        <motion.form
          initial={{
            opacity: 0,
            y: 20,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.6,
          }}
          onSubmit={onSubmit}
          className="
            luxe-card
            p-6
            md:p-10
            space-y-5
            !text-[#171717]
          "
          style={{
            color: "#171717",
          }}
        >
          {/* Header */}
          <div>
            <p
              className="
                text-[11px]
                uppercase
                tracking-[0.3em]
                !text-[#9b6b32]
              "
            >
              Write to us
            </p>

            <h2
              className="
                font-display
                text-2xl
                md:text-3xl
                mt-2
                !text-[#171717]
              "
            >
              Send a message
            </h2>
          </div>

          {/* FormSubmit configuration */}
          <input
            type="hidden"
            name="_subject"
            value="New enquiry from Vastramaya website"
          />

          <input
            type="hidden"
            name="_template"
            value="table"
          />

          <input
            type="hidden"
            name="_captcha"
            value="false"
          />

          {/* Honeypot spam protection */}
          <input
            type="text"
            name="_honey"
            style={{
              display: "none",
            }}
            tabIndex="-1"
            autoComplete="off"
          />

          {/* ================= NAME + EMAIL ================= */}

          <div className="grid md:grid-cols-2 gap-4">
            <Field
              label="Full name"
              name="name"
              required
            />

            <Field
              label="Email address"
              name="email"
              type="email"
              required
            />
          </div>

          {/* ================= PHONE + SUBJECT ================= */}

          <div className="grid md:grid-cols-2 gap-4">
            <Field
              label="Phone (optional)"
              name="phone"
            />

            <Field
              label="Subject"
              name="subject"
              required
            />
          </div>

          {/* ================= MESSAGE ================= */}

          <div>
            <label
              className="
                block
                text-xs
                uppercase
                tracking-widest
                mb-2
                !text-[#171717]
              "
            >
              Message
            </label>

            <textarea
              required
              rows={6}
              name="message"
              placeholder="Tell us how we may help you…"
              className="
                w-full
                bg-[#fffdf9]
                !text-[#171717]
                placeholder:!text-[#888888]
                border
                border-[#d8d0c5]
                px-4
                py-3
                text-sm
                resize-none
                focus:border-[#9b6b32]
                focus:outline-none
                transition-colors
              "
            />
          </div>

          {/* ================= ERROR ================= */}

          {error && (
            <p className="text-sm !text-red-600">
              {error}
            </p>
          )}

          {/* ================= SUBMIT ================= */}

          <button
            type="submit"
            disabled={submitting}
            className="
              bg-[#9b6b32]
              !text-white
              px-8
              py-3.5
              text-xs
              font-semibold
              uppercase
              tracking-wider
              hover:bg-[#815624]
              transition-colors
              disabled:opacity-60
              disabled:cursor-not-allowed
            "
          >
            {submitting ? "Sending..." : "Send message"}
          </button>
        </motion.form>

        {/* =====================================================
            RIGHT SIDE
        ====================================================== */}

        <motion.div
          initial={{
            opacity: 0,
            y: 20,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.6,
            delay: 0.15,
          }}
          className="
            space-y-6
            !text-[#171717]
          "
          style={{
            color: "#171717",
          }}
        >
          {/* ================= CONTACT DETAILS ================= */}

          <div
            className="
              luxe-card
              p-6
              !text-[#171717]
            "
            style={{
              color: "#171717",
            }}
          >
            <p
              className="
                text-[11px]
                uppercase
                tracking-[0.3em]
                mb-4
                !text-[#9b6b32]
              "
            >
              Vastramaya
            </p>

            <ContactRow
              icon={MapPin}
              title="Visit us"
              body="Vikas Vihar Colony, 5, Sector 3, Vikas Nagar, Lucknow, Uttar Pradesh, India"
            />

            <ContactRow
              icon={Phone}
              title="Call"
              body="+91 92771 37837"
              href="tel:+919277137837"
            />

            <ContactRow
              icon={Mail}
              title="Email"
              body={ADMIN_EMAIL}
              href={`mailto:${ADMIN_EMAIL}`}
            />

            <ContactRow
              icon={Clock}
              title="Hours"
              body="Mon – Sat · 10:30 am – 8:00 pm IST"
            />
          </div>

          {/* ================= SOCIAL LINKS ================= */}

          <div
            className="
              luxe-card
              p-6
              !text-[#171717]
            "
            style={{
              color: "#171717",
            }}
          >
            <p
              className="
                text-[11px]
                uppercase
                tracking-[0.3em]
                mb-4
                !text-[#9b6b32]
              "
            >
              Elsewhere
            </p>

            <div className="grid grid-cols-2 gap-3">
              {/* WhatsApp */}
              <a
                href="https://wa.me/919277137837"
                target="_blank"
                rel="noopener noreferrer"
                className="
                  flex
                  items-center
                  gap-2.5
                  border
                  border-[#d8d0c5]
                  p-3
                  !text-[#171717]
                  hover:border-[#9b6b32]
                  hover:!text-[#9b6b32]
                  transition-colors
                  text-sm
                "
              >
                <MessageCircle
                  size={16}
                  className="!text-[#9b6b32]"
                />

                WhatsApp
              </a>

              {/* Instagram */}
              <a
                href="#"
                className="
                  flex
                  items-center
                  gap-2.5
                  border
                  border-[#d8d0c5]
                  p-3
                  !text-[#171717]
                  hover:border-[#9b6b32]
                  hover:!text-[#9b6b32]
                  transition-colors
                  text-sm
                "
              >
                <Instagram
                  size={16}
                  className="!text-[#9b6b32]"
                />

                Instagram
              </a>
            </div>
          </div>

          {/* ================= QUICK HELP ================= */}

          <div
            className="
              luxe-card
              p-6
              !text-[#171717]
            "
            style={{
              color: "#171717",
            }}
          >
            <p
              className="
                text-sm
                !text-[#555555]
              "
            >
              For quicker help, browse our{" "}
              <Link
                to="/faq"
                className="
                  !text-[#9b6b32]
                  underline
                  hover:opacity-70
                "
              >
                FAQs
              </Link>
              ,{" "}
              <Link
                to="/shipping"
                className="
                  !text-[#9b6b32]
                  underline
                  hover:opacity-70
                "
              >
                Shipping
              </Link>{" "}
              or{" "}
              <Link
                to="/returns"
                className="
                  !text-[#9b6b32]
                  underline
                  hover:opacity-70
                "
              >
                Returns
              </Link>{" "}
              policies.
            </p>
          </div>
        </motion.div>
      </section>
    </>
  );
}


/* ============================================================
   FIELD COMPONENT
============================================================ */

function Field({
  label,
  name,
  type = "text",
  required = false,
}) {
  return (
    <div>
      <label
        className="
          block
          text-xs
          uppercase
          tracking-widest
          mb-2
          !text-[#171717]
        "
      >
        {label}

        {required && " *"}
      </label>

      <input
        required={required}
        type={type}
        name={name}
        className="
          w-full
          bg-[#fffdf9]
          !text-[#171717]
          placeholder:!text-[#888888]
          border
          border-[#d8d0c5]
          px-4
          py-3
          text-sm
          focus:border-[#9b6b32]
          focus:outline-none
          transition-colors
        "
      />
    </div>
  );
}


/* ============================================================
   CONTACT ROW COMPONENT
============================================================ */

function ContactRow({
  icon: Icon,
  title,
  body,
  href,
}) {
  const content = (
    <div
      className="
        flex
        items-start
        gap-3
        py-3
        border-b
        border-[#e3ddd4]
        last:border-0
      "
    >
      {/* Icon */}
      <div
        className="
          grid
          h-9
          w-9
          shrink-0
          place-items-center
          rounded-full
          bg-[#9b6b32]/10
          !text-[#9b6b32]
        "
      >
        <Icon size={15} />
      </div>

      {/* Text */}
      <div className="min-w-0">
        <p
          className="
            text-[11px]
            uppercase
            tracking-widest
            !text-[#777777]
          "
        >
          {title}
        </p>

        <p
          className="
            text-sm
            mt-0.5
            break-words
            !text-[#171717]
          "
        >
          {body}
        </p>
      </div>
    </div>
  );

  return href ? (
    <a
      href={href}
      className="
        block
        hover:opacity-75
        transition-opacity
      "
    >
      {content}
    </a>
  ) : (
    content
  );
}