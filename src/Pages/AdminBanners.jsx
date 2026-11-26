import React, { useEffect, useState } from "react";
import Navbar from "../Components/Navbar.jsx";
import FooterSection from "../Components/FooterSection.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useSite } from "../context/SiteContext.jsx";
import { Loader2, Trash2, Edit3, Image as ImageIcon, Sparkles, Plus, ArrowLeft, CheckCircle2, ShieldCheck, KeyRound, UserPlus, SlidersHorizontal, Layers } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import {
  fetchBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  uploadBannerImage,
  fetchAuthBanners,
  updateAuthBanner,
  fetchSiteSettings,
  updateSiteSettings,
  uploadSiteLogo,
  tokenStorage,
} from "../utils/api.js";

const initialFormState = {
  title: "",
  subtitle: "",
  description: "",
  image: "",
  ctaText: "EXPLORE COLLECTION",
};

const initialAuthFormState = {
  login: {
    subtitle: "FESTIVE COLLECTION '26",
    title: "Elegance In Every Thread",
    description: "Sign in to manage your luxury apparel orders, access private collection previews, and enjoy VIP express shipping.",
    image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1200&auto=format&fit=crop"
  },
  register: {
    subtitle: "JOIN THE FASHION CLUB",
    title: "Unlock Exclusive Drops & VIP Offers",
    description: "Create an account to track your orders, save your wishlist, and receive private invitations to upcoming unstitched and festive sales.",
    image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=1200&auto=format&fit=crop"
  }
};

const AdminBanners = () => {
  const { user } = useAuth();
  const { settings: globalSettings, loadSettings } = useSite();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("hero"); // "hero", "auth", "logo"
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState(initialFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [imageUploading, setImageUploading] = useState(false);
  const [imageError, setImageError] = useState("");

  // Auth Banners State
  const [authForm, setAuthForm] = useState(initialAuthFormState);
  const [selectedAuthPage, setSelectedAuthPage] = useState("login"); // "login" or "register"
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authImageUploading, setAuthImageUploading] = useState(false);

  // Brand Logo & Footer Settings State
  const [siteForm, setSiteForm] = useState({
    logoUrl: "/img/logo.png",
    footerAbout: "Embodying Pakistan's rich textile heritage with contemporary luxury silhouettes, fine threadwork, and uncompromised elegance.",
    brandName: "Khayal's Collection",
  });
  const [logoUploading, setLogoUploading] = useState(false);
  const [siteSubmitting, setSiteSubmitting] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [heroData, authData, settingsData] = await Promise.all([
        fetchBanners().catch(() => ({ slides: [] })),
        fetchAuthBanners().catch(() => ({ loginBanner: null, registerBanner: null })),
        fetchSiteSettings().catch(() => ({ settings: {} }))
      ]);

      setSlides(heroData.slides || []);

      setAuthForm({
        login: {
          subtitle: authData.loginBanner?.subtitle || initialAuthFormState.login.subtitle,
          title: authData.loginBanner?.title || initialAuthFormState.login.title,
          description: authData.loginBanner?.description || initialAuthFormState.login.description,
          image: authData.loginBanner?.image || initialAuthFormState.login.image,
        },
        register: {
          subtitle: authData.registerBanner?.subtitle || initialAuthFormState.register.subtitle,
          title: authData.registerBanner?.title || initialAuthFormState.register.title,
          description: authData.registerBanner?.description || initialAuthFormState.register.description,
          image: authData.registerBanner?.image || initialAuthFormState.register.image,
        }
      });

      if (settingsData.settings) {
        setSiteForm((prev) => ({
          ...prev,
          logoUrl: settingsData.settings.logoUrl || prev.logoUrl,
          footerAbout: settingsData.settings.footerAbout || prev.footerAbout,
          brandName: settingsData.settings.brandName || prev.brandName,
        }));
      }

      setError("");
    } catch (err) {
      setError(err.message || "Failed to load banner settings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAuthInputChange = (e) => {
    const { name, value } = e.target;
    setAuthForm((prev) => ({
      ...prev,
      [selectedAuthPage]: {
        ...prev[selectedAuthPage],
        [name]: value
      }
    }));
  };

  const handleSiteInputChange = (e) => {
    const { name, value } = e.target;
    setSiteForm((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData(initialFormState);
    setEditingId(null);
    setImageError("");
    setImageUploading(false);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const token = tokenStorage.get();
    if (!token) {
      setImageError("Admin authentication token missing. Please sign in again.");
      return;
    }

    try {
      setImageUploading(true);
      setImageError("");
      const response = await uploadBannerImage(file, token);
      if (response.imageUrl) {
        setFormData((prev) => ({ ...prev, image: response.imageUrl }));
      }
    } catch (err) {
      setImageError(err.message || "Failed to upload banner image");
    } finally {
      setImageUploading(false);
    }
  };

  const handleAuthImageUpload = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const token = tokenStorage.get();
    if (!token) {
      setError("Admin authentication token missing. Please sign in again.");
      return;
    }

    try {
      setAuthImageUploading(true);
      setError("");
      const response = await uploadBannerImage(file, token);
      if (response.imageUrl) {
        setAuthForm((prev) => ({
          ...prev,
          [selectedAuthPage]: {
            ...prev[selectedAuthPage],
            image: response.imageUrl
          }
        }));
      }
    } catch (err) {
      setError(err.message || "Failed to upload auth banner image");
    } finally {
      setAuthImageUploading(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const token = tokenStorage.get();
    if (!token) {
      setError("Admin authentication token missing. Please sign in again.");
      return;
    }

    try {
      setLogoUploading(true);
      setError("");
      const response = await uploadSiteLogo(file, token);
      if (response.imageUrl) {
        setSiteForm((prev) => ({ ...prev, logoUrl: response.imageUrl }));
        setSuccessMessage("Brand Logo uploaded successfully to Cloudinary! ✨");
        setTimeout(() => setSuccessMessage(""), 3000);
        await loadSettings();
      }
    } catch (err) {
      setError(err.message || "Failed to upload logo image");
    } finally {
      setLogoUploading(false);
    }
  };

  const handleEdit = (slide) => {
    setEditingId(slide._id || slide.id);
    setFormData({
      title: slide.title || "",
      subtitle: slide.subtitle || "",
      description: slide.description || "",
      image: slide.image || "",
      ctaText: slide.ctaText || "EXPLORE COLLECTION",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this header slide?")) return;

    const token = tokenStorage.get();
    if (!token) {
      setError("You must be logged in as an admin to delete slides.");
      return;
    }

    try {
      await deleteBanner(id, token);
      setSuccessMessage("Header slide deleted successfully");
      setTimeout(() => setSuccessMessage(""), 3000);
      loadData();
    } catch (err) {
      setError(err.message || "Failed to delete slide");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      setError("Slide title is required.");
      return;
    }
    if (!formData.image.trim()) {
      setError("Please upload or provide an image URL for the slide.");
      return;
    }

    const token = tokenStorage.get();
    if (!token) {
      setError("You must be logged in as an admin.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");

      const payload = {
        title: formData.title.trim(),
        subtitle: formData.subtitle.trim(),
        description: formData.description.trim(),
        image: formData.image.trim(),
        ctaText: formData.ctaText.trim() || "EXPLORE COLLECTION",
      };

      if (editingId) {
        await updateBanner(editingId, payload, token);
        setSuccessMessage("Header banner slide updated successfully! ✨");
      } else {
        await createBanner(payload, token);
        setSuccessMessage("New header banner slide created successfully! 🚀");
      }

      setTimeout(() => setSuccessMessage(""), 3000);
      resetForm();
      loadData();
    } catch (err) {
      setError(err.message || "Failed to save slide");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveAuthBanner = async (e) => {
    e.preventDefault();

    const currentAuthData = authForm[selectedAuthPage];
    if (!currentAuthData.title.trim() || !currentAuthData.image.trim()) {
      setError("Title and Banner Image are required.");
      return;
    }

    const token = tokenStorage.get();
    if (!token) {
      setError("Admin authentication token missing.");
      return;
    }

    try {
      setAuthSubmitting(true);
      setError("");

      await updateAuthBanner(
        {
          page: selectedAuthPage,
          subtitle: currentAuthData.subtitle.trim(),
          title: currentAuthData.title.trim(),
          description: currentAuthData.description.trim(),
          image: currentAuthData.image.trim(),
        },
        token
      );

      setSuccessMessage(`Successfully updated ${selectedAuthPage.toUpperCase()} page banner! ✨`);
      setTimeout(() => setSuccessMessage(""), 3000);
      loadData();
    } catch (err) {
      setError(err.message || "Failed to update auth banner");
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSaveSiteSettings = async (e) => {
    e.preventDefault();

    if (!siteForm.logoUrl.trim()) {
      setError("Brand Logo Image is required.");
      return;
    }

    const token = tokenStorage.get();
    if (!token) {
      setError("Admin authentication token missing.");
      return;
    }

    try {
      setSiteSubmitting(true);
      setError("");

      await updateSiteSettings(
        {
          logoUrl: siteForm.logoUrl.trim(),
          footerAbout: siteForm.footerAbout.trim(),
          brandName: siteForm.brandName.trim() || "Khayal's Collection",
        },
        token
      );

      setSuccessMessage("Brand Logo & Footer settings updated successfully! ✨");
      setTimeout(() => setSuccessMessage(""), 3000);
      await loadSettings();
      loadData();
    } catch (err) {
      setError(err.message || "Failed to update brand settings");
    } finally {
      setSiteSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex flex-col font-sans-clean">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Navigation Breadcrumb */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <Link
              to="/admin"
              className="p-2 rounded-full bg-white border border-gray-200 text-gray-600 hover:text-black hover:bg-gray-100 transition"
              title="Back to Admin Control Center"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-emerald-600 font-bold">SuperAdmin Controls</p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">Dynamic Banners & Logo Settings</h1>
            </div>
          </div>

          {/* Tab Selector Buttons */}
          <div className="inline-flex p-1 bg-gray-200/80 rounded-2xl border border-gray-300">
            <button
              onClick={() => setActiveTab("hero")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === "hero" ? "bg-white text-black shadow-md" : "text-gray-600 hover:text-black"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-500" /> Hero Slider
            </button>
            <button
              onClick={() => setActiveTab("auth")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === "auth" ? "bg-white text-black shadow-md" : "text-gray-600 hover:text-black"
              }`}
            >
              <KeyRound className="h-3.5 w-3.5 text-emerald-500" /> Auth Banners
            </button>
            <button
              onClick={() => setActiveTab("logo")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === "logo" ? "bg-white text-black shadow-md" : "text-gray-600 hover:text-black"
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5 text-sky-500" /> Brand Logo & Footer
            </button>
          </div>
        </div>

        {/* Global Notifications */}
        {successMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            {successMessage}
          </div>
        )}
        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold">
            {error}
          </div>
        )}

        {/* TAB 1: HOMEPAGE HERO SLIDER MANAGEMENT */}
        {activeTab === "hero" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: Form to Add/Edit Banner */}
            <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-xl space-y-6">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-amber-500" />
                  {editingId ? "Edit Header Slide" : "Add New Header Slide"}
                </h2>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-xs font-semibold text-gray-500 hover:text-black underline"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                {/* Image Upload / URL Input */}
                <div>
                  <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Slide Background Image *
                  </label>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <label className="flex-1 cursor-pointer inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-700 font-semibold rounded-xl transition">
                        <ImageIcon className="h-4 w-4" />
                        {imageUploading ? "Uploading to Cloudinary..." : "Upload High-Res Banner Image"}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          disabled={imageUploading}
                          className="hidden"
                        />
                      </label>
                    </div>
                    
                    {imageUploading && (
                      <div className="flex items-center gap-2 text-emerald-600 font-semibold py-1">
                        <Loader2 className="h-4 w-4 animate-spin" /> Uploading image...
                      </div>
                    )}
                    {imageError && <p className="text-red-500">{imageError}</p>}

                    <input
                      type="url"
                      name="image"
                      placeholder="Or paste image URL directly (https://...)"
                      value={formData.image}
                      onChange={handleInputChange}
                      className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-emerald-500 font-medium"
                    />
                  </div>

                  {formData.image && (
                    <div className="mt-3 relative rounded-2xl overflow-hidden border border-gray-200 h-36 bg-neutral-900">
                      <img
                        src={formData.image}
                        alt="Banner Preview"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white text-xs font-bold uppercase tracking-widest">
                        Image Preview
                      </div>
                    </div>
                  )}
                </div>

                {/* Subtitle / Badge */}
                <div>
                  <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Subtitle Badge (e.g. LUXURY EMBROIDERED CO-ORDS '26)
                  </label>
                  <input
                    type="text"
                    name="subtitle"
                    placeholder="e.g. READY TO WEAR FESTIVE"
                    value={formData.subtitle}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-emerald-500 font-medium"
                  />
                </div>

                {/* Title */}
                <div>
                  <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Slide Heading Title *
                  </label>
                  <input
                    type="text"
                    name="title"
                    placeholder="e.g. Timeless Elegance & Modern Craftsmanship"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-emerald-500 font-semibold"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Description Text
                  </label>
                  <textarea
                    name="description"
                    rows={3}
                    placeholder="Handcrafted pure lawn, intricate threadwork, and hand-embellished dupattas..."
                    value={formData.description}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-emerald-500 resize-none font-normal"
                  />
                </div>

                {/* CTA Button Text */}
                <div>
                  <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    CTA Button Label
                  </label>
                  <input
                    type="text"
                    name="ctaText"
                    placeholder="e.g. EXPLORE COLLECTION"
                    value={formData.ctaText}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-emerald-500 font-semibold"
                  />
                </div>

                {/* Action Buttons */}
                <div className="pt-2 flex gap-3">
                  <button
                    type="submit"
                    disabled={isSubmitting || imageUploading}
                    className="flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold uppercase tracking-wider rounded-xl transition shadow-lg shadow-emerald-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Saving...
                      </>
                    ) : editingId ? (
                      "Update Header Slide"
                    ) : (
                      <>
                        <Plus className="h-4 w-4" /> Add Header Slide
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Right Column: Existing Header Slides List & Previews */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-xl">
                <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-6">
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">Current Active Header Banners</h2>
                    <p className="text-xs text-gray-500">
                      These slides are displayed dynamically on the main website homepage slider.
                    </p>
                  </div>
                  <span className="px-3 py-1 bg-amber-100 text-amber-800 text-xs font-bold rounded-full">
                    {slides.length} {slides.length === 1 ? "Slide" : "Slides"}
                  </span>
                </div>

                {loading ? (
                  <div className="flex items-center justify-center py-16">
                    <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
                  </div>
                ) : slides.length === 0 ? (
                  <div className="text-center py-12 px-4 rounded-2xl border-2 border-dashed border-gray-200">
                    <p className="text-sm font-semibold text-gray-600 mb-1">No custom header slides added yet.</p>
                    <p className="text-xs text-gray-400">
                      The homepage is currently displaying default luxury slides. Use the form on the left to add your first custom slide!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {slides.map((slide, idx) => (
                      <div
                        key={slide._id || slide.id}
                        className="group relative rounded-2xl overflow-hidden border border-gray-200 shadow-md bg-neutral-950 text-white transition duration-300 hover:shadow-2xl"
                      >
                        {/* Banner Background Image */}
                        <div className="relative h-48 sm:h-56 w-full overflow-hidden">
                          <img
                            src={slide.image}
                            alt={slide.title}
                            className="w-full h-full object-cover object-center group-hover:scale-105 transition duration-700"
                          />
                          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/50 to-transparent" />

                          {/* Top Slide Badge Number */}
                          <div className="absolute top-3 left-3 z-10 px-2.5 py-1 bg-black/60 backdrop-blur-md rounded-full text-[10px] font-bold tracking-widest text-amber-200 border border-white/20">
                            SLIDE #{idx + 1}
                          </div>

                          {/* Edit & Delete Action Floating Buttons */}
                          <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
                            <button
                              onClick={() => handleEdit(slide)}
                              className="p-2 rounded-full bg-white/90 text-gray-900 hover:bg-white hover:scale-110 transition cursor-pointer shadow-lg"
                              title="Edit Slide"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(slide._id || slide.id)}
                              className="p-2 rounded-full bg-red-600 text-white hover:bg-red-700 hover:scale-110 transition cursor-pointer shadow-lg"
                              title="Delete Slide"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          {/* Live Slide Banner Overlay Content */}
                          <div className="absolute inset-0 p-5 sm:p-6 flex flex-col justify-center max-w-xl z-0 pointer-events-none">
                            {slide.subtitle && (
                              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[10px] font-semibold tracking-widest uppercase text-amber-200 w-fit mb-2">
                                <Sparkles className="h-3 w-3" />
                                {slide.subtitle}
                              </div>
                            )}
                            <h3 className="font-luxury text-xl sm:text-2xl font-normal leading-tight text-white mb-2 line-clamp-2">
                              {slide.title}
                            </h3>
                            {slide.description && (
                              <p className="text-gray-300 text-xs font-light line-clamp-2 mb-3">
                                {slide.description}
                              </p>
                            )}
                            <div className="inline-block px-4 py-1.5 bg-white text-black text-[10px] font-bold tracking-widest uppercase rounded-full w-fit">
                              {slide.ctaText || "EXPLORE COLLECTION"}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: LOGIN & REGISTER BANNERS MANAGEMENT */}
        {activeTab === "auth" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: Form to Update Selected Auth Page Banner */}
            <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-xl space-y-6">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-emerald-600" />
                  Customize Auth Banners
                </h2>
              </div>

              {/* Sub-selector for Login vs Register Page */}
              <div className="flex p-1 bg-gray-100 rounded-2xl border border-gray-200">
                <button
                  type="button"
                  onClick={() => setSelectedAuthPage("login")}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                    selectedAuthPage === "login"
                      ? "bg-black text-white shadow-md"
                      : "text-gray-600 hover:text-black"
                  }`}
                >
                  <KeyRound className="h-3.5 w-3.5" /> Login Page Banner
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedAuthPage("register")}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                    selectedAuthPage === "register"
                      ? "bg-black text-white shadow-md"
                      : "text-gray-600 hover:text-black"
                  }`}
                >
                  <UserPlus className="h-3.5 w-3.5" /> Register Page Banner
                </button>
              </div>

              <form onSubmit={handleSaveAuthBanner} className="space-y-4 text-xs">
                {/* Banner Image Upload / URL */}
                <div>
                  <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    {selectedAuthPage.toUpperCase()} Side Banner Image *
                  </label>

                  <div className="space-y-2">
                    <label className="cursor-pointer inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-700 font-semibold rounded-xl transition w-full">
                      <ImageIcon className="h-4 w-4" />
                      {authImageUploading ? "Uploading to Cloudinary..." : "Upload New High-Res Image"}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAuthImageUpload}
                        disabled={authImageUploading}
                        className="hidden"
                      />
                    </label>

                    <input
                      type="url"
                      name="image"
                      placeholder="Or paste image URL directly (https://...)"
                      value={authForm[selectedAuthPage].image}
                      onChange={handleAuthInputChange}
                      required
                      className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-emerald-500 font-medium"
                    />
                  </div>
                </div>

                {/* Subtitle Badge */}
                <div>
                  <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Badge Text (e.g. FESTIVE COLLECTION '26)
                  </label>
                  <input
                    type="text"
                    name="subtitle"
                    placeholder="e.g. FESTIVE COLLECTION '26"
                    value={authForm[selectedAuthPage].subtitle}
                    onChange={handleAuthInputChange}
                    className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-emerald-500 font-medium"
                  />
                </div>

                {/* Main Heading */}
                <div>
                  <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Main Banner Heading Title *
                  </label>
                  <input
                    type="text"
                    name="title"
                    placeholder="e.g. Elegance In Every Thread"
                    value={authForm[selectedAuthPage].title}
                    onChange={handleAuthInputChange}
                    required
                    className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-emerald-500 font-semibold"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Banner Description Subtext
                  </label>
                  <textarea
                    name="description"
                    rows={4}
                    placeholder="Sign in to manage your luxury apparel orders..."
                    value={authForm[selectedAuthPage].description}
                    onChange={handleAuthInputChange}
                    className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-emerald-500 resize-none font-normal"
                  />
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={authSubmitting || authImageUploading}
                  className="w-full py-3.5 bg-black text-white font-bold uppercase tracking-wider rounded-xl hover:bg-neutral-800 transition shadow-xl flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {authSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Saving Banner...
                    </>
                  ) : (
                    `Save ${selectedAuthPage.toUpperCase()} Banner`
                  )}
                </button>
              </form>
            </div>

            {/* Right Column: Live Side Banner Preview */}
            <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-xl space-y-6">
              <div className="border-b border-gray-100 pb-4">
                <h2 className="text-lg font-bold text-gray-900">
                  Live Banner Preview ({selectedAuthPage.toUpperCase()} PAGE)
                </h2>
                <p className="text-xs text-gray-500">
                  This exact side panel will be displayed when customers visit <code className="bg-gray-100 px-1.5 py-0.5 rounded font-mono">/{selectedAuthPage}</code>.
                </p>
              </div>

              {/* Realistic Auth Side Panel Preview Box */}
              <div className="relative rounded-3xl overflow-hidden bg-neutral-950 text-white min-h-[420px] flex flex-col justify-end p-8 border border-gray-200 shadow-2xl">
                <img
                  src={authForm[selectedAuthPage].image}
                  alt={authForm[selectedAuthPage].title}
                  className="absolute inset-0 w-full h-full object-cover object-top opacity-90 transition-all duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

                <div className="relative z-10 space-y-3">
                  {authForm[selectedAuthPage].subtitle && (
                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold tracking-[0.25em] uppercase text-amber-200">
                      <Sparkles className="h-3.5 w-3.5" />
                      {authForm[selectedAuthPage].subtitle}
                    </div>
                  )}
                  <h3 className="font-luxury text-3xl sm:text-4xl font-normal leading-tight tracking-wide text-white">
                    {authForm[selectedAuthPage].title}
                  </h3>
                  {authForm[selectedAuthPage].description && (
                    <p className="text-gray-300 text-xs sm:text-sm font-light max-w-md leading-relaxed">
                      {authForm[selectedAuthPage].description}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: BRAND LOGO & FOOTER SETTINGS */}
        {activeTab === "logo" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: Upload / Customize Brand Logo Form */}
            <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-xl space-y-6">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <ImageIcon className="h-5 w-5 text-sky-500" />
                  Dynamic Brand Logo & Footer
                </h2>
              </div>

              <form onSubmit={handleSaveSiteSettings} className="space-y-5 text-xs">
                {/* Brand Logo Upload / URL */}
                <div>
                  <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Website Brand Logo Image *
                  </label>

                  <div className="space-y-2">
                    <label className="cursor-pointer inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-sky-50 hover:bg-sky-100 border border-sky-300 text-sky-700 font-semibold rounded-xl transition w-full">
                      <ImageIcon className="h-4 w-4" />
                      {logoUploading ? "Uploading Logo to Cloudinary..." : "Upload New Brand Logo"}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        disabled={logoUploading}
                        className="hidden"
                      />
                    </label>

                    <input
                      type="url"
                      name="logoUrl"
                      placeholder="Or paste direct logo URL (https://...)"
                      value={siteForm.logoUrl}
                      onChange={handleSiteInputChange}
                      required
                      className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-sky-500 font-medium"
                    />
                  </div>
                </div>

                {/* Brand Name */}
                <div>
                  <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Brand Name / Alt Text
                  </label>
                  <input
                    type="text"
                    name="brandName"
                    placeholder="e.g. Khayal's Collection"
                    value={siteForm.brandName}
                    onChange={handleSiteInputChange}
                    className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-sky-500 font-semibold"
                  />
                </div>

                {/* Footer Description */}
                <div>
                  <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Footer About Description
                  </label>
                  <textarea
                    name="footerAbout"
                    rows={4}
                    placeholder="Embodying Pakistan's rich textile heritage..."
                    value={siteForm.footerAbout}
                    onChange={handleSiteInputChange}
                    className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-sky-500 resize-none font-normal"
                  />
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={siteSubmitting || logoUploading}
                  className="w-full py-3.5 bg-sky-600 hover:bg-sky-700 text-white font-bold uppercase tracking-wider rounded-xl transition shadow-xl flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {siteSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Saving Settings...
                    </>
                  ) : (
                    "Update Brand Logo & Footer"
                  )}
                </button>
              </form>
            </div>

            {/* Right Column: Live Logo Previews */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-xl space-y-6">
                <div className="border-b border-gray-100 pb-4">
                  <h2 className="text-lg font-bold text-gray-900">
                    Live Brand Logo Previews
                  </h2>
                  <p className="text-xs text-gray-500">
                    Preview how your dynamic brand logo will look across both light (Navbar) and dark (Footer) themes.
                  </p>
                </div>

                {/* Light Theme Preview (Navbar) */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Navbar Theme Preview (Light Background)
                  </span>
                  <div className="p-6 bg-white border border-gray-200 rounded-2xl flex items-center justify-between shadow-sm">
                    <img
                      src={siteForm.logoUrl || "/img/logo.png"}
                      alt={siteForm.brandName}
                      className="h-12 w-auto object-contain"
                    />
                    <span className="text-xs text-emerald-600 font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                      ✓ Active Navbar Logo
                    </span>
                  </div>
                </div>

                {/* Dark Theme Preview (Footer) */}
                <div className="space-y-2 pt-2">
                  <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Footer Theme Preview (Dark Background)
                  </span>
                  <div className="p-6 bg-[#111111] border border-neutral-800 rounded-2xl space-y-4 shadow-xl text-gray-400">
                    <div className="inline-block bg-white p-2.5 rounded-xl">
                      <img
                        src={siteForm.logoUrl || "/img/logo.png"}
                        alt={siteForm.brandName}
                        className="h-12 w-auto object-contain"
                      />
                    </div>
                    <p className="text-xs font-light max-w-md leading-relaxed">
                      {siteForm.footerAbout}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <FooterSection />
    </div>
  );
};

export default AdminBanners;
