import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { sendOTP } from "../utils/api.js";
import { ArrowLeft, KeyRound, Sparkles } from "lucide-react";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await sendOTP(email);
      setSuccess(response.message || "OTP code sent to your email!");
      sessionStorage.setItem('resetEmail', email);

      if (response.otp) {
        console.log("🔑 OTP (Development mode):", response.otp);
        setSuccess(`${response.message} OTP: ${response.otp}`);
      }

      setTimeout(() => {
        navigate("/verify-otp");
      }, 1500);
    } catch (err) {
      setError(err.message || "Failed to send OTP. Please check your email.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-screen w-full bg-white flex font-sans-clean">
      {/* Left: High-Fashion Luxury Image */}
      <div className="relative hidden lg:block lg:w-1/2 bg-neutral-950 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=1200&auto=format&fit=crop"
          alt="Qalamkar Apparel"
          className="absolute inset-0 w-full h-full object-cover object-top opacity-90 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        
        <div className="absolute bottom-12 left-12 right-12 text-white space-y-3 z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold tracking-[0.25em] uppercase text-amber-200">
            <Sparkles className="h-3.5 w-3.5" />
            ACCOUNT RECOVERY
          </div>
          <h2 className="font-luxury text-4xl lg:text-5xl font-normal leading-tight tracking-wide text-white">
            Secure & Seamless Access
          </h2>
          <p className="text-gray-300 text-xs sm:text-sm font-light max-w-md leading-relaxed">
            We will send a one-time security code to your registered email address to help you safely reset your password.
          </p>
        </div>
      </div>

      {/* Right: Form Area */}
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
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-500 hover:text-black transition"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Login
          </Link>
        </div>

        {/* Form Container */}
        <div className="max-w-md w-full mx-auto py-8">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-gray-100 rounded-full border border-gray-200 text-black">
              <KeyRound className="h-6 w-6" />
            </div>
          </div>

          <div className="text-center space-y-2 mb-8">
            <h1 className="font-luxury text-3xl sm:text-4xl text-black font-normal tracking-wide">
              Forgot Password?
            </h1>
            <p className="text-gray-500 text-xs font-light">
              Enter your email address and we'll send you a security code to reset your password.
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

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500">
                Email Address
              </label>
              <input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 text-xs bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-black focus:bg-white transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-black text-white text-xs font-bold tracking-[0.25em] uppercase rounded-full hover:bg-neutral-800 shadow-xl transition-all duration-300 disabled:opacity-50 cursor-pointer"
            >
              {loading ? "SENDING SECURITY CODE..." : "SEND OTP CODE"}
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

export default ForgotPassword;
