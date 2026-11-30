import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, User, ShoppingCart, Sun, Moon, Search, Heart, ChevronDown, ShoppingBag } from "lucide-react";
import { useTheme } from "../../contexts/ThemeContext";
import { useDispatch, useSelector } from "react-redux";
import {
  toggleAuthPopup,
  toggleCart,
  toggleSearchBar,
  toggleSidebar,
} from "../../store/slices/popupSlice";

import { AnnouncementBar } from "./AnnouncementBar";
import logo from "../../assets/VastraLogo.png";

const NAV_LINKS = [
  { label: "Shop", to: "/products", hasDropdown: true },
  { label: "New Arrivals", to: "/products" },
  { label: "Bridal", to: "/products?category=Bridal%20Sarees" },
  { label: "Festival", to: "/products" },
  { label: "Heritage", to: "/products" },
];

const Navbar = () => {
  const { theme, toggleTheme } = useTheme();
  const dispatch = useDispatch();
  const { cart } = useSelector((state) => state.cart);
  const { authUser } = useSelector((state) => state.auth);
  const { wishlist } = useSelector((state) => state.wishlist) || {};

  const cartItemsCount = cart ? cart.reduce((total, item) => total + item.quantity, 0) : 0;
  const wishlistCount = wishlist?.length || 0;

  const menuItems = [
    ...(authUser ? [{ name: "My Orders", icon: ShoppingBag, path: "/orders" }] : []),
  ];

  return (
    <header className="sticky top-0 z-40">
      <AnnouncementBar />

      <nav className="bg-[#FBF8F3] border-b border-[#EFE8DA]">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6">
          {/* relative added so the absolutely-centered brand has a positioning context */}
          <div className="relative flex items-center justify-between h-14 sm:h-16 md:h-20">
            {/* Left: mobile menu + nav links */}
            <div className="flex items-center gap-3 sm:gap-4 md:gap-6 shrink-0 min-w-0">
              <button
                onClick={() => dispatch(toggleSidebar())}
                className="lg:hidden flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 -ml-1 rounded-full text-[#2A2420] hover:text-[#8B1E3F] hover:bg-[#8B1E3F]/6 transition shrink-0"
                aria-label="Open menu"
              >
                <Menu size={20} className="sm:hidden" />
                <Menu size={22} className="hidden sm:block" />
              </button>

              <div className="hidden lg:flex items-center gap-5 xl:gap-6">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.label}
                    to={link.to}
                    className="flex items-center gap-1 text-sm text-[#5B564E] hover:text-[#8B1E3F] transition whitespace-nowrap"
                  >
                    {link.label}
                    {link.hasDropdown && <ChevronDown size={14} />}
                  </Link>
                ))}

             
              </div>
            </div>

            {/* Center: brand — logo with glow, wordmark + tagline beneath */}
            <Link
              to="/"
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2
                flex flex-col items-center text-center group px-2 max-w-[55%] sm:max-w-none"
            >
              {/* relative wrapper sized to the logo so the glow sits directly behind it */}
              <div className="relative w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 flex items-center justify-center shrink-0">
                <div className="absolute inset-0 rounded-full bg-[#D4AF37]/30 blur-xl
                  group-hover:bg-[#D4AF37]/45 transition" />
                <img
                  src={logo}
                  alt="Vastramaya logo"
                  className="relative w-full h-full object-contain"
                />
              </div>

              <div
                className="mt-1 text-sm sm:text-lg md:text-xl tracking-[0.1em] sm:tracking-[0.15em] text-[#2A2420] leading-none whitespace-nowrap"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                VASTRAMAYA
              </div>
              <div className="hidden sm:block text-[9px] md:text-[10px] uppercase tracking-[0.35em] text-[#D4AF37] mt-1">
                Weaves of Elegance
              </div>
            </Link>

            {/* Right: actions */}
            <div className="flex items-center gap-0.5 xs:gap-1 sm:gap-1 md:gap-2 shrink-0">
                 {menuItems.map((item) => (
                  <Link
                    key={item.name}
                    to={item.path}
                    className="flex items-center gap-1 text-sm text-[#5B564E] hover:text-[#8B1E3F] transition whitespace-nowrap"
                  >
                    <item.icon size={15} />
                  
                  </Link>
                ))}
             
              <button
                onClick={() => dispatch(toggleSearchBar())}
                className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-full text-[#5B564E]
                  hover:text-[#8B1E3F] hover:bg-[#8B1E3F]/6 transition"
                aria-label="Search"
              >
                <Search size={17} className="sm:hidden" />
                <Search size={18} className="hidden sm:block" />
              </button>

              <button
                onClick={() => dispatch(toggleAuthPopup())}
                className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-full text-[#5B564E]
                  hover:text-[#8B1E3F] hover:bg-[#8B1E3F]/6 transition"
                aria-label="Account"
              >
                <User size={17} className="sm:hidden" />
                <User size={18} className="hidden sm:block" />
              </button>


              <Link
                to="/wishlist"
                className="hidden xs:flex relative w-8 h-8 sm:w-9 sm:h-9 items-center justify-center rounded-full text-[#5B564E]
                  hover:text-[#8B1E3F] hover:bg-[#8B1E3F]/6 transition"
                aria-label="Wishlist"
              >
                <Heart size={17} className="sm:hidden" />
                <Heart size={18} className="hidden sm:block" />
                {wishlistCount > 0 && (
                  <span className="absolute top-0 right-0 w-4 h-4 flex items-center justify-center
                    rounded-full bg-[#D4AF37] text-[#2A2420] text-[9px] sm:text-[10px] font-semibold">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              <Link
               to="/cart"
                className="relative w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-full text-[#5B564E]
                  hover:text-[#8B1E3F] hover:bg-[#8B1E3F]/6 transition"
                aria-label="Cart"
              >
                <ShoppingCart size={17} className="sm:hidden" />
                <ShoppingCart size={18} className="hidden sm:block" />
                {cartItemsCount > 0 && (
                  <span className="absolute top-0 right-0 w-4 h-4 flex items-center justify-center
                    rounded-full bg-[#8B1E3F] text-white text-[9px] sm:text-[10px] font-semibold">
                    {cartItemsCount}
                  </span>
                )}
              </Link>
               <button
                // onClick={toggleTheme}
                className="hidden sm:flex w-9 h-9 items-center justify-center rounded-full text-[#5B564E]
                  hover:text-[#8B1E3F] hover:bg-[#8B1E3F]/6 transition"
                aria-label="Toggle theme"
              >
                {/* {theme === "light" ? <Sun size={18} /> : <Moon size={18} />} */}
              </button>

            </div>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;