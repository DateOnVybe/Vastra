import { motion } from "framer-motion";
import { MapPin, Navigation } from "lucide-react";

export default function VisitStore() {
  const mapLink =
    "https://maps.google.com/?q=11/5+Sector+11+Vikas+Nagar+Lucknow+226022";

  return (
    <section className="relative overflow-hidden bg-[#7A1E3A] text-[#F5F1E8] w-full">
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 20%, #D4AF37, transparent 40%), radial-gradient(circle at 80% 80%, #D4AF37, transparent 40%)",
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 md:px-6 py-16 md:py-24 text-center">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-[11px] uppercase tracking-[0.3em] text-[#D4AF37] mb-4"
        >
          Visit Our Store
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          viewport={{ once: true }}
          className="text-3xl md:text-5xl leading-tight"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          Visit Our Store in Lucknow
        </motion.h2>

        <p className="mt-4 text-[#F5F1E8]/75 max-w-xl mx-auto">
          See &amp; feel our sarees in person. Experience premium fabrics,
          handcrafted collections, and personalized styling at our flagship
          store.
        </p>

        <div className="mt-8 flex items-center justify-center gap-2 text-[#F5F1E8]/90">
          <MapPin size={18} className="text-[#D4AF37]" />
          <span>
            11/5, Sector 11, Vikas Nagar, Lucknow, Uttar Pradesh 226022
          </span>
        </div>

        <a
          href={mapLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 mt-8 rounded-md bg-[#D4AF37]
          text-[#2A2420] px-7 py-3 text-sm font-semibold uppercase tracking-wider
          hover:bg-[#D4AF37]/90 transition"
        >
          <Navigation size={16} />
          Directions
        </a>
      </div>
    </section>
  );
}