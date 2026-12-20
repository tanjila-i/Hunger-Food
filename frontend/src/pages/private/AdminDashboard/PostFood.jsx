import React, { useState, useRef } from "react";
import toast from "react-hot-toast";
import {
  UtensilsCrossed,
  ImagePlus,
  X,
  DollarSign,
  Tag,
  FileText,
  Clock,
  Flame,
  CheckCircle2,
  Loader2,
  Sparkles,
} from "lucide-react";
import { useFoodStore } from "../../../store/useFoodStore";

const CATEGORIES = [
  "Fast Food",
  "Soup",
  "Coffee",
  "Soft Drink",
  "Main Course",
  "Dessert",
];

const PostFood = () => {
  const { createFood, isSubmitting } = useFoodStore();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    category: "Fast Food",
    description: "",
    prepTime: "",
    calories: "",
    isAvailable: true,
    isFeatured: false,
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const processImageFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload a valid image file (PNG, JPG, WEBP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be under 5MB.");
      return;
    }
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleImageChange = (e) => {
    processImageFile(e.target.files?.[0]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    processImageFile(e.dataTransfer.files?.[0]);
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      price: "",
      category: "Fast Food",
      description: "",
      prepTime: "",
      calories: "",
      isAvailable: true,
      isFeatured: false,
    });
    removeImage();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      return toast.error("Food name is required.");
    }
    if (!formData.price || Number(formData.price) <= 0) {
      return toast.error("Please enter a valid price.");
    }
    if (!imageFile) {
      return toast.error("Please upload a food image.");
    }

    try {
      const payload = new FormData();
      payload.append("name", formData.name.trim());
      payload.append("price", String(Number(formData.price)));
      payload.append("category", formData.category);
      payload.append("description", formData.description.trim());
      payload.append("isAvailable", String(formData.isAvailable));
      payload.append("isFeatured", String(formData.isFeatured));

      if (formData.prepTime.trim()) {
        payload.append("prepTime", formData.prepTime.trim());
      }
      if (formData.calories !== "") {
        payload.append("calories", String(Number(formData.calories)));
      }
      payload.append("image", imageFile); // Must match Multer field name

      const res = await createFood(payload);

      toast.success(res?.message || "Food item added to the menu!");
      resetForm();
    } catch (err) {
      toast.error(err?.message || "Could not create food item.");
    }
  };
  return (
    <section className="min-h-screen bg-snow-white px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-5xl">
        {/* Page Header */}
        <div className="mb-8 flex flex-col gap-2 border-b border-horizon-mist pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-badge inline-flex items-center gap-1.5 rounded-full bg-cloud-tint px-3 py-1.5 text-alpine-blue">
              <UtensilsCrossed className="h-3.5 w-3.5" /> Admin Menu Manager
            </span>
            <h1 className="text-section-h2 mt-2">Add New Food Item</h1>
            <p className="text-caption mt-1 text-mountain-slate">
              Publish a new dish or beverage with pricing, category, and photo.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-8 lg:grid-cols-12"
        >
          {/* Left Column: Image Upload + Live Card Preview */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-horizon-mist bg-white p-5 shadow-sm">
              <label className="text-form-label mb-2 block font-semibold text-deep-navy">
                Dish Photo <span className="text-alpine-blue">*</span>
              </label>

              {!imagePreview ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`flex h-64 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
                    isDragging
                      ? "border-alpine-blue bg-cloud-tint"
                      : "border-horizon-mist bg-snow-white hover:border-alpine-blue/60 hover:bg-cloud-tint/50"
                  }`}
                >
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-cloud-tint text-alpine-blue">
                    <ImagePlus className="h-6 w-6" />
                  </div>
                  <p className="text-btn text-deep-navy">
                    Click to upload or drag & drop
                  </p>
                  <p className="text-caption mt-1 text-mountain-slate">
                    PNG, JPG, or WEBP (Max 5MB)
                  </p>
                </div>
              ) : (
                <div className="relative h-64 overflow-hidden rounded-xl border border-horizon-mist">
                  <img
                    src={imagePreview}
                    alt="Food preview"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={removeImage}
                    aria-label="Remove image"
                    className="absolute top-3 right-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-deep-navy/80 text-snow-white transition hover:bg-alpine-blue"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </div>

            {/* Live Card Preview */}
            <div className="rounded-2xl border border-horizon-mist bg-cloud-tint/60 p-5">
              <p className="text-badge mb-3 uppercase tracking-wider text-mountain-slate">
                Live Menu Card Preview
              </p>
              <div className="overflow-hidden rounded-xl border border-horizon-mist bg-white shadow-sm">
                <div className="relative h-40 w-full bg-horizon-mist/30">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-mountain-slate">
                      <UtensilsCrossed className="h-8 w-8 opacity-40" />
                    </div>
                  )}

                  <span
                    className={`text-badge absolute top-3 left-3 rounded-full px-2.5 py-1 text-white ${
                      formData.isAvailable
                        ? "bg-meadow-green"
                        : "bg-mountain-slate"
                    }`}
                  >
                    {formData.isAvailable ? "Available" : "Sold Out"}
                  </span>

                  {formData.isFeatured && (
                    <span className="text-badge absolute top-3 right-3 rounded-full bg-autumn-gold px-2.5 py-1 text-deep-navy">
                      Hot Deal
                    </span>
                  )}
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-caption font-medium text-lake-teal">
                        {formData.category}
                      </span>
                      <h3 className="text-card-h3 line-clamp-1">
                        {formData.name || "Untitled Food Item"}
                      </h3>
                    </div>
                    <span className="text-card-price text-alpine-blue">
                      $
                      {formData.price
                        ? Number(formData.price).toFixed(2)
                        : "0.00"}
                    </span>
                  </div>
                  <p className="text-caption mt-2 line-clamp-2 text-mountain-slate">
                    {formData.description ||
                      "Your dish description will appear here for customers."}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Form Details */}
          <div className="rounded-2xl border border-horizon-mist bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
            <div className="space-y-5">
              {/* Food Name */}
              <div>
                <label
                  htmlFor="name"
                  className="text-form-label mb-1.5 block font-semibold text-deep-navy"
                >
                  Food Name <span className="text-alpine-blue">*</span>
                </label>
                <div className="relative">
                  <UtensilsCrossed className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-mountain-slate" />
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g., Double Smash Cheese Burger"
                    className="text-form-input w-full rounded-xl border border-horizon-mist bg-snow-white py-2.5 pr-4 pl-10 text-ink outline-none transition focus:border-alpine-blue focus:ring-2 focus:ring-alpine-blue/20"
                  />
                </div>
              </div>

              {/* Price & Category Row */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* Price */}
                <div>
                  <label
                    htmlFor="price"
                    className="text-form-label mb-1.5 block font-semibold text-deep-navy"
                  >
                    Price ($) <span className="text-alpine-blue">*</span>
                  </label>
                  <div className="relative">
                    <DollarSign className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-mountain-slate" />
                    <input
                      id="price"
                      name="price"
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={formData.price}
                      onChange={handleChange}
                      placeholder="12.99"
                      className="text-form-input w-full rounded-xl border border-horizon-mist bg-snow-white py-2.5 pr-4 pl-10 text-ink outline-none transition focus:border-alpine-blue focus:ring-2 focus:ring-alpine-blue/20"
                    />
                  </div>
                </div>

                {/* Category */}
                <div>
                  <label
                    htmlFor="category"
                    className="text-form-label mb-1.5 block font-semibold text-deep-navy"
                  >
                    Category <span className="text-alpine-blue">*</span>
                  </label>
                  <div className="relative">
                    <Tag className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-mountain-slate" />
                    <select
                      id="category"
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className="text-form-input w-full cursor-pointer rounded-xl border border-horizon-mist bg-snow-white py-2.5 pr-4 pl-10 text-ink outline-none transition focus:border-alpine-blue focus:ring-2 focus:ring-alpine-blue/20"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Prep Time & Calories Row */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* Prep Time */}
                <div>
                  <label
                    htmlFor="prepTime"
                    className="text-form-label mb-1.5 block font-semibold text-deep-navy"
                  >
                    Prep Time{" "}
                    <span className="text-caption text-mountain-slate">
                      (Optional)
                    </span>
                  </label>
                  <div className="relative">
                    <Clock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-mountain-slate" />
                    <input
                      id="prepTime"
                      name="prepTime"
                      type="text"
                      value={formData.prepTime}
                      onChange={handleChange}
                      placeholder="e.g., 15-20 mins"
                      className="text-form-input w-full rounded-xl border border-horizon-mist bg-snow-white py-2.5 pr-4 pl-10 text-ink outline-none transition focus:border-alpine-blue focus:ring-2 focus:ring-alpine-blue/20"
                    />
                  </div>
                </div>

                {/* Calories */}
                <div>
                  <label
                    htmlFor="calories"
                    className="text-form-label mb-1.5 block font-semibold text-deep-navy"
                  >
                    Calories{" "}
                    <span className="text-caption text-mountain-slate">
                      (Optional)
                    </span>
                  </label>
                  <div className="relative">
                    <Flame className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-mountain-slate" />
                    <input
                      id="calories"
                      name="calories"
                      type="number"
                      min="0"
                      value={formData.calories}
                      onChange={handleChange}
                      placeholder="e.g., 650"
                      className="text-form-input w-full rounded-xl border border-horizon-mist bg-snow-white py-2.5 pr-4 pl-10 text-ink outline-none transition focus:border-alpine-blue focus:ring-2 focus:ring-alpine-blue/20"
                    />
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <label
                  htmlFor="description"
                  className="text-form-label mb-1.5 block font-semibold text-deep-navy"
                >
                  Description
                </label>
                <div className="relative">
                  <FileText className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-mountain-slate" />
                  <textarea
                    id="description"
                    name="description"
                    rows={4}
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Describe ingredients, flavors, portion size, or allergens..."
                    className="text-form-input w-full rounded-xl border border-horizon-mist bg-snow-white py-2.5 pr-4 pl-10 text-ink outline-none transition focus:border-alpine-blue focus:ring-2 focus:ring-alpine-blue/20"
                  />
                </div>
              </div>

              {/* Status Toggles (Available & Featured) */}
              <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-horizon-mist bg-snow-white p-3.5 transition hover:border-meadow-green/60">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-5 w-5 text-meadow-green" />
                    <div>
                      <p className="text-form-label font-semibold text-deep-navy">
                        In Stock
                      </p>
                      <p className="text-caption text-mountain-slate">
                        Available to order now
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    name="isAvailable"
                    checked={formData.isAvailable}
                    onChange={handleChange}
                    className="h-4 w-4 accent-meadow-green"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-horizon-mist bg-snow-white p-3.5 transition hover:border-autumn-gold">
                  <div className="flex items-center gap-2.5">
                    <Sparkles className="h-5 w-5 text-autumn-gold" />
                    <div>
                      <p className="text-form-label font-semibold text-deep-navy">
                        Hot Deal
                      </p>
                      <p className="text-caption text-mountain-slate">
                        Highlight on featured menu
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    name="isFeatured"
                    checked={formData.isFeatured}
                    onChange={handleChange}
                    className="h-4 w-4 accent-alpine-blue"
                  />
                </label>
              </div>
            </div>

            {/* Form Action Buttons */}
            <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-horizon-mist pt-6">
              <button
                type="button"
                onClick={resetForm}
                disabled={isSubmitting}
                className="text-btn cursor-pointer rounded-xl border border-horizon-mist bg-white px-5 py-3 text-mountain-slate transition hover:bg-cloud-tint hover:text-deep-navy disabled:cursor-not-allowed disabled:opacity-50"
              >
                Reset Form
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="text-btn inline-flex cursor-pointer items-center gap-2 rounded-xl bg-alpine-blue px-6 py-3 text-snow-white shadow-sm transition hover:bg-royal-sky disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <UtensilsCrossed className="h-4 w-4" />
                    Publish Food Item
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
};

export default PostFood;
