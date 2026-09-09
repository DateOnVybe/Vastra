import { motion } from "framer-motion";
import { MapPin, Navigation } from "lucide-react";

const STORES = [
  {
    city: "Lucknow",
    address: "11/5, Sector 11, Vikas Nagar, Lucknow, Uttar Pradesh 226022",
    mapLink: "https://maps.google.com/?q=11/5+Sector+11+Vikas+Nagar+Lucknow+226022",
  },
  {
    city: "Lucknow",
    address: "303,Yash Residency Ashok Vihar, Deeptiganj, Neelmatha Lucknow, Uttar Pradesh 226022",
    mapLink: "https://maps.app.goo.gl/NyzKRqaG28MLWmk98",
  },
];

export default function VisitStore() {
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
          transition={{ delay: 0.1 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-3xl md:text-5xl leading-tight"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          Visit Our Stores
        </motion.h2>

        <p className="mt-4 text-[#F5F1E8]/75 max-w-xl mx-auto">
          See &amp; feel our sarees in person. Experience premium fabrics,
          handcrafted collections, and personalized styling at our flagship
          stores.
        </p>

        <div
          className={`mt-12 grid gap-10 ${STORES.length > 1 ? "md:grid-cols-2" : "grid-cols-1"}`}
        >
          {STORES.map((store, i) => (
            <motion.div
              key={store.city}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 * i }}
              viewport={{ once: true }}
              className="flex flex-col items-center"
            >
              <p className="text-lg font-medium tracking-wide mb-2 text-[#D4AF37]">
                {store.city}
              </p>

              <div className="flex items-center justify-center gap-2 text-[#F5F1E8]/90">
                <MapPin size={18} className="text-[#D4AF37] shrink-0" />
                <span className="text-sm md:text-base">{store.address}</span>
              </div>

              <a
                href={store.mapLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-6 rounded-md bg-[#D4AF37] text-[#2A2420] px-7 py-3 text-sm font-semibold uppercase tracking-wider hover:bg-[#D4AF37]/90 transition"
              >
                <Navigation size={16} />
                Directions
              </a>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}