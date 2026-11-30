import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { Search, Star, Filter, X } from "lucide-react";
import ProductCard from "../components/Products/ProductCard";
import Pagination from "../components/Products/Pagination";
import { fetchAllProducts } from "../store/slices/productSlice";



const CATEGORIES = [
  // "Cotton",
  // "Silk Saree",
  // "Maheshwari Silk",
  // "Kashmiri Silk",
  // "Kalamkari",
  // "Rico",
  // "Fancy",
  // "Daily-Wear",
  // "Banarasi",
  // "Mul Cotton",
  // "Krafty Silk",
  // "Modal Silk",
  // "Semi Silk",
  // "Chiffon",
  // "Georgette",
  // "Linen",
  // "Bridal",
  // "Designer",
  // "Printed",
  // "Party Wear",
  // "Handloom",
 
 "Silk Sarees",
  "Cotton Sarees",
  "Modal Silk Sarees",
  "Kanjivaram Sarees",
  "Gadwal Sarees",
  "Georgette Sarees",
  "Linen Sarees",
  "Organza Sarees",
  "Designer Sarees",
  "Fancy Sarees",
  "Batik Sarees",
  "Bridal Sarees",
  "Matka Sarees",
  "Marshmallow sarees",
  "Kalamkari Sarees",
  "Handloom Sarees",
  "Jamdani Sarees",
  "Embroidered Sarees",
  "Pochampally Sarees",
  "Ikat Sarees",
  "Bandhani Sarees",
  "Paithani Sarees",
  "Tissue Sarees",
  "Chinon Sarees",
  "Khadi Sarees",
  "Mysore Silk Sarees",
  "Patola Sarees",

  // // "Party Wear Sarees",
  // // "Casual Sarees",
  // // "Printed Sarees",
  // // "Handloom Sarees",
  // "Embroidered Sarees",
  // // "Lehenga Sarees",
  // // "Half & Half Sarees",
  // // "Bandhani Sarees",
  // "Paithani Sarees",
  // // "Net Sarees",
  // "Khadi Sarees",

];





const RATINGS = [4, 3, 2, 1];
const PRICE_SLIDER_MAX = 30000;

const Products = () => {

  const [showAllCategories, setShowAllCategories] = useState(false);

  const dispatch = useDispatch();
  const { products, totalProducts, listingRequestId } = useSelector((state) => state.product);

  const [searchParams, setSearchParams] = useSearchParams();

  // Everything the user selected now lives in the URL, so the Back button
  // returns them to the same page number and the same filters.
  const searchQuery = searchParams.get("search") || "";
  const selectedCategory = searchParams.get("category") || "";
  const visibleCategories = showAllCategories
    ? CATEGORIES
    : CATEGORIES.filter((category, index) => index < 5 || category === selectedCategory);
  const selectedRating = Number(searchParams.get("rating")) || 0;
  const availability = searchParams.get("availability") || "";
  const minPrice = Number(searchParams.get("min")) || 0;
  const maxPriceParam = searchParams.get("max");
  const maxPrice = maxPriceParam === null ? PRICE_SLIDER_MAX : Number(maxPriceParam);
  const priceFilter = minPrice > 0 || maxPriceParam !== null ? `${minPrice}-${maxPrice}` : "";
  const currentPage = Math.max(Number(searchParams.get("page")) || 1, 1);

  const updateParams = (changes, { resetPage = true, replace = true } = {}) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(changes).forEach(([key, value]) => {
          if (value === "" || value === null || value === undefined) next.delete(key);
          else next.set(key, String(value));
        });
        if (resetPage) next.delete("page");
        return next;
      },
      { replace }
    );
  };

  // Same names as before, so the JSX below needs no changes.
  const setSelectedCategory = (value) => updateParams({ category: value });
  const setSelectedRating = (value) => updateParams({ rating: value > 0 ? value : "" });
  const setAvailability = (value) => updateParams({ availability: value });
  const setMaxPrice = (max) =>
    updateParams({ max: max === PRICE_SLIDER_MAX ? "" : max });
  const setCurrentPage = (page) =>
    updateParams({ page: page > 1 ? page : "" }, { resetPage: false, replace: false });
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  useEffect(() => {
    dispatch(
      fetchAllProducts({
        category: selectedCategory,
        price: priceFilter,
        search: searchQuery,
        ratings: selectedRating,
        availability,
        page: currentPage,
      })
    );
  }, [dispatch, availability, currentPage, priceFilter, searchQuery, selectedRating, selectedCategory]);
  
   useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentPage]);

  const totalPages = Math.ceil((totalProducts || 0) / 10);

  const clearFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters =
    selectedCategory || selectedRating > 0 || availability || priceFilter;

  const FiltersPanel = () => (
    <div className="space-y-7">
      {/* Category */}
      <div>
        <h3 className="text-sm font-semibold text-[#2A2420] mb-3">
          Category
        </h3>

        <div className="space-y-2">
          {visibleCategories.map((cat) => (
            <label
              key={cat}
              className="flex items-center gap-2.5 cursor-pointer group"
            >
              <input
                type="radio"
                name="category"
                checked={selectedCategory === cat}
                onChange={() =>
                  setSelectedCategory(selectedCategory === cat ? "" : cat)
                }
                className="accent-[#8B1E3F]"
              />

              <span className="text-sm text-[#5B564E] group-hover:text-[#2A2420] transition">
                {cat}
              </span>
            </label>
          ))}
        </div>

        {CATEGORIES.length > 5 && (
          <button
            onClick={() => setShowAllCategories(!showAllCategories)}
            className="mt-4 text-sm font-medium text-[#8B1E3F] hover:text-[#6E1731] transition-colors"
          >
            {showAllCategories ? "▲ Show Less" : "▼ Show More"}
          </button>
        )}
      </div>

      

        {/* Price */}
        <div>
          <h3 className="text-sm font-semibold text-[#2A2420] mb-3">Price Range</h3>
          <div className="flex items-center gap-2 text-sm text-[#5B564E] mb-2">
            <span>
              {priceFilter ? `₹${minPrice.toLocaleString("en-IN")} – ₹${maxPrice.toLocaleString("en-IN")}` : "Any price"}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={PRICE_SLIDER_MAX}
            step={500}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-full accent-[#8B1E3F]"
          />
        </div>

        {/* Rating */}
        <div>
          <h3 className="text-sm font-semibold text-[#2A2420] mb-3">Minimum Rating</h3>
          <div className="space-y-2">
            {RATINGS.map((r) => (
              <label key={r} className="flex items-center gap-2.5 cursor-pointer group">
                <input
                  type="radio"
                  name="rating"
                  checked={selectedRating === r}
                  onChange={() => setSelectedRating(selectedRating === r ? 0 : r)}
                  className="accent-[#8B1E3F]"
                />
                <span className="flex items-center gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={13}
                      className={i < r ? "text-[#D4AF37] fill-[#D4AF37]" : "text-[#E7DFD1]"}
                    />
                  ))}
                  <span className="text-xs text-[#8C8577] ml-1">& up</span>
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Availability */}
        <div>
          <h3 className="text-sm font-semibold text-[#2A2420] mb-3">Availability</h3>
          <div className="space-y-2">
            {[
              { value: "in-stock", label: "In Stock" },
              { value: "limited", label: "Limited Stock" },
              { value: "out-of-stock", label: "Out of Stock" },
            ].map((opt) => (
              <label key={opt.value} className="flex items-center gap-2.5 cursor-pointer group">
                <input
                  type="radio"
                  name="availability"
                  checked={availability === opt.value}
                  onChange={() => setAvailability(availability === opt.value ? "" : opt.value)}
                  className="accent-[#8B1E3F]"
                />
                <span className="text-sm text-[#5B564E] group-hover:text-[#2A2420] transition">
                  {opt.label}
                </span>
              </label>
            ))}
          </div>
        </div>

        {
          hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-sm text-[#8B1E3F] font-medium hover:underline"
            >
              Clear all filters
            </button>
          )
        }
      </div >
      );

      return (
      <div className="min-h-screen bg-[#FBF8F3]">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-10">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
          
            <button
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden flex items-center gap-1.5 rounded-lg border border-[#E7DFD1]
              text-[#5B564E] text-sm font-medium px-4 py-2.5 hover:border-[#8B1E3F]/40 transition"
            >
              <Filter size={15} />
              Filters
            </button>
          </div>

          <div className="grid lg:grid-cols-[240px_1fr] gap-8">
            {/* Desktop filters */}
            <aside className="hidden lg:block">
              <FiltersPanel />
            </aside>

            {/* Grid */}
            <div>
              {listingRequestId ? (
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
                  {[...Array(8)].map((_, i) => (
                    <div key={i} className="aspect-[3/4] rounded-2xl bg-[#EFE8DA] animate-pulse" />
                  ))}
                </div>
              ) : !products || products.length === 0 ? (
                <div className="text-center py-24">
                  <Search size={28} className="text-[#D4AF37] mx-auto mb-3" />
                  <p className="text-base font-medium text-[#2A2420]">No sarees found</p>
                  <p className="text-sm text-[#8C8577] mt-1">
                    Try adjusting your filters or search terms.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}

              {totalPages > 1 && (
                <div className="mt-10">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile filter drawer */}
        {isMobileFilterOpen && (
          <>
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-40 lg:hidden"
              onClick={() => setIsMobileFilterOpen(false)}
            />
            <aside className="fixed top-0 left-0 h-full w-80 max-w-[85vw] bg-[#FBF8F3] z-50 flex flex-col lg:hidden shadow-xl">
              <div className="flex items-center justify-between px-5 py-5 border-b border-[#EFE8DA]">
                <h2 className="text-lg font-semibold text-[#2A2420]">Filters</h2>
                <button onClick={() => setIsMobileFilterOpen(false)} aria-label="Close filters">
                  <X size={20} className="text-[#5B564E]" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-6">
                <FiltersPanel />
              </div>
              <div className="px-5 py-4 border-t border-[#EFE8DA]">
                <button
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="w-full rounded-lg bg-[#8B1E3F] text-white text-sm font-medium py-3"
                >
                  Show Results
                </button>
              </div>
            </aside>
          </>
        )}
      </div>
      );
};

export default Products;

