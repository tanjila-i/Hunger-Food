import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Star,
  Clock,
  Plus,
  Minus,
  ShoppingBag,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import { useFoodStore } from "../../store/useFoodStore";

const API_BASE_URL = import.meta.env.VITE_API_URL || "https://hunger-food-au2j.onrender.com";
const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80";

const resolveFoodImage = (imageField) => {
  if (!imageField) return FALLBACK_IMAGE;
  const rawPath =
    typeof imageField === "string"
      ? imageField
      : imageField?.url || imageField?.secure_url || "";
  if (!rawPath) return FALLBACK_IMAGE;
  if (
    rawPath.startsWith("http://") ||
    rawPath.startsWith("https://") ||
    rawPath.startsWith("data:")
  ) {
    return rawPath;
  }
  const normalizedPath = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
  return `${API_BASE_URL}${normalizedPath}`;
};

const FoodInfo = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { selectedFood, isLoading, error, getSingleFood } = useFoodStore();

  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (id) {
      getSingleFood(id).catch(() => {});
    }
  }, [id, getSingleFood]);

  const handleOrderNow = () => {
    if (!selectedFood || selectedFood.isAvailable === false) return;

    const targetId = selectedFood._id || id;
    const unitPrice = Number(selectedFood.price || 0);

    toast.success(`Proceeding with ${quantity}x ${selectedFood.name}`, {
      style: {
        background: "#1e1c1b",
        color: "#faf9f8",
        fontFamily: "var(--font-body)",
      },
      iconTheme: {
        primary: "#f6a61c",
        secondary: "#1e1c1b",
      },
    });

    // Navigate to /orders/:id and pass selected food + quantity via router state
    navigate(`/orders/${targetId}`, {
      state: {
        food: selectedFood,
        quantity,
        subtotal: Number((unitPrice * quantity).toFixed(2)),
      },
    });
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-8">
        <div className="grid animate-pulse grid-cols-1 gap-8 md:grid-cols-2">
          <div className="h-80 rounded-2xl bg-horizon-mist/40 md:h-96" />
          <div className="space-y-4 py-4">
            <div className="h-6 w-28 rounded-full bg-horizon-mist/50" />
            <div className="h-10 w-3/4 rounded bg-horizon-mist/60" />
            <div className="h-20 w-full rounded bg-horizon-mist/40" />
            <div className="h-12 w-40 rounded-xl bg-horizon-mist/50" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !selectedFood) {
    return (
      <div className="mx-auto my-16 flex max-w-md flex-col items-center rounded-2xl border border-horizon-mist bg-cloud-tint p-8 text-center">
        <AlertCircle className="mb-3 h-10 w-10 text-alpine-blue" />
        <h2 className="text-card-h3 mb-2">Dish Not Found</h2>
        <p className="text-body mb-6 text-mountain-slate">
          {error || "We couldn't load details for this menu item."}
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="text-btn cursor-pointer rounded-xl border border-horizon-mist bg-snow-white px-4 py-2.5 text-deep-navy hover:border-alpine-blue"
          >
            Go Back
          </button>
          <button
            type="button"
            onClick={() => getSingleFood(id)}
            className="text-btn inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-alpine-blue px-4 py-2.5 text-snow-white hover:bg-royal-sky"
          >
            <RefreshCw className="h-4 w-4" /> Retry
          </button>
        </div>
      </div>
    );
  }

  const isUnavailable = selectedFood.isAvailable === false;

  return (
    <div className="min-h-screen bg-snow-white px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Back Button */}
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="text-btn mb-6 inline-flex cursor-pointer items-center gap-2 text-mountain-slate transition hover:text-alpine-blue"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Menu
        </button>

        <div className="grid grid-cols-1 gap-8 rounded-3xl border border-horizon-mist/60 bg-snow-white p-6 shadow-sm md:grid-cols-2 md:p-8">
          {/* Food Image */}
          <div className="relative h-72 overflow-hidden rounded-2xl bg-cloud-tint sm:h-96">
            <img
              src={resolveFoodImage(
                selectedFood.image || selectedFood.images?.[0],
              )}
              alt={selectedFood.name}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = FALLBACK_IMAGE;
              }}
              className="h-full w-full object-cover"
            />
            {isUnavailable && (
              <div className="absolute inset-0 flex items-center justify-center bg-deep-navy/60 backdrop-blur-xs">
                <span className="rounded-full bg-snow-white px-4 py-1.5 text-sm font-bold text-deep-navy">
                  Out of Stock
                </span>
              </div>
            )}
          </div>

          {/* Food Details */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="text-badge rounded-full bg-alpine-blue/10 px-3 py-1.5 text-alpine-blue uppercase">
                  {selectedFood.category || "Fast Food"}
                </span>
                {selectedFood.subCategory && (
                  <span className="text-badge rounded-full bg-cloud-tint px-3 py-1.5 text-deep-navy">
                    {selectedFood.subCategory}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 rounded-full bg-deep-navy px-2.5 py-1 text-xs font-semibold text-snow-white">
                  <Star className="h-3.5 w-3.5 fill-autumn-gold text-autumn-gold" />
                  {Number(selectedFood.rating || 4.8).toFixed(1)}
                </span>
              </div>

              <h1 className="text-section-h2 mb-3">{selectedFood.name}</h1>

              <p className="text-body mb-6 text-mountain-slate">
                {selectedFood.description ||
                  "Freshly prepared to order with quality ingredients and house spices."}
              </p>

              <div className="text-caption mb-6 flex items-center gap-4 text-mountain-slate">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-lake-teal" />
                  Prep time: {selectedFood.prepTime || "15 mins"}
                </span>
              </div>
            </div>

            {/* Price & Quantity Actions */}
            <div className="border-t border-horizon-mist/60 pt-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <span className="text-caption block text-mountain-slate">
                    Total Price
                  </span>
                  <span className="text-card-price text-deep-navy">
                    ${(Number(selectedFood.price || 0) * quantity).toFixed(2)}
                  </span>
                </div>

                {/* Quantity Selector */}
                <div className="flex items-center gap-3 rounded-xl border border-horizon-mist bg-cloud-tint px-3 py-1.5">
                  <button
                    type="button"
                    disabled={quantity <= 1 || isUnavailable}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="cursor-pointer p-1 text-deep-navy disabled:opacity-40"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-6 text-center font-heading font-bold text-deep-navy">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={isUnavailable}
                    onClick={() => setQuantity((q) => q + 1)}
                    className="cursor-pointer p-1 text-deep-navy disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                disabled={isUnavailable}
                onClick={handleOrderNow}
                className={`text-btn flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-4 transition ${
                  isUnavailable
                    ? "cursor-not-allowed bg-horizon-mist text-mountain-slate"
                    : "bg-alpine-blue text-snow-white hover:bg-royal-sky"
                }`}
              >
                <ShoppingBag className="h-5 w-5" />
                {isUnavailable ? "Out of Stock" : "Order Now"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FoodInfo;
