import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, Loader2, ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import { useAuthStore } from "../../store/useAuthStore";

const VerifyEmail = () => {
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const inputRefs = useRef([]);

  const { verifyEmail, isLoading, error, clearError, user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    clearError();
    inputRefs.current[0]?.focus();
  }, [clearError]);

  const handleChange = (index, value) => {
    // Allow only digits
    if (!/^\d*$/.test(value)) return;

    const newCode = [...code];

    // Handle pasting a 6-digit code directly into a box
    if (value.length > 1) {
      const pasted = value.slice(0, 6).split("");
      pasted.forEach((digit, i) => {
        if (index + i < 6) newCode[index + i] = digit;
      });
      setCode(newCode);
      const nextIndex = Math.min(index + pasted.length, 5);
      inputRefs.current[nextIndex]?.focus();
      return;
    }

    newCode[index] = value;
    setCode(newCode);

    // Move focus forward
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pastedData) return;

    const newCode = ["", "", "", "", "", ""];
    pastedData.split("").forEach((char, idx) => {
      newCode[idx] = char;
    });
    setCode(newCode);

    const focusIdx = Math.min(pastedData.length, 5);
    inputRefs.current[focusIdx]?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const verificationCode = code.join("");
    if (verificationCode.length !== 6) {
      toast.error("Please enter all 6 digits.");
      return;
    }

    try {
      const res = await verifyEmail(verificationCode);
      toast.success(res?.message || "Email verified successfully!");
      navigate("/");
    } catch (err) {
      toast.error(err.message);
    }
  };

  // Auto-submit when all 6 digits are filled
  useEffect(() => {
    if (code.every((digit) => digit !== "")) {
      handleSubmit({ preventDefault: () => {} });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  return (
    <div className="min-h-screen bg-cloud-tint flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-snow-white rounded-2xl shadow-lg border border-horizon-mist/60 p-8 text-center">
        {/* Icon */}
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-meadow-green/10 text-meadow-green mb-4">
          <ShieldCheck className="w-7 h-7" />
        </div>

        <h1 className="text-card-h3 text-2xl font-bold text-deep-navy">
          Verify Your Email
        </h1>
        <p className="text-caption text-mountain-slate mt-2">
          We sent a 6-digit verification code to{" "}
          <span className="font-semibold text-ink">
            {user?.email || "your email address"}
          </span>
        </p>

        {/* Error Alert */}
        {error && (
          <div className="mt-5 p-3 rounded-lg bg-alpine-blue/10 border border-alpine-blue/30 text-alpine-blue text-caption font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6">
          {/* 6-Digit Inputs */}
          <div className="flex justify-center gap-2 sm:gap-3" onPaste={handlePaste}>
            {code.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className="w-11 h-13 sm:w-12 sm:h-14 text-center text-xl font-bold font-heading text-deep-navy bg-white border-2 border-horizon-mist rounded-xl focus:outline-none focus:border-alpine-blue focus:ring-2 focus:ring-alpine-blue/20 transition"
              />
            ))}
          </div>

          <button
            type="submit"
            disabled={isLoading || code.some((d) => !d)}
            className="w-full mt-7 py-3.5 px-4 bg-alpine-blue hover:bg-royal-sky text-snow-white text-btn rounded-xl shadow-md transition flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Verifying...
              </>
            ) : (
              "Verify Email"
            )}
          </button>
        </form>

        <button
          type="button"
          onClick={() => navigate("/register")}
          className="inline-flex items-center gap-1.5 text-caption text-mountain-slate hover:text-deep-navy mt-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Register
        </button>
      </div>
    </div>
  );
};

export default VerifyEmail;
