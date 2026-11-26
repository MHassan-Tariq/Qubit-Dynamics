import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { verifyOTP } from "../utils/api.js";
import { ArrowLeft, ShieldCheck, Sparkles } from "lucide-react";

const OTPVerification = () => {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(600);
  const navigate = useNavigate();
  const inputRefs = useRef([]);

  useEffect(() => {
    const storedEmail = sessionStorage.getItem('resetEmail');
    if (!storedEmail) {
      navigate("/forgot-password");
      return;
    }
    setEmail(storedEmail);

    const interval = setInterval(() => {
      setTimer((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [navigate]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleChange = (index, value) => {
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").slice(0, 6);
    const newOtp = [...otp];
    for (let i = 0; i < pastedData.length && i < 6; i++) {
      if (/^\d$/.test(pastedData[i])) {
        newOtp[i] = pastedData[i];
      }
    }
    setOtp(newOtp);
    const lastFilledIndex = newOtp.findIndex((val) => !val);
    const focusIndex = lastFilledIndex === -1 ? 5 : lastFilledIndex - 1;
    inputRefs.current[focusIndex]?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    
    const otpString = otp.join("");
    if (otpString.length !== 6) {
      setError("Please enter all 6 digits of the code");
      return;
    }

    setLoading(true);

    try {
      const response = await verifyOTP(email, otpString);
      setSuccess(response.message || "Code verified successfully!");
      sessionStorage.setItem('resetToken', response.resetToken);
      
      setTimeout(() => {
        navigate("/reset-password");
      }, 1000);
    } catch (err) {
      setError(err.message || "Invalid OTP code. Please try again.");
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-screen w-full bg-white flex font-sans-clean">
      {/* Left: High-Fashion Luxury Image */}
      <div className="relative hidden lg:block lg:w-1/2 bg-neutral-950 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?q=80&w=1200&auto=format&fit=crop"
          alt="Qalamkar Apparel"
          className="absolute inset-0 w-full h-full object-cover object-top opacity-90 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        
        <div className="absolute bottom-12 left-12 right-12 text-white space-y-3 z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold tracking-[0.25em] uppercase text-amber-200">
            <Sparkles className="h-3.5 w-3.5" />
            TWO-FACTOR VERIFICATION
          </div>
          <h2 className="font-luxury text-4xl lg:text-5xl font-normal leading-tight tracking-wide text-white">
            Verify Security Code
          </h2>
          <p className="text-gray-300 text-xs sm:text-sm font-light max-w-md leading-relaxed">
            Enter the 6-digit verification code sent to your email to verify your identity.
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
              <ShieldCheck className="h-6 w-6" />
            </div>
          </div>

          <div className="text-center space-y-2 mb-8">
            <h1 className="font-luxury text-3xl sm:text-4xl text-black font-normal tracking-wide">
              Verify Code
            </h1>
            <p className="text-gray-500 text-xs font-light">
              Enter the 6-digit code sent to <span className="font-bold text-black">{email}</span>
            </p>
            {timer > 0 ? (
              <p className="text-xs text-gray-400">
                Code expires in <span className="font-bold text-black font-mono">{formatTime(timer)}</span>
              </p>
            ) : (
              <p className="text-xs text-red-600 font-bold">
                Code expired. Please request a new code.
              </p>
            )}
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

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex justify-center gap-2 sm:gap-3">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  onPaste={handlePaste}
                  disabled={loading || timer === 0}
                  className="w-12 h-14 text-center text-xl font-bold border border-gray-300 rounded-xl bg-gray-50 focus:bg-white focus:border-black focus:outline-none transition font-mono"
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={loading || timer === 0 || otp.join("").length !== 6}
              className="w-full py-3.5 bg-black text-white text-xs font-bold tracking-[0.25em] uppercase rounded-full hover:bg-neutral-800 shadow-xl transition-all duration-300 disabled:opacity-50 cursor-pointer"
            >
              {loading ? "VERIFYING..." : "VERIFY SECURITY CODE"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => navigate("/forgot-password")}
              className="text-xs font-bold text-black hover:underline uppercase tracking-wider"
            >
              Resend Code
            </button>
          </div>
        </div>

        {/* Footer info */}
        <div className="text-center text-[11px] text-gray-400 font-light">
          © 2026 KHAYAL'S COLLECTION LUXURY APPAREL. ALL RIGHTS RESERVED.
        </div>

      </div>
    </section>
  );
};

export default OTPVerification;
