import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Award, Heart, Sparkles, Users } from "lucide-react";
import  PageHero  from "../components/common/PageHero";
// import  {PageHero}  from "../components/Layout/PageHero";
import { SectionHeading } from "../components/Layout/SectionHeading";

import banner from "../assets/banner-wedding.jpg";
import craft from "../assets/cat-banarasi.jpg";

const pillars = [
  {
    icon: Heart,
    title: "Made with intent",
    body: "Every saree begins with a story, a woman, an occasion. Nothing is mass-produced.",
  },
  {
    icon: Users,
    title: "For the weavers",
    body: "Fair wages, generational tools, and safe ateliers across Varanasi, Kanchipuram, and Chanderi.",
  },
  {
    icon: Award,
    title: "Heritage first",
    body: "We revive endangered techniques — pure zari, hand-drawn jala, meenakari and more.",
  },
  {
    icon: Sparkles,
    title: "Quiet luxury",
    body: "Restraint over ornament. The weave is the hero — always.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
       className="font-display text-4xl md:text-6xl leading-[1.05] text-foreground"
        eyebrow="Est. in the heart of India"
        
        title="A house built on threads and promises"
        subtitle="Vastramaya was founded to keep India's most exquisite weaving traditions alive — one saree, one artisan, one heirloom at a time."
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Our Story" },
        ]}
      />

      {/* Story */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid lg:grid-cols-2 gap-16 items-center">

          <div>
            <img
              src={banner}
              alt="Master Weaver"
              className="w-full h-[600px] object-cover rounded-3xl shadow-xl hover:scale-[1.02] transition duration-500"
            />
          </div>

          <div>

            <p className="uppercase tracking-[6px] text-[#D4AF37] text-sm font-medium">
              OUR PHILOSOPHY
            </p>

            <h2
              className="text-5xl mt-4 text-[#2A2420]"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              Where Tradition Meets
              <br />
              Timeless Luxury
            </h2>

            <div className="w-24 h-[3px] bg-[#D4AF37] mt-6 mb-8"></div>

            <p className="text-[#5B564E] leading-8 text-lg">
              We travel across India's historic weaving clusters to work directly with
              artisans preserving centuries-old craftsmanship. Every saree carries
              generations of heritage.
            </p>

            <p className="text-[#5B564E] leading-8 mt-6 text-lg">
              Every weave is handcrafted with patience, precision and passion—making
              each creation a timeless heirloom rather than a seasonal trend.
            </p>

            <button className="mt-10 bg-[#8B1E3F] hover:bg-[#6E1731] text-white px-8 py-4 rounded-full transition">
              Discover Collection
            </button>

          </div>

        </div>
      </section>

      <section className="bg-[#FFF9F5] py-24">

        <div className="max-w-7xl mx-auto px-6">

          <div className="text-center mb-16">

            <p className="uppercase tracking-[5px] text-[#D4AF37] text-sm">
              OUR VALUES
            </p>

            <h2
              className="text-5xl mt-4 text-[#2A2420]"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              Four Threads, One Weave
            </h2>

          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">

            {pillars.map((pillar) => (

              <div
                key={pillar.title}
                className="bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl hover:-translate-y-2 transition duration-500"
              >

                <div className="w-14 h-14 rounded-full bg-[#8B1E3F]/10 flex items-center justify-center mb-6">

                  <pillar.icon size={24} className="text-[#8B1E3F]" />

                </div>

                <h3
                  className="text-2xl text-[#2A2420]"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                >
                  {pillar.title}
                </h3>

                <p className="mt-4 text-[#5B564E] leading-7">
                  {pillar.body}
                </p>

              </div>

            ))}

          </div>

        </div>

      </section>


      {/* Stats */}
      <section className="max-w-7xl mx-auto px-6 py-24">

        <div className="grid md:grid-cols-3 gap-10">

          {[
            { number: "24+", title: "Weaving Clusters" },
            { number: "1200+", title: "Artisan Partners" },
            { number: "12+", title: "Years of Excellence" },
          ].map((item) => (

            <div
              key={item.title}
              className="bg-white rounded-3xl shadow-lg py-14 text-center hover:shadow-xl transition"
            >

              <h2
                className="text-6xl text-[#D4AF37]"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                {item.number}
              </h2>

              <p className="uppercase tracking-[4px] text-[#5B564E] mt-4">
                {item.title}
              </p>

            </div>

          ))}

        </div>

      </section>
      {/* CTA */}
      <section className="relative py-32 overflow-hidden">

        <img
          src={craft}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div className="absolute inset-0 bg-black/60"></div>

        <div className="relative z-10 max-w-4xl mx-auto text-center px-6">

          <p className="uppercase tracking-[5px] text-[#D4AF37] text-sm">
            EXPERIENCE THE CRAFT
          </p>

          <h2
            className="text-5xl md:text-6xl text-white mt-6"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            Wear a Story,
            <br />
            Not Just a Trend.
          </h2>

          <p className="text-gray-300 mt-8 text-lg leading-8">
            Every Vastramaya saree celebrates India's timeless artistry, handcrafted
            to become a cherished heirloom for generations.
          </p>

          <div className="flex flex-wrap justify-center gap-5 mt-12">

            <Link
              to="/products"
              className="bg-[#D4AF37] text-[#2A2420] px-8 py-4 rounded-full font-semibold hover:scale-105 transition"
            >
              Shop Collection
            </Link>

            <Link
              to="/contact"
              className="border border-white text-white px-8 py-4 rounded-full hover:bg-white hover:text-[#2A2420] transition"
            >
              Contact Stylist
            </Link>

          </div>

        </div>

      </section>
    </>
  );
}