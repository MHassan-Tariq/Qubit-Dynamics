import React, { useState, useEffect } from "react";
import { Eye, EyeOff, Sparkles, ArrowLeft } from "lucide-react";
import { registerUser, loginUser, fetchAuthBanners } from "../utils/api.js";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const DEFAULT_REGISTER_BANNER = {
  subtitle: "JOIN THE FASHION CLUB",
  title: "Unlock Exclusive Drops & VIP Offers",
  description: "Create an account to track your orders, save your wishlist, and receive private invitations to upcoming unstitched and festive sales.",
  image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=1200&auto=format&fit=crop"
};

const DEFAULT_LOGIN_BANNER = {
  subtitle: "FESTIVE COLLECTION '26",
  title: "Elegance In Every Thread",
  description: "Sign in to manage your luxury apparel orders, access private collection previews, and enjoy VIP express shipping.",
  image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1200&auto=format&fit=crop"
};

const LoginRegisterPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLogin, setIsLogin] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [banners, setBanners] = useState({
    login: DEFAULT_LOGIN_BANNER,
    register: DEFAULT_REGISTER_BANNER,
  });

  const navigate = useNavigate();
  const { login } = useAuth();

  useEffect(() => {
    const loadBanners = async () => {
      try {
        const data = await fetchAuthBanners();
        setBanners({
          login: data?.loginBanner?.image ? data.loginBanner : DEFAULT_LOGIN_BANNER,
          register: data?.registerBanner?.image ? data.registerBanner : DEFAULT_REGISTER_BANNER,
        });
      } catch (err) {
        console.error("Failed to load auth banners:", err);
      }
    };
    loadBanners();
  }, []);

  const activeBanner = isLogin ? banners.login : banners.register;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (isLogin) {
        const response = await loginUser({
          email: formData.email,
          password: formData.password,
        });

        if (response.token && response.user) {
          login(response.user, response.token);
          setSuccess("Login successful! Redirecting...");
          setTimeout(() => navigate(response.user.role === "admin" ? "/admin" : "/"), 800);
        }
      } else {
        await registerUser({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.role,
        });

        setSuccess("Account created successfully! Please sign in.");
        setFormData({ name: "", email: "", password: "", role: "student" });
        setTimeout(() => setIsLogin(true), 1500);
      }
    } catch (err) {
      setError(err.message || `Failed to ${isLogin ? "login" : "register"}. Please try again.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-screen w-full bg-white flex font-sans-clean">
      {/* Left: High-Fashion Luxury Image */}
      <div className="relative hidden lg:block lg:w-1/2 bg-neutral-950 overflow-hidden">
        <img
          src={activeBanner.image}
          alt={activeBanner.title}
          className="absolute inset-0 w-full h-full object-cover object-top opacity-90 scale-105 transition-all duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        
        <div className="absolute bottom-12 left-12 right-12 text-white space-y-3 z-10">
          {activeBanner.subtitle && (
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold tracking-[0.25em] uppercase text-amber-200">
              <Sparkles className="h-3.5 w-3.5" />
              {activeBanner.subtitle}
            </div>
          )}
          <h2 className="font-luxury text-4xl lg:text-5xl font-normal leading-tight tracking-wide text-white">
            {activeBanner.title}
          </h2>
          {activeBanner.description && (
            <p className="text-gray-300 text-xs sm:text-sm font-light max-w-md leading-relaxed">
              {activeBanner.description}
            </p>
          )}
        </div>
      </div>

      {/* Right: Register/Login Form Area */}
      <div className="w-full lg:w-1/2 flex flex-col justify-between p-6 sm:p-12 lg:p-16">
        
        {/* Header navigation */}
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-block group">
            <img
              src="/img/logo.png"
              alt="Khayal's Collection"
              className="h-10 sm:h-12 md:h-14 w-auto object-contain"
            />
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-500 hover:text-black transition"
          >
            <ArrowLeft className="h-4 w-4" /> Home
          </Link>
        </div>

        {/* Form Container */}
        <div className="max-w-md w-full mx-auto py-8">
          
          {/* Toggle pill */}
          <div className="mb-8 flex justify-center">
            <div className="flex items-center rounded-full bg-gray-100 p-1 border border-gray-200 w-full max-w-xs">
              <button
                type="button"
                onClick={() => setIsLogin(true)}
                className={`flex-1 py-2.5 rounded-full text-xs font-bold tracking-[0.2em] uppercase transition ${
                  isLogin ? "bg-black text-white shadow-md" : "text-gray-600 hover:text-black"
                }`}
              >
                LOGIN
              </button>
              <button
                type="button"
                onClick={() => setIsLogin(false)}
                className={`flex-1 py-2.5 rounded-full text-xs font-bold tracking-[0.2em] uppercase transition ${
                  !isLogin ? "bg-black text-white shadow-md" : "text-gray-600 hover:text-black"
                }`}
              >
                REGISTER
              </button>
            </div>
          </div>

          <div className="text-center space-y-2 mb-8">
            <h1 className="font-luxury text-3xl sm:text-4xl text-black font-normal tracking-wide">
              {isLogin ? "Welcome Back" : "Create Account"}
            </h1>
            <p className="text-gray-500 text-xs font-light">
              {isLogin
                ? "Sign in to access your orders and account settings."
                : "Join the Khayal's Collection VIP Club for exclusive access."}
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs font-medium">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-xs font-semibold">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500">
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required={!isLogin}
                  className="w-full px-4 py-3 text-xs bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-black focus:bg-white transition"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500">
                Email Address
              </label>
              <input
                type="email"
                placeholder="name@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                className="w-full px-4 py-3 text-xs bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-black focus:bg-white transition"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                  className="w-full px-4 py-3 pr-11 text-xs bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-black focus:bg-white transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-black"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-black text-white text-xs font-bold tracking-[0.25em] uppercase rounded-full hover:bg-neutral-800 shadow-xl transition-all duration-300 disabled:opacity-50 mt-4 cursor-pointer"
            >
              {loading ? "PROCESSING..." : (isLogin ? "SIGN IN" : "CREATE ACCOUNT")}
            </button>
          </form>

        </div>

        {/* Footer info */}
        <div className="text-center text-[11px] text-gray-400 font-light">
          © 2026 KHAYAL'S COLLECTION LUXURY APPAREL. ALL RIGHTS RESERVED.
        </div>

      </div>
    </section>
  );
};

export default LoginRegisterPage;
