import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  Utensils,
  Flame,
} from "lucide-react";
import { useAuthStore } from "../../store/useAuthStore";

const Login = () => {
  const navigate = useNavigate();
  const { login, isLoading, error } = useAuthStore();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (localError) setLocalError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError("");

    if (!formData.email.trim() || !formData.password) {
      setLocalError("Please enter both your email and password.");
      return;
    }

    try {
      await login({
        email: formData.email.trim(),
        password: formData.password,
      });
      navigate("/"); // Redirect after successful login
    } catch (err) {
      // Error is handled in Zustand state and caught here to prevent unhandled rejection
      setLocalError(err.message);
    }
  };

  const displayError = localError || error;

  return (
    <div className="min-h-screen flex items-center justify-center bg-cloud-tint px-4 py-12">
      <div className="w-full max-w-md bg-snow-white rounded-2xl shadow-lg border border-horizon-mist/60 overflow-hidden">
        {/* Top Brand Header */}
        <div className="bg-deep-navy px-8 py-7 text-center relative overflow-hidden">
          <div className="inline-flex items-center justify-center  mb-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-alpine-blue text-snow-white">
              <Flame className="h-6 w65 text-autumn-gold" />
            </span>
          </div>
          <h1 className="font-heading text-2xl font-bold text-snow-white tracking-tight">
            Welcome Back
          </h1>
          <p className="text-caption text-horizon-mist mt-1">
            Sign in to continue to{" "}
            <span className="text-autumn-gold font-semibold">Hunger Food</span>
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-8 space-y-5" noValidate>
          {/* Error Banner */}
          {displayError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-xl bg-alpine-blue/10 border border-alpine-blue/30 text-royal-sky text-caption"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-alpine-blue" />
              <span>{displayError}</span>
            </div>
          )}

          {/* Email Field */}
          <div>
            <label
              htmlFor="email"
              className="block text-form-label font-medium text-deep-navy mb-1.5"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-mountain-slate absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-horizon-mist text-ink text-form-input placeholder:text-mountain-slate/60 focus:outline-none focus:border-alpine-blue focus:ring-2 focus:ring-alpine-blue/20 transition"
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="password"
                className="block text-form-label font-medium text-deep-navy"
              >
                Password
              </label>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-mountain-slate absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className="w-full pl-10 pr-11 py-3 rounded-xl bg-white border border-horizon-mist text-ink text-form-input placeholder:text-mountain-slate/60 focus:outline-none focus:border-alpine-blue focus:ring-2 focus:ring-alpine-blue/20 transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-mountain-slate hover:text-deep-navy transition-colors cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 px-5 rounded-xl bg-alpine-blue hover:bg-royal-sky disabled:opacity-60 disabled:cursor-not-allowed text-snow-white text-btn uppercase tracking-wider shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>

          {/* Footer Link */}
          <p className="text-center text-caption text-mountain-slate pt-2">
            Don&apos;t have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-alpine-blue hover:text-royal-sky underline underline-offset-4 transition-colors"
            >
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
