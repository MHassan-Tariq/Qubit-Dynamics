import React, { useState, useEffect } from "react";
import { Eye, EyeOff, Sparkles, ArrowLeft } from "lucide-react";
import { loginUser, fetchAuthBanners } from "../utils/api.js";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const DEFAULT_LOGIN_BANNER = {
  subtitle: "FESTIVE COLLECTION '26",
  title: "Elegance In Every Thread",
  description: "Sign in to manage your luxury apparel orders, access private collection previews, and enjoy VIP express shipping.",
  image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1200&auto=format&fit=crop"
};

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState(DEFAULT_LOGIN_BANNER);
  const navigate = useNavigate();
  const { login } = useAuth();

  useEffect(() => {
    const loadBanner = async () => {
      try {
        const data = await fetchAuthBanners();
        if (data?.loginBanner) {
          setBanner({
            subtitle: data.loginBanner.subtitle || DEFAULT_LOGIN_BANNER.subtitle,
            title: data.loginBanner.title || DEFAULT_LOGIN_BANNER.title,
            description: data.loginBanner.description || DEFAULT_LOGIN_BANNER.description,
            image: data.loginBanner.image || DEFAULT_LOGIN_BANNER.image,
          });
        }
      } catch (err) {
        console.error("Failed to load login banner:", err);
      }
    };
    loadBanner();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await loginUser({
        email: formData.email,
        password: formData.password,
      });

      if (response.token && response.user) {
        login(response.user, response.token);
        navigate(response.user.role === "admin" ? "/admin" : "/");
      }
    } catch (err) {
      setError(err.message || "Login failed. Please check your email and password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-screen w-full bg-white flex font-sans-clean">
      {/* Left: High-Fashion Luxury Image */}
      <div className="relative hidden lg:block lg:w-1/2 bg-neutral-950 overflow-hidden">
        <img
          src={banner.image}
          alt={banner.title}
          className="absolute inset-0 w-full h-full object-cover object-top opacity-90 scale-105 transition-all duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        
        <div className="absolute bottom-12 left-12 right-12 text-white space-y-3 z-10">
          {banner.subtitle && (
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold tracking-[0.25em] uppercase text-amber-200">
              <Sparkles className="h-3.5 w-3.5" />
              {banner.subtitle}
            </div>
          )}
          <h2 className="font-luxury text-4xl lg:text-5xl font-normal leading-tight tracking-wide text-white">
            {banner.title}
          </h2>
          {banner.description && (
            <p className="text-gray-300 text-xs sm:text-sm font-light max-w-md leading-relaxed">
              {banner.description}
            </p>
          )}
        </div>
      </div>

      {/* Right: Login Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-between p-6 sm:p-12 lg:p-16">
        
        {/* Top Header & Home Navigation */}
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

        {/* Center Form Container */}
        <div className="max-w-md w-full mx-auto py-8">
          
          {/* Toggle pill */}
          <div className="mb-8 flex justify-center">
            <div className="flex items-center rounded-full bg-gray-100 p-1 border border-gray-200 w-full max-w-xs">
              <button
                type="button"
                className="flex-1 py-2.5 rounded-full bg-black text-white text-xs font-bold tracking-[0.2em] uppercase shadow-md transition"
              >
                LOGIN
              </button>
              <Link
                to="/register"
                className="flex-1 py-2.5 rounded-full text-gray-600 hover:text-black text-xs font-bold tracking-[0.2em] uppercase text-center transition"
              >
                REGISTER
              </Link>
            </div>
          </div>

          <div className="text-center space-y-2 mb-8">
            <h1 className="font-luxury text-3xl sm:text-4xl text-black font-normal tracking-wide">
              Welcome Back
            </h1>
            <p className="text-gray-500 text-xs font-light">
              Enter your email and password to access your account.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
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

            <div className="flex items-center justify-between text-xs text-gray-600 pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-gray-300 text-black focus:ring-black"
                />
                <span>Remember me</span>
              </label>
              <Link
                to="/forgot-password"
                className="font-bold text-black hover:underline uppercase text-[11px] tracking-wider"
              >
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-black text-white text-xs font-bold tracking-[0.25em] uppercase rounded-full hover:bg-neutral-800 shadow-xl transition-all duration-300 disabled:opacity-50 cursor-pointer"
            >
              {loading ? "AUTHENTICATING..." : "SIGN IN"}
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

export default LoginPage;
