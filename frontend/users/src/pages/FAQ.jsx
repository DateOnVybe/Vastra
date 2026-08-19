import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import PageHero from "../components/common/PageHero";

const CATS = ["Orders", "Shipping", "Returns", "Care", "Bespoke"];

const FAQS = [
  {
    cat: "Orders",
    q: "How do I place an order?",
    a: "Browse our collection, choose your piece and size, and proceed to checkout. We accept UPI, cards, netbanking, and select wallets.",
  },
  {
    cat: "Orders",
    q: "Can I modify or cancel an order?",
    a: "Orders may be modified or cancelled within 12 hours of placement, before they enter the dispatch queue.",
  },
  {
    cat: "Orders",
    q: "Do you offer gift wrapping?",
    a: "Yes — every Vastramaya piece ships in a signature gift box at no extra cost. Add a handwritten note at checkout.",
  },
  {
    cat: "Shipping",
    q: "How long will my order take?",
    a: "Ready-to-ship orders arrive in 3–6 working days across India and 5–9 working days internationally.",
  },
  {
    cat: "Shipping",
    q: "Do you ship internationally?",
    a: "Yes, to over 40 countries via DHL Express, fully tracked and insured.",
  },
  {
    cat: "Returns",
    q: "What is your return window?",
    a: "You have 7 days from delivery to raise a return, provided the piece is unused with original tags.",
  },
  {
    cat: "Returns",
    q: "Are bespoke pieces returnable?",
    a: "Bespoke and custom-blouse pieces are non-returnable unless received damaged.",
  },
  {
    cat: "Care",
    q: "How should I care for a Banarasi silk saree?",
    a: "Dry-clean only for the first few years. Store folded in muslin cloth, refold every 3 months, and keep away from direct sunlight.",
  },
  {
    cat: "Care",
    q: "Will the zari tarnish?",
    a: "Our pure zari is treated for longevity, but avoid contact with perfume and moisture, and store in a cool, dry place.",
  },
  {
    cat: "Bespoke",
    q: "Can I commission a custom saree?",
    a: "Yes — write to bespoke@vastramaya.com with your inspiration. Timelines range from 6 to 16 weeks depending on the weave.",
  },
];

export default function FAQPage() {
  const [cat, setCat] = useState("Orders");
  const [open, setOpen] = useState(0);

  const items = FAQS.filter((f) => f.cat === cat);

  return (
    <>
      {/* ================= PAGE HERO ================= */}

      <PageHero
        eyebrow="You asked, we answered"
        title="Frequently Asked Questions"
        subtitle="If you can't find what you're looking for, our atelier is always a message away."
        crumbs={[
          {
            label: "Home",
            href: "/",
          },
          {
            label: "FAQ",
          },
        ]}
      />

      {/* ================= FAQ SECTION ================= */}

      <section
        className="
          container-luxe
          py-14
          md:py-20
        "
        style={{
          color: "#171717",
        }}
      >
        {/* ================= CATEGORIES ================= */}

        <div className="mb-10 flex flex-wrap justify-center gap-2">
          {CATS.map((c) => {
            const active = cat === c;

            return (
              <button
                key={c}
                onClick={() => {
                  setCat(c);
                  setOpen(0);
                }}
                className={`
                  border
                  px-5
                  py-2.5
                  text-xs
                  font-semibold
                  uppercase
                  tracking-widest
                  transition-all
                  duration-200
                  ${
                    active
                      ? "!border-[#9b6b32] !bg-[#9b6b32] !text-white"
                      : "!border-[#d8d0c5] !bg-[#fffdf9] !text-[#555555] hover:!border-[#9b6b32] hover:!text-[#9b6b32]"
                  }
                `}
              >
                {c}
              </button>
            );
          })}
        </div>

        {/* ================= FAQ LIST ================= */}

        <div className="mx-auto max-w-3xl space-y-3">
          {items.map((f, i) => {
            const isOpen = open === i;

            return (
              <motion.div
                key={f.q}
                initial={{
                  opacity: 0,
                  y: 10,
                }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                }}
                viewport={{
                  once: true,
                }}
                transition={{
                  duration: 0.4,
                  delay: i * 0.04,
                }}
                className="
                  overflow-hidden
                  rounded-md
                  border
                  !border-[#d8d0c5]
                  !bg-[#fffdf9]
                "
              >
                {/* ================= QUESTION ================= */}

                <button
                  onClick={() =>
                    setOpen(isOpen ? null : i)
                  }
                  aria-expanded={isOpen}
                  className="
                    flex
                    w-full
                    items-center
                    justify-between
                    gap-4
                    px-5
                    py-5
                    text-left
                    md:px-6
                    hover:!bg-[#faf5ed]
                    transition-colors
                  "
                >
                  <span
                    className="
                      font-display
                      text-lg
                      !text-[#171717]
                    "
                  >
                    {f.q}
                  </span>

                  <ChevronDown
                    size={18}
                    className={`
                      shrink-0
                      !text-[#9b6b32]
                      transition-transform
                      duration-300
                      ${
                        isOpen
                          ? "rotate-180"
                          : ""
                      }
                    `}
                  />
                </button>

                {/* ================= ANSWER ================= */}

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{
                        height: 0,
                        opacity: 0,
                      }}
                      animate={{
                        height: "auto",
                        opacity: 1,
                      }}
                      exit={{
                        height: 0,
                        opacity: 0,
                      }}
                      transition={{
                        duration: 0.25,
                      }}
                      className="overflow-hidden"
                    >
                      <div
                        className="
                          border-t
                          !border-[#e5ded4]
                          px-5
                          pb-5
                          pt-4
                          md:px-6
                        "
                      >
                        <p
                          className="
                            text-sm
                            leading-relaxed
                            !text-[#555555]
                          "
                        >
                          {f.a}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </section>
    </>
  );
}