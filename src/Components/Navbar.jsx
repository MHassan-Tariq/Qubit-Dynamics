import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag, Eye, Trash2, Menu, X, Search, User, ShieldCheck, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useSite } from "../context/SiteContext.jsx";
import { useApparelCategories } from "../utils/categories.js";

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const { items, removeFromCart, totalPrice } = useCart();
  const { settings } = useSite();
  const { categories: dynamicCategories } = useApparelCategories();
  const cartCount = items.length;
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const cartRef = useRef(null);
  const navigate = useNavigate();

  const NAV_CATEGORIES = (dynamicCategories && dynamicCategories.length > 0)
    ? dynamicCategories.map(cat => ({ key: cat, label: cat }))
    : [
        { key: "Shawls", label: "Shawls" },
        { key: "Silk Collection", label: "Silk Collection" },
        { key: "Winter Collection", label: "Winter Collection" },
        { key: "Summer Collection", label: "Summer Collection" }
      ];

  const handleNavigateCategory = (catKey) => {
    if (window.location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent("khayal:filter-category", { detail: catKey }));
        document.getElementById("featured-collection")?.scrollIntoView({ behavior: "smooth" });
      }, 250);
    } else {
      window.dispatchEvent(new CustomEvent("khayal:filter-category", { detail: catKey }));
      document.getElementById("featured-collection")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleLogout = () => {
    logout();
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (cartRef.current && !cartRef.current.contains(event.target)) {
        setCartOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-100 font-sans-clean">
      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex items-center justify-between gap-4">
          
          {/* Left: Brand Logo & Mobile Menu Toggle */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex md:hidden items-center justify-center p-2 text-gray-800 hover:text-black transition"
              aria-label="Open menu"
            >
              <Menu className="h-6 w-6" />
            </button>

            <Link to="/" className="inline-block group text-left">
              <img
                src={settings.logoUrl || "/img/logo.png"}
                alt={settings.brandName || "Khayal's Collection"}
                className="h-9 sm:h-11 md:h-13 lg:h-14 w-auto object-contain transition-transform group-hover:scale-105"
              />
            </Link>
          </div>

          {/* Center: 4 Signature Categories (Desktop Navigation) */}
          <nav className="hidden md:flex items-center gap-5 lg:gap-8">
            {NAV_CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => handleNavigateCategory(cat.key)}
                className="text-xs font-bold tracking-[0.16em] uppercase text-gray-800 hover:text-black transition flex items-center cursor-pointer group py-1"
              >
                <span className="group-hover:border-b-2 group-hover:border-black transition-all">
                  {cat.label}
                </span>
              </button>
            ))}
          </nav>

          {/* Right: Actions (Search, Admin, Account, Cart) */}
          <div className="flex items-center gap-2 sm:gap-3 lg:gap-4 shrink-0" ref={cartRef}>
            {/* Search Button */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-1.5 text-gray-700 hover:text-black transition hidden sm:inline-flex items-center gap-1.5 text-xs tracking-wider shrink-0"
              title="Search"
            >
              <Search className="h-5 w-5" />
            </button>

            {/* Admin & SuperAdmin links */}
            {(user?.role === "admin" || user?.role === "superadmin") && (
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                {user?.role === "superadmin" && (
                  <Link
                    to="/admin/users"
                    className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-purple-900 bg-purple-100 px-3 py-1.5 rounded-full border border-purple-300 hover:bg-purple-200 transition whitespace-nowrap shrink-0"
                  >
                    <span className="shrink-0">👑</span>
                    <span className="whitespace-nowrap">SuperAdmin</span>
                  </Link>
                )}
                <Link
                  to="/admin"
                  className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200 hover:bg-emerald-100 transition whitespace-nowrap shrink-0"
                >
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                  <span className="whitespace-nowrap">Admin</span>
                </Link>
                <Link
                  to="/admin/banners"
                  className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-amber-900 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-200 hover:bg-amber-100 transition whitespace-nowrap shrink-0"
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                  <span className="whitespace-nowrap">Banners</span>
                </Link>
              </div>
            )}

            {/* User Auth */}
            {isAuthenticated && user ? (
              <div className="hidden lg:flex items-center gap-2 text-xs whitespace-nowrap shrink-0">
                <span className="text-gray-600 font-medium whitespace-nowrap">{user.name}</span>
                <button
                  onClick={handleLogout}
                  className="text-gray-400 hover:text-red-600 font-semibold uppercase tracking-wider underline ml-1 whitespace-nowrap cursor-pointer shrink-0"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="p-1.5 text-gray-700 hover:text-black transition hidden sm:inline-flex"
                title="Account"
              >
                <User className="h-5 w-5" />
              </Link>
            )}

            {/* Cart Trigger */}
            <button
              type="button"
              onClick={() => setCartOpen((prev) => !prev)}
              className="relative p-1.5 text-gray-900 hover:text-black transition flex items-center gap-1.5"
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="h-6 w-6 stroke-[1.5]" />
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-black text-white text-[10px] font-bold">
                {cartCount}
              </span>
            </button>

            {/* Cart Dropdown Drawer */}
            {cartOpen && (
              <div className="absolute right-0 top-full mt-3 w-80 sm:w-96 rounded-2xl border border-gray-200 bg-white shadow-2xl z-50 overflow-hidden font-sans-clean">
                <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                  <span className="text-xs font-bold tracking-[0.15em] uppercase text-gray-900">
                    MY BAG ({cartCount})
                  </span>
                  <button
                    onClick={() => navigate("/cart")}
                    className="text-xs font-semibold text-gray-600 hover:text-black underline"
                  >
                    View cart page
                  </button>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-gray-100">
                  {items.length === 0 ? (
                    <div className="px-6 py-10 text-sm text-gray-400 text-center">
                      Your shopping bag is empty.
                    </div>
                  ) : (
                    items.map((item) => (
                      <div key={item._id} className="px-5 py-4 flex gap-4 items-center hover:bg-gray-50/60 transition">
                        {item.imageUrl && (
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="h-16 w-14 object-cover rounded-lg border border-gray-200"
                          />
                        )}
                        <div
                          className="flex-1 cursor-pointer"
                          onClick={() => {
                            navigate("/cart");
                            setCartOpen(false);
                          }}
                        >
                          <p className="text-xs font-semibold text-gray-900 line-clamp-1">{item.title}</p>
                          <p className="mt-1 text-xs text-gray-500">{item.selectedSize ? `Size: ${item.selectedSize}` : (item.level || item.category || 'Standard')}</p>
                          <p className="mt-1 text-xs font-bold text-black">
                            Rs. {Number(item.price ?? 0).toLocaleString('en-PK')}
                          </p>
                        </div>
                        <button
                          onClick={() => removeFromCart(item._id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 transition"
                          title="Remove"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <div className="p-5 border-t border-gray-100 bg-gray-50/50 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-gray-900">
                    <span>Subtotal</span>
                    <span className="text-sm font-extrabold text-black">
                      Rs. {totalPrice.toLocaleString('en-PK')}
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      setCartOpen(false);
                      navigate("/checkout");
                    }}
                    disabled={items.length === 0}
                    className="w-full py-3 bg-black text-white text-xs font-bold tracking-[0.2em] uppercase rounded-full hover:bg-neutral-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    PROCEED TO CHECKOUT
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Quick Search Input */}
        {searchOpen && (
          <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2">
            <input
              type="text"
              placeholder="Search collections, fabrics, kurti, ready to wear..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 px-4 py-2 text-xs border border-gray-300 rounded-full focus:outline-none focus:border-black"
            />
            <button
              onClick={() => setSearchOpen(false)}
              className="text-xs font-semibold text-gray-500 hover:text-black px-3"
            >
              Close
            </button>
          </div>
        )}
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-80 max-w-[80%] bg-white h-full shadow-2xl flex flex-col z-10">
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
              <img src={settings.logoUrl || "/img/logo.png"} alt={settings.brandName || "Khayal's Collection"} className="h-12 w-auto object-contain" />
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-gray-600 hover:text-black"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="flex-1 px-6 py-6 space-y-4 overflow-y-auto font-sans-clean">
              <p className="text-[10px] font-extrabold tracking-[0.25em] text-gray-400 uppercase">
                4 SIGNATURE COLLECTIONS
              </p>
              {NAV_CATEGORIES.map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleNavigateCategory(cat.key);
                  }}
                  className="w-full text-left text-xs font-bold tracking-[0.18em] text-gray-900 py-3 border-b border-gray-100 hover:text-red-600 transition cursor-pointer"
                >
                  {cat.label}
                </button>
              ))}
              {(user?.role === "admin" || user?.role === "superadmin") && (
                <>
                  {user?.role === "superadmin" && (
                    <Link
                      to="/admin/users"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block text-xs font-bold tracking-[0.2em] text-purple-700 py-3 border-b border-gray-100"
                    >
                      👑 SUPERADMIN USER CONTROL
                    </Link>
                  )}
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-xs font-bold tracking-[0.2em] text-emerald-600 py-3 border-b border-gray-100"
                  >
                    ADMIN CONTROL CENTER
                  </Link>
                </>
              )}
              {isAuthenticated && user ? (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full mt-4 py-3 bg-red-50 text-red-600 text-xs font-bold tracking-wider rounded-full border border-red-200"
                >
                  LOGOUT ({user.name})
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full text-center mt-4 py-3 bg-black text-white text-xs font-bold tracking-[0.2em] uppercase rounded-full"
                >
                  SIGN IN / REGISTER
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
