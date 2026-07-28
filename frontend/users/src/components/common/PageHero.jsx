import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

const PageHero = ({
  eyebrow = "Vastramaya",
  title,
  subtitle,
  crumbs,
  children,
}) => {
  return (
    <section className="relative overflow-hidden bg-[#FFF9F5] border-b border-[#E8DDD1]">
      {/* Background Blur */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-44 -left-32 w-[700px] h-[350px] rounded-full bg-[#7B1E3A]/10 blur-3xl"></div>
        <div className="absolute -bottom-44 -right-32 w-[700px] h-[350px] rounded-full bg-[#D4AF37]/10 blur-3xl"></div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12 md:py-20 text-center">

        {/* Breadcrumb */}
        {crumbs && (
          <nav className="mb-5 flex justify-center">
            <ol className="flex items-center gap-2 text-sm text-gray-500">
              {crumbs.map((item, index) => (
                <li key={index} className="flex items-center gap-2">

                  {item.href ? (
                    <Link
                      to={item.href}
                      className="hover:text-[#7B1E3A] transition"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span className="text-[#2A2420] font-medium">
                      {item.label}
                    </span>
                  )}

                  {index < crumbs.length - 1 && (
                    <ChevronRight size={14} />
                  )}

                </li>
              ))}
            </ol>
          </nav>
        )}

        {/* Eyebrow */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="uppercase tracking-[0.35em] text-xs font-semibold text-[#7B1E3A]"
        >
          {eyebrow}
        </motion.p>

        {/* Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mt-3 text-4xl md:text-6xl font-bold text-[#2A2420]"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          {title}
        </motion.h1>

        {/* Divider */}
        <div className="w-28 h-[3px] bg-[#D4AF37] mx-auto rounded-full mt-6"></div>

        {/* Subtitle */}
        {subtitle && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 }}
            className="mt-6 max-w-3xl mx-auto text-[#5B564E] leading-8 text-lg"
          >
            {subtitle}
          </motion.p>
        )}

        {children && (
          <div className="mt-10">
            {children}
          </div>
        )}
      </div>
    </section>
  );
};

export default PageHero;