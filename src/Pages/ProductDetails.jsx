import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Heart, ShoppingBag, Check, ShieldCheck, Truck, ArrowLeft, Ruler, Minus, Plus, MessageCircle } from "lucide-react";
import Navbar from "../Components/Navbar.jsx";
import FooterSection from "../Components/FooterSection.jsx";
import { fetchCourseById } from "../utils/api.js";
import { useCart } from "../context/CartContext.jsx";
import { generateWhatsAppLink } from "../utils/whatsapp.js";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, isInCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState("");
  const [selectedSize, setSelectedSize] = useState("M");
  const [quantity, setQuantity] = useState(1);
  const [orderNotes, setOrderNotes] = useState("");
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [showSizeChart, setShowSizeChart] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    const loadProductDetails = async () => {
      setLoading(true);
      try {
        const response = await fetchCourseById(id);
        if (response?.course) {
          const item = response.course;
          const gallery = Array.isArray(item.images) && item.images.length > 0
            ? item.images
            : [item.imageUrl].filter(Boolean);

          setProduct({
            _id: item.id || item._id,
            title: item.title,
            description: item.description,
            fabric: item.level || "Luxury Fabric",
            price: Number(item.price ?? 0),
            originalPrice: Number(item.originalPrice ?? 0),
            discount: item.discount || "",
            category: item.category || "General",
            tags: "Luxury Collection",
            inStock: true,
            imageUrl: item.imageUrl || gallery[0] || "",
            images: gallery.length > 0 ? gallery : [item.imageUrl].filter(Boolean),
            sizes: ["XS", "S", "M", "L", "XL"]
          });
          setActiveImage(item.imageUrl || gallery[0] || "");
        } else {
          setProduct(null);
        }
      } catch (err) {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadProductDetails();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex flex-col font-sans-clean">
        <Navbar />
        <div className="flex-1 flex items-center justify-center py-20">
          <div className="animate-spin h-8 w-8 border-2 border-black border-t-transparent rounded-full" />
        </div>
        <FooterSection />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-white flex flex-col font-sans-clean">
        <Navbar />
        <div className="flex-1 max-w-xl mx-auto px-4 py-20 text-center flex flex-col items-center justify-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <h2 className="font-luxury text-2xl sm:text-3xl font-medium text-black">Product Not Found</h2>
          <p className="text-gray-500 text-xs sm:text-sm">
            This product may have been removed or does not exist. Browse our four categories to discover available luxury attire.
          </p>
          <div className="pt-2">
            <Link
              to="/"
              className="inline-block px-7 py-3 bg-black text-white text-xs font-bold tracking-widest uppercase rounded-full hover:bg-neutral-800 transition"
            >
              Back to Collections
            </Link>
          </div>
        </div>
        <FooterSection />
      </div>
    );
  }

  const galleryImages = product.images && product.images.length > 0
    ? product.images
    : [product.imageUrl];

  const handleAddToCart = (buyNow = false) => {
    addToCart({
      ...product,
      selectedSize,
      quantity,
      orderNotes
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2500);

    if (buyNow) {
      navigate("/checkout");
    }
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans-clean">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
        {/* Back Link */}
        <div className="mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-gray-500 hover:text-black transition"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Collections
          </Link>
        </div>

        {/* Product Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          
          {/* Left Column: Image Showcase & Thumbnails (5 cols) */}
          <div className="lg:col-span-6 space-y-4">
            {/* Main Image Frame */}
            <div className="relative w-full h-[520px] sm:h-[620px] bg-gray-100 rounded-2xl overflow-hidden shadow-sm border border-gray-200">
              <img
                src={activeImage || product.imageUrl}
                alt={product.title}
                className="w-full h-full object-cover object-top transition-all duration-500"
              />

              {product.discount && (
                <div className="absolute top-4 left-4 z-10">
                  <span className="px-3.5 py-1 bg-red-600 text-white text-[11px] font-extrabold tracking-widest uppercase rounded-full shadow-md">
                    {product.discount}
                  </span>
                </div>
              )}
            </div>

            {/* Thumbnail Row */}
            <div className="flex gap-3 overflow-x-auto pb-2 pt-1 scrollbar-none">
              {galleryImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(img)}
                  className={`relative flex-shrink-0 w-20 h-24 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                    activeImage === img ? "border-black scale-105 shadow-md" : "border-gray-200 opacity-60 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover object-top" />
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Specifications & Checkout Actions (6 cols) */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            
            {/* Title & Pricing */}
            <div className="space-y-4">
              <h1 className="font-luxury text-3xl sm:text-4xl md:text-5xl font-normal tracking-wide text-black leading-tight">
                {product.title}
              </h1>

              <div className="flex items-baseline gap-4">
                <span className="text-2xl font-extrabold text-[#c0994d]">
                  Rs. {Number(product.price).toLocaleString("en-PK")}.00
                </span>
                {product.originalPrice > product.price && (
                  <span className="text-base text-gray-400 line-through">
                    Rs. {Number(product.originalPrice).toLocaleString("en-PK")}.00
                  </span>
                )}
              </div>

              {/* Description */}
              <p className="text-gray-600 text-sm font-light leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Metadata (Availability, Tags) */}
            <div className="space-y-2 text-xs border-y border-gray-100 py-4">
              <div className="flex items-center gap-2">
                <span className="font-bold text-gray-400 uppercase tracking-widest w-24">AVAILABLE:</span>
                <span className="font-bold text-emerald-600 flex items-center gap-1 uppercase tracking-wider">
                  IN STOCK <Check className="h-3.5 w-3.5 stroke-[3]" />
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-gray-400 uppercase tracking-widest w-24">TAGS:</span>
                <span className="font-medium text-gray-800">{product.tags}</span>
              </div>
            </div>

            {/* Size Selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs uppercase font-bold tracking-wider">
                <span>SIZE: <span className="text-black">{selectedSize}</span></span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    onClick={() => setSelectedSize(sz)}
                    className={`h-10 min-w-[44px] px-3.5 text-xs font-bold border transition-all rounded-md cursor-pointer ${
                      selectedSize === sz
                        ? "bg-black text-white border-black shadow-md"
                        : "bg-white text-gray-800 border-gray-300 hover:border-black"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Fabric Info & Size Chart Trigger */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-wider text-gray-700">
                  FABRIC: <span className="font-extrabold text-black uppercase">{product.fabric}</span>
                </span>
                <button
                  onClick={() => setShowSizeChart(!showSizeChart)}
                  className="font-bold uppercase text-[11px] tracking-wider text-gray-800 hover:text-black flex items-center gap-1 underline cursor-pointer"
                >
                  <Ruler className="h-3.5 w-3.5" /> SIZE CHART
                </button>
              </div>
              {selectedSize && (
                <div className="inline-block px-3 py-1 bg-black text-white text-[11px] font-bold uppercase tracking-wider rounded-sm">
                  {product.fabric.toLowerCase()}
                </div>
              )}
            </div>

            {/* Size Chart Modal */}
            {showSizeChart && (
              <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl text-xs space-y-2 font-sans-clean">
                <p className="font-bold uppercase text-black">Standard Size Chart (Inches)</p>
                <div className="grid grid-cols-4 gap-2 text-center text-gray-600 border-t pt-2">
                  <div>Size</div><div>Chest</div><div>Waist</div><div>Length</div>
                  <div className="font-bold">S</div><div>36"</div><div>32"</div><div>38"</div>
                  <div className="font-bold">M</div><div>38"</div><div>34"</div><div>40"</div>
                  <div className="font-bold">L</div><div>42"</div><div>38"</div><div>42"</div>
                </div>
              </div>
            )}

            {/* Order Notes Textarea */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold uppercase tracking-widest text-gray-500">
                NOTES
              </label>
              <textarea
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder="Write here your notes for the order"
                rows={3}
                className="w-full p-3.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-black focus:bg-white transition"
              />
            </div>

            {/* Quantity Selector & Action Buttons */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-4">
                {/* Quantity counter */}
                <div className="flex items-center border border-gray-300 rounded-lg h-12 bg-gray-50">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-full flex items-center justify-center text-gray-500 hover:text-black"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-10 text-center text-xs font-bold">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-full flex items-center justify-center text-gray-500 hover:text-black"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* ADD TO BAG */}
                <button
                  onClick={() => handleAddToCart(false)}
                  className={`flex-1 h-12 text-xs font-bold tracking-[0.2em] uppercase rounded-lg transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer ${
                    addedFeedback
                      ? "bg-emerald-600 text-white"
                      : "bg-gray-200 text-gray-900 hover:bg-gray-300"
                  }`}
                >
                  {addedFeedback ? (
                    <>
                      <Check className="h-4 w-4" /> ADDED TO BAG
                    </>
                  ) : (
                    "ADD TO BAG"
                  )}
                </button>
              </div>

              {/* BUY IT NOW */}
              <button
                onClick={() => handleAddToCart(true)}
                className="w-full h-12 bg-[#1c1c1c] hover:bg-black text-white text-xs font-bold tracking-[0.25em] uppercase rounded-lg shadow-lg transition-all duration-300 cursor-pointer"
              >
                BUY IT NOW
              </button>

              {/* ORDER VIA WHATSAPP */}
              <a
                href={generateWhatsAppLink(product, selectedSize, quantity, orderNotes)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold tracking-[0.25em] uppercase rounded-lg shadow-lg transition-all duration-300 cursor-pointer flex items-center justify-center gap-2"
              >
                <MessageCircle className="h-4 w-4 fill-white text-emerald-600" />
                ORDER / INQUIRE ON WHATSAPP
              </a>
            </div>

            {/* Wishlist & Shipping Guarantee */}
            <div className="pt-2 border-t border-gray-100 space-y-2 text-xs">
              <button
                onClick={() => setIsWishlisted(!isWishlisted)}
                className={`flex items-center gap-2 font-bold uppercase tracking-wider transition ${
                  isWishlisted ? "text-red-600" : "text-gray-700 hover:text-black"
                }`}
              >
                <Heart className={`h-4 w-4 ${isWishlisted ? "fill-red-600" : ""}`} />
                <span>{isWishlisted ? "ADDED TO WISHLIST" : "ADD TO WISHLIST"}</span>
              </button>
              
              <div className="flex items-center gap-2 text-gray-500 font-light pt-1">
                <Truck className="h-4 w-4 text-gray-700" />
                <span>Orders ship within 2-4 days.</span>
              </div>
            </div>

          </div>

        </div>
      </main>

      <FooterSection />
    </div>
  );
};

export default ProductDetails;
