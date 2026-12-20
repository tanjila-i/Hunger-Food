import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Lock,
  Image as ImageIcon,
  Loader2,
  Eye,
  EyeOff,
  Utensils,
  Flame,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuthStore } from "../../store/useAuthStore";

const Register = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);

  const { register, isLoading, error, clearError } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    clearError();
  }, [clearError]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await register(formData);
      toast.success(
        res?.message || "Account created! Check your email for the code.",
      );
      navigate("/verify-email");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-cloud-tint flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-snow-white rounded-2xl shadow-lg border border-horizon-mist/60 p-8">
        {/* Header / Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center  mb-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-alpine-blue text-snow-white">
              <Flame className="h-6 w65 text-autumn-gold" />
            </span>
          </div>
          <h1 className="text-card-h3 text-2xl font-bold text-deep-navy">
            Create an Account
          </h1>
          <p className="text-caption text-mountain-slate mt-1">
            Join{" "}
            <span className="font-semibold text-alpine-blue">Hunger Food</span>{" "}
            to order fresh meals fast
          </p>
        </div>

        {/* Store Error Alert */}
        {error && (
          <div className="mb-5 p-3 rounded-lg bg-alpine-blue/10 border border-alpine-blue/30 text-alpine-blue text-caption font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name */}
          <div>
            <label className="block text-form-label font-medium text-ink mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <User className="w-5 h-5 text-mountain-slate absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                className="w-full pl-11 pr-4 py-2.5 bg-white border border-horizon-mist rounded-xl text-form-input text-ink placeholder:text-mountain-slate/60 focus:outline-none focus:border-alpine-blue focus:ring-2 focus:ring-alpine-blue/20 transition"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-form-label font-medium text-ink mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-5 h-5 text-mountain-slate absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="w-full pl-11 pr-4 py-2.5 bg-white border border-horizon-mist rounded-xl text-form-input text-ink placeholder:text-mountain-slate/60 focus:outline-none focus:border-alpine-blue focus:ring-2 focus:ring-alpine-blue/20 transition"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-form-label font-medium text-ink mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 text-mountain-slate absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                minLength={6}
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full pl-11 pr-11 py-2.5 bg-white border border-horizon-mist rounded-xl text-form-input text-ink placeholder:text-mountain-slate/60 focus:outline-none focus:border-alpine-blue focus:ring-2 focus:ring-alpine-blue/20 transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-mountain-slate hover:text-ink"
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-2 py-3.5 px-4 bg-alpine-blue hover:bg-royal-sky text-snow-white text-btn rounded-xl shadow-md transition flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Creating Account...
              </>
            ) : (
              "Sign Up"
            )}
          </button>
        </form>

        {/* Footer Link */}
        <p className="text-center text-caption text-mountain-slate mt-6">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-alpine-blue hover:text-royal-sky underline underline-offset-4"
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
