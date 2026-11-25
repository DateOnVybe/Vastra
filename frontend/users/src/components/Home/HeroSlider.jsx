import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, Truck, ShieldCheck } from "lucide-react";
import { SLIDES } from "../../data/heroSlides";

const TRUST_ITEMS = [
  { icon: Sparkles, label: "100% Pure Silk" },
  { icon: ShieldCheck, label: "Handloom Certified" },
  { icon: Truck, label: "Pan-India Delivery" },
];

const HeroSlider = () => {
  const [i, setI] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setI((n) => (n + 1) % SLIDES.length), 6000);
    return () => clearInterval(timer);
  }, []);

  const slide = SLIDES[i];

  return (
    <section className="relative overflow-hidden bg-[#FBF8F3]">
      {/* Ambient background texture — fills the flat cream space with subtle motifs */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, #D4AF37 1px, transparent 0)",
          backgroundSize: "28px 28px",
        }}
      />
      <div
        className="pointer-events-none absolute -top-32 -left-32 h-[420px] w-[420px] rounded-full blur-[110px]"
        style={{ background: "radial-gradient(circle, rgba(139,30,63,0.10), transparent 70%)" }}
      />

      <div className="relative max-w-7xl mx-auto grid md:grid-cols-2 gap-10 md:gap-14 items-center px-4 md:px-6 pt-10 pb-16 md:py-20 min-h-[80vh]">
        {/* Text column */}
        <div className="relative z-10 order-2 md:order-1 max-w-xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.6 }}
            >
              <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#D4AF37] mb-5">
                {slide.eyebrow}
              </p>
              <h1
                className="text-4xl sm:text-5xl md:text-6xl leading-[1.05] text-[#2A2420]"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                {slide.title}
              </h1>
              <p className="mt-6 text-lg text-[#8C8577] max-w-md">{slide.subtitle}</p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                   to="/products"
                  className="inline-flex items-center gap-2 bg-[#8B1E3F] text-white px-7 py-4
                    text-sm font-semibold uppercase tracking-wider hover:bg-[#6E1731] transition-all group"
                >
                    Shop All
                  <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                </Link>
                {/* <Link
                  to="/products"
                  className="inline-flex items-center gap-2 border border-[#2A2420]/25 text-[#2A2420] px-7 py-4
                    text-sm font-semibold uppercase tracking-wider hover:border-[#2A2420] transition-colors"
                >
                  Shop All
                </Link> */}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Progress dashes */}
          <div className="flex gap-2 mt-10">
            {SLIDES.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setI(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-[2px] transition-all duration-500 ${
                  idx === i ? "w-12 bg-[#8B1E3F]" : "w-6 bg-[#E7DFD1]"
                }`}
              />
            ))}
          </div>

          {/* Trust strip — fills the space under the CTA with brand credibility */}
          <div className="mt-10 pt-8 border-t border-[#E7DFD1] flex flex-wrap gap-x-8 gap-y-4">
            {TRUST_ITEMS.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-[#8B1E3F]/[0.06] text-[#8B1E3F]">
                  <Icon size={16} strokeWidth={1.75} />
                </span>
                <span className="text-xs font-medium uppercase tracking-wider text-[#6B6459]">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Image column */}
        <div className="relative order-1 md:order-2">
          {/* Offset gold hairline frame — sits behind the photo, absorbs the side whitespace */}
          <div className="absolute -inset-4 md:-inset-5 border border-[#D4AF37]/40 rounded-lg" />
          {/* Soft emerald-gold glow behind the frame */}
          <div
            className="absolute -inset-10 -z-10 blur-[70px] opacity-70"
            style={{
              background:
                "radial-gradient(circle at 30% 20%, rgba(31,77,58,0.18), transparent 60%), radial-gradient(circle at 80% 80%, rgba(212,175,55,0.16), transparent 55%)",
            }}
          />

          <div className="relative aspect-[4/5] md:aspect-[3/4] overflow-hidden rounded-lg bg-[#EFE8DA] shadow-[0_20px_50px_-15px_rgba(42,36,32,0.25)]">
            <AnimatePresence mode="wait">
              <motion.img
                key={slide.id}
                src={slide.image}
                alt={slide.imageAlt}
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.1, ease: [0.4, 0, 0.2, 1] }}
                className="absolute inset-0 h-full w-full object-contain"
              />
            </AnimatePresence>

            {/* Rotating festive seal — small bit of ambient motion on the frame */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
              className="absolute top-4 right-4 hidden md:grid h-16 w-16 place-items-center rounded-full
                bg-[#FBF8F3]/90 border border-[#D4AF37]/50 backdrop-blur-sm"
            >
              <svg viewBox="0 0 100 100" className="h-full w-full">
                <path
                  id="sealCircle"
                  d="M 50,50 m -34,0 a 34,34 0 1,1 68,0 a 34,34 0 1,1 -68,0"
                  fill="none"
                />
                <text fontSize="9.5" fill="#8A6D1F" letterSpacing="2">
                  <textPath href="#sealCircle" startOffset="0%">
                    FESTIVE EDIT • FESTIVE EDIT •
                  </textPath>
                </text>
              </svg>
            </motion.div>
          </div>

          <div className="absolute -bottom-2 -left-5 hidden md:flex items-center gap-2
            bg-white border border-[#EFE8DA] px-7 py-5 rounded-md shadow-md">
            <div
              className="grid h-10 w-10 place-items-center rounded-full bg-[#D4AF37]/15 text-[#8A6D1F] text-lg"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              V
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-[#8C8577]">Since 2026</p>
              <p className="text-sm font-semibold text-[#2A2420]">Weaves of Elegance</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSlider;
