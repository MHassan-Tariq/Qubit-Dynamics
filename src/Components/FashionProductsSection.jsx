import React, { useEffect, useState, useMemo } from "react";
import { Heart, ShoppingBag, Check, Eye, MessageCircle } from "lucide-react";
import { useCart } from "../context/CartContext.jsx";
import { fetchCourses } from "../utils/api.js";
import { Link, useNavigate } from "react-router-dom";
import { generateWhatsAppLink } from "../utils/whatsapp.js";
import { useApparelCategories } from "../utils/categories.js";

// Default Portions / Categories Fallback
export const FASHION_CATEGORIES = [
  { key: "ALL", label: "ALL" },
  { key: "SHAWLS", label: "SHAWLS", dbCategory: "Shawls" },
  { key: "SILK COLLECTION", label: "SILK COLLECTION", dbCategory: "Silk Collection" },
  { key: "WINTER COLLECTION", label: "WINTER COLLECTION", dbCategory: "Winter Collection" },
  { key: "SUMMER COLLECTION", label: "SUMMER COLLECTION", dbCategory: "Summer Collection" }
];

const FashionProductsSection = () => {
  const { categories: dynamicCategories } = useApparelCategories();
  const [dbProducts, setDbProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("ALL");
  const [selectedSizes, setSelectedSizes] = useState({});
  const [wishlist, setWishlist] = useState({});
  const [addedFeedback, setAddedFeedback] = useState({});
  const { addToCart, isInCart } = useCart();
  const navigate = useNavigate();

  const categoriesList = useMemo(() => {
    if (!dynamicCategories || dynamicCategories.length === 0) {
      return FASHION_CATEGORIES;
    }
    return [
      { key: "ALL", label: "ALL" },
      ...dynamicCategories.map(cat => ({
        key: cat.toUpperCase(),
        label: cat.toUpperCase(),
        dbCategory: cat
      }))
    ];
  }, [dynamicCategories]);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const response = await fetchCourses();
        const list = Array.isArray(response?.courses) ? response.courses : [];
        setDbProducts(list);
      } catch (err) {
        console.warn("Failed to load products from database:", err);
        setDbProducts([]);
      } finally {
        setLoading(false);
      }
    };
    loadProducts();
  }, []);

  // Listen for category selection events from FashionCategoryGrid or Navbar
  useEffect(() => {
    const handleCategoryFilter = (event) => {
      const selected = event.detail;
      if (typeof selected === "string") {
        const upper = selected.toUpperCase();
        const matched = categoriesList.find(
          c => c.key === upper || c.dbCategory?.toUpperCase() === upper
        );
        if (matched) {
          setActiveTab(matched.key);
        } else {
          setActiveTab(selected);
        }
      }
    };
    window.addEventListener("khayal:filter-category", handleCategoryFilter);
    return () => window.removeEventListener("khayal:filter-category", handleCategoryFilter);
  }, [categoriesList]);

  const allProducts = useMemo(() => {
    return dbProducts.map((item) => {
      const sellingPrice = Number(item.price ?? 0);
      const originalPriceVal = Number(item.originalPrice ?? 0);

      return {
        _id: item._id || item.id,
        title: item.title,
        description: item.description,
        fabric: item.level || "Standard",
        price: sellingPrice,
        originalPrice: originalPriceVal > 0 ? originalPriceVal : null,
        discount: item.discount || "",
        category: item.category || "General",
        imageUrl: item.imageUrl || (Array.isArray(item.images) && item.images[0]) || "",
        sizes: ["XS", "S", "M", "L", "XL"],
        badge: item.discount || (item.category === "Shawls" ? "SHAWL" : "")
      };
    });
  }, [dbProducts]);

  const filteredProducts = useMemo(() => {
    if (activeTab === "ALL") return allProducts;

    const currentCatObj = categoriesList.find(c => c.key === activeTab);
    const targetCategory = (currentCatObj?.dbCategory || activeTab).toLowerCase().trim();

    return allProducts.filter((p) => {
      const pCat = (p.category || "").toLowerCase().trim();
      if (!pCat) return false;
      if (pCat === targetCategory) return true;
      if (targetCategory === "shawls") {
        return pCat.includes("shawl");
      }
      if (targetCategory === "silk collection") {
        return pCat.includes("silk");
      }
      if (targetCategory === "winter collection") {
        return pCat.includes("winter");
      }
      if (targetCategory === "summer collection") {
        return pCat.includes("summer");
      }
      return pCat.includes(targetCategory) || targetCategory.includes(pCat);
    });
  }, [allProducts, activeTab, categoriesList]);

  const handleSizeSelect = (productId, size) => {
    setSelectedSizes(prev => ({ ...prev, [productId]: size }));
  };

  const toggleWishlist = (productId) => {
    setWishlist(prev => ({ ...prev, [productId]: !prev[productId] }));
  };

  const handleAddToCart = (product) => {
    const chosenSize = selectedSizes[product._id] || "M";
    addToCart({
      ...product,
      selectedSize: chosenSize
    });
    setAddedFeedback(prev => ({ ...prev, [product._id]: true }));
    setTimeout(() => {
      setAddedFeedback(prev => ({ ...prev, [product._id]: false }));
    }, 2000);
  };

  const activeCategoryMeta = categoriesList.find(c => c.key === activeTab) || { label: activeTab };

  return (
    <section id="featured-collection" className="py-20 bg-gray-50/50 font-sans-clean">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Title */}
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <p className="text-xs font-extrabold tracking-[0.25em] text-red-600 uppercase">
            COLLECTION SHOWCASE
          </p>
          <h2 className="font-luxury text-3xl sm:text-4xl md:text-5xl font-normal text-black tracking-wide">
            {activeTab === "ALL" ? "Luxury Apparel Catalog" : activeCategoryMeta.label}
          </h2>
          <p className="text-gray-500 text-xs sm:text-sm font-light">
            Handcrafted details, premium fabrics, and tailored luxury cuts.
          </p>
        </div>

        {/* Dynamic Categories Navigation Tabs */}
        <div className="flex justify-center items-center gap-2 sm:gap-3 flex-wrap mb-12">
          {categoriesList.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 sm:px-5 py-2 text-xs font-bold tracking-[0.16em] uppercase rounded-full transition-all duration-300 flex items-center cursor-pointer ${
                activeTab === tab.key
                  ? "bg-black text-white shadow-md scale-105"
                  : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
              }`}
            >
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="py-20 flex flex-col items-center justify-center space-y-3">
            <div className="animate-spin h-8 w-8 border-2 border-black border-t-transparent rounded-full" />
            <p className="text-xs text-gray-400 font-medium tracking-widest uppercase">Loading collection...</p>
          </div>
        )}

        {/* Empty State when Category or Catalog has no products */}
        {!loading && filteredProducts.length === 0 && (
          <div className="max-w-xl mx-auto my-12 p-8 sm:p-12 text-center bg-white rounded-3xl border border-gray-200/80 shadow-sm space-y-5">
            <div className="w-16 h-16 mx-auto rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
              <ShoppingBag className="h-7 w-7 stroke-[1.5]" />
            </div>
            <div className="space-y-2">
              <h3 className="font-luxury text-2xl text-black">
                {activeTab === "ALL"
                  ? "Catalog Ready For New Products"
                  : `No items in ${activeCategoryMeta.label} yet`}
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 font-light max-w-md mx-auto leading-relaxed">
                {activeTab === "ALL"
                  ? "Previous dummy data has been cleared. Products added via the Admin Panel will be displayed here immediately."
                  : `Currently there are no products listed under "${activeCategoryMeta.label}". New items added to this category will appear here automatically.`}
              </p>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              {activeTab !== "ALL" && (
                <button
                  onClick={() => setActiveTab("ALL")}
                  className="px-6 py-2.5 rounded-full border border-gray-300 text-xs font-bold uppercase tracking-wider text-gray-700 hover:bg-gray-50 transition cursor-pointer"
                >
                  View All Products
                </button>
              )}
              <Link
                to={`/admin/courses?category=${encodeURIComponent(activeCategoryMeta.dbCategory || "Shawls")}`}
                className="px-6 py-2.5 rounded-full bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-neutral-800 transition shadow cursor-pointer"
              >
                + Add Product in Admin Panel
              </Link>
            </div>
          </div>
        )}

        {/* Product Cards Grid */}
        {!loading && filteredProducts.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map((product) => {
            const chosenSize = selectedSizes[product._id] || "M";
            const isWishlisted = !!wishlist[product._id];
            const isAdded = !!addedFeedback[product._id] || isInCart(product._id);

            return (
              <div
                key={product._id}
                className="bg-white rounded-2xl border border-gray-200/80 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col group"
              >
                {/* Product Image Header */}
                <div className="relative h-[380px] overflow-hidden bg-gray-100 cursor-pointer" onClick={() => navigate(`/product/${product._id}`)}>
                  <img
                    src={product.imageUrl}
                    alt={product.title}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                  />

                  {/* Badges */}
                  <div className="absolute top-4 left-4 flex flex-col gap-1.5 z-10">
                    {product.badge && (
                      <span className="px-3 py-1 bg-red-600 text-white text-[10px] font-extrabold tracking-wider uppercase rounded-full shadow-md">
                        {product.badge}
                      </span>
                    )}
                    {product.fabric && (
                      <span className="px-3 py-1 bg-black/80 backdrop-blur-md text-white text-[10px] font-medium tracking-wider uppercase rounded-full">
                        {product.fabric}
                      </span>
                    )}
                  </div>

                  {/* Wishlist Heart Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(product._id);
                    }}
                    className={`absolute top-4 right-4 z-10 p-2.5 rounded-full bg-white/90 backdrop-blur-md shadow-md transition-transform hover:scale-110 ${
                      isWishlisted ? "text-red-600 fill-red-600" : "text-gray-700 hover:text-black"
                    }`}
                    aria-label="Wishlist"
                  >
                    <Heart className="h-4 w-4" />
                  </button>
                </div>

                {/* Card Content */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2 cursor-pointer" onClick={() => navigate(`/product/${product._id}`)}>
                    <h3 className="font-luxury text-xl font-medium text-black line-clamp-1 group-hover:text-red-700 transition-colors">
                      {product.title}
                    </h3>
                    <p className="text-gray-500 text-xs font-light line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>
                  </div>

                  {/* Pricing */}
                  <div className="flex items-baseline gap-3 pt-2">
                    <span className="text-base font-extrabold text-black">
                      Rs. {Number(product.price).toLocaleString("en-PK")}
                    </span>
                    {product.originalPrice && (
                      <span className="text-xs text-gray-400 line-through">
                        Rs. {Number(product.originalPrice).toLocaleString("en-PK")}
                      </span>
                    )}
                  </div>

                  {/* Size Selector Bar */}
                  <div className="space-y-1.5 pt-1 border-t border-gray-100">
                    <div className="flex justify-between items-center text-[10px] uppercase tracking-wider font-semibold text-gray-500">
                      <span>Select Size:</span>
                      <span className="text-black font-bold">{chosenSize}</span>
                    </div>
                    <div className="flex gap-2">
                      {product.sizes.map((sz) => (
                        <button
                          key={sz}
                          onClick={() => handleSizeSelect(product._id, sz)}
                          className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition ${
                            chosenSize === sz
                              ? "border-black bg-black text-white shadow-sm"
                              : "border-gray-200 bg-gray-50 text-gray-700 hover:border-gray-400"
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-2 space-y-2">
                    {/* Line 1: View Details & WhatsApp Order Button */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => navigate(`/product/${product._id}`)}
                        className="flex-1 py-2.5 px-3 border border-gray-300 text-gray-800 text-xs font-bold tracking-wider uppercase rounded-full hover:bg-gray-100 transition flex items-center justify-center gap-1.5 cursor-pointer"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" /> VIEW
                      </button>

                      <a
                        href={generateWhatsAppLink(product, chosenSize)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold tracking-wider uppercase rounded-full transition shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                        title="Inquire / Order on WhatsApp"
                      >
                        <MessageCircle className="h-4 w-4 fill-white text-emerald-600" /> WHATSAPP
                      </a>
                    </div>

                    {/* Line 2: Full Width Add To Cart */}
                    <button
                      onClick={() => handleAddToCart(product)}
                      disabled={isAdded}
                      className={`w-full py-3 px-4 text-xs font-bold tracking-[0.2em] uppercase rounded-full flex items-center justify-center gap-2 shadow-md transition-all duration-300 cursor-pointer ${
                        isAdded
                          ? "bg-emerald-600 text-white cursor-default"
                          : "bg-black text-white hover:bg-neutral-800 hover:scale-[1.02]"
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="h-4 w-4" /> ADDED TO BAG
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="h-4 w-4" /> ADD TO CART
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          </div>
        )}
      </div>
    </section>
  );
};

export default FashionProductsSection;
