import React from "react";
import HeroSlider from "../components/Home/HeroSlider";
import CategoryGrid from "../components/Home/CategoryGrid";
import ProductSlider from "../components/Home/ProductSlider";
import FeatureSection from "../components/Home/FeatureSection";
import NewsletterSection from "../components/Home/NewsletterSection";
import { useSelector } from "react-redux";
import { useEffect } from "react";
const Index = () => {
  const { topRatedProducts, newProducts } = useSelector(
    (state) => state.product
  );
  useEffect(() => {
  if (window.location.hash === "#best-sellers") {
    const element = document.getElementById("best-sellers");

    if (element) {
      setTimeout(() => {
        element.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    }
  }
}, []);
  return (
    <div className="min-h-screen">
      <HeroSlider />
      <div className="container mx-auto px-4 pt-20">
        <CategoryGrid />
        {newProducts.length > 0 && (
          <ProductSlider title="New Arrivals" products={newProducts} />
        )}
        {topRatedProducts.length > 0 && (
          <ProductSlider
            id="best-sellers"
            title="Top Rated Products"
            products={topRatedProducts}
          />
        )}
        <FeatureSection />
       
      </div>
      <NewsletterSection/>
    </div>
  );
};

export default Index;
