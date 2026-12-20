import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Star,
  Plus,
  Check,
  Clock,
  AlertCircle,
  RefreshCw,
  UtensilsCrossed,
} from "lucide-react";
import toast from "react-hot-toast";
import { useFoodStore } from "../store/useFoodStore";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const FALLBACK_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#fdf3e7"/>
      <circle cx="400" cy="270" r="95" fill="#d6c7c2" opacity="0.5"/>
      <text x="400" y="410" font-family="sans-serif" font-size="26" font-weight="600" fill="#6e6562" text-anchor="middle">
        Fresh Dish Image Unavailable
      </text>
    </svg>`,
  );

// Resolves string URLs, Cloudinary objects ({ url / secure_url }), arrays, or local /uploads paths
export const resolveFoodImage = (item) => {
  const rawImage =
    typeof item?.image === "string"
      ? item.image
      : item?.image?.url ||
        item?.image?.secure_url ||
        (typeof item?.images?.[0] === "string"
          ? item.images[0]
          : item?.images?.[0]?.url || item?.images?.[0]?.secure_url) ||
        item?.imageUrl ||
        item?.photo;

  if (!rawImage || typeof rawImage !== "string") {
    return FALLBACK_IMAGE;
  }

  if (
    rawImage.startsWith("http://") ||
    rawImage.startsWith("https://") ||
    rawImage.startsWith("data:")
  ) {
    return rawImage;
  }

  const normalizedPath = rawImage.startsWith("/") ? rawImage : `/${rawImage}`;
  return `${API_BASE_URL}${normalizedPath}`;
};

const AllFoodSection = () => {
  const navigate = useNavigate();
  const { foods, isLoading, error, getAllFoods } = useFoodStore();
  const [addedItems, setAddedItems] = useState({});

  useEffect(() => {
    getAllFoods({ limit: 10, page: 1 }).catch(() => {
      // Error state is already stored in useFoodStore
    });
  }, [getAllFoods]);

  const handleCardClick = (itemId) => {
    if (!itemId) return;
    navigate(`/food-info/${itemId}`);
  };

  const handleAddToCart = (e, item) => {
    // Prevent card click navigation when clicking the Add button
    e.stopPropagation();

    const itemId = item._id || item.id;
    setAddedItems((prev) => ({ ...prev, [itemId]: true }));

    toast.success(`${item.name} added to your order!`, {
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

    setTimeout(() => {
      setAddedItems((prev) => ({ ...prev, [itemId]: false }));
    }, 1400);
  };

  const displayedFoods = Array.isArray(foods) ? foods.slice(0, 10) : [];

  return (
    <section className="bg-cloud-tint py-14 px-4 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="text-badge mb-3 inline-block rounded-full bg-alpine-blue/10 px-3 py-1.5 uppercase tracking-wider text-alpine-blue">
              Freshly Prepared
            </span>
            <h2 className="text-section-h2">Our Signature Menu</h2>
          </div>
          <p className="text-body max-w-md text-mountain-slate">
            Explore 10 chef-crafted favorites—from sizzling burgers and hearty
            soups to artisan coffee and chilled refreshers.
          </p>
        </div>

        {/* Loading Skeleton State (10 Cards) */}
        {isLoading && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 10 }).map((_, index) => (
              <div
                key={index}
                className="flex flex-col overflow-hidden rounded-2xl border border-horizon-mist/70 bg-snow-white shadow-sm animate-pulse"
              >
                <div className="h-52 w-full bg-horizon-mist/40" />
                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-3 flex justify-between">
                    <div className="h-3.5 w-20 rounded bg-horizon-mist/50" />
                    <div className="h-3.5 w-14 rounded bg-horizon-mist/50" />
                  </div>
                  <div className="mb-2 h-6 w-3/4 rounded bg-horizon-mist/60" />
                  <div className="mb-1.5 h-3.5 w-full rounded bg-horizon-mist/40" />
                  <div className="mb-5 h-3.5 w-2/3 rounded bg-horizon-mist/40" />
                  <div className="mt-auto flex items-center justify-between border-t border-horizon-mist/50 pt-4">
                    <div className="h-7 w-16 rounded bg-horizon-mist/60" />
                    <div className="h-10 w-28 rounded-xl bg-horizon-mist/60" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-alpine-blue/30 bg-snow-white px-6 py-14 text-center shadow-sm">
            <AlertCircle className="mb-3 h-10 w-10 text-alpine-blue" />
            <h3 className="text-card-h3 mb-1 text-deep-navy">
              Unable to Load Menu
            </h3>
            <p className="text-body mb-6 max-w-md text-mountain-slate">
              {error}
            </p>
            <button
              type="button"
              onClick={() => getAllFoods({ limit: 10, page: 1 })}
              className="text-btn inline-flex cursor-pointer items-center gap-2 rounded-xl bg-alpine-blue px-5 py-3 text-snow-white transition hover:bg-royal-sky"
            >
              <RefreshCw className="h-4 w-4" /> Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && displayedFoods.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-horizon-mist/70 bg-snow-white px-6 py-14 text-center shadow-sm">
            <UtensilsCrossed className="mb-3 h-10 w-10 text-mountain-slate" />
            <h3 className="text-card-h3 mb-1 text-deep-navy">
              No Dishes Available Yet
            </h3>
            <p className="text-body text-mountain-slate">
              Check back soon for freshly prepared items on our menu.
            </p>
          </div>
        )}

        {/* 10 Food Cards Grid */}
        {!isLoading && !error && displayedFoods.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {displayedFoods.map((item) => {
              const itemId = item._id || item.id;
              const isAdded = !!addedItems[itemId];
              const isAvailable = item.isAvailable !== false;

              const badgeText =
                item.badge || (isAvailable ? "Available" : "Sold Out");
              const badgeStyle =
                item.badgeColor ||
                (isAvailable
                  ? "bg-meadow-green text-snow-white"
                  : "bg-mountain-slate text-snow-white");

              return (
                <article
                  key={itemId}
                  onClick={() => handleCardClick(itemId)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleCardClick(itemId);
                    }
                  }}
                  className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-horizon-mist/70 bg-snow-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-alpine-blue/40 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-alpine-blue"
                >
                  {/* Image Wrapper */}
                  <div className="relative h-52 overflow-hidden bg-deep-navy/5">
                    <img
                      src={resolveFoodImage(item)}
                      alt={item.name}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }}
                      className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                        !isAvailable ? "grayscale opacity-75" : ""
                      }`}
                    />

                    {/* Top-Left Status Badge */}
                    <span
                      className={`text-badge absolute top-3 left-3 rounded-full px-3 py-1.5 shadow-sm ${badgeStyle}`}
                    >
                      {badgeText}
                    </span>

                    {/* Top-Right Rating Pill */}
                    <div className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-deep-navy/85 px-2.5 py-1 text-snow-white backdrop-blur-xs">
                      <Star className="h-3.5 w-3.5 fill-autumn-gold text-autumn-gold" />
                      <span className="text-caption font-semibold leading-none">
                        {Number(item.rating ?? 4.8).toFixed(1)}
                      </span>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="flex flex-1 flex-col p-5">
                    {/* Category & Prep Time */}
                    <div className="text-caption mb-1.5 flex items-center justify-between text-mountain-slate">
                      <span className="font-semibold uppercase tracking-wide text-lake-teal">
                        {item.category || "Signature"}
                        {item.category || "Signature"}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {item.prepTime || item.volume || "15 min"}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="text-card-h3 mb-2 transition-colors group-hover:text-alpine-blue">
                      {item.name}
                    </h3>

                    {/* Description */}
                    <p className="text-caption mb-5 line-clamp-2 flex-1 text-mountain-slate">
                      {item.description ||
                        "Freshly prepared with premium ingredients and house spices."}
                    </p>

                    {/* Footer: Price & Add Button */}
                    <div className="flex items-center justify-between gap-3 border-t border-horizon-mist/50 pt-4">
                      <div>
                        <span className="text-caption mb-1 block leading-none text-mountain-slate">
                          Price
                        </span>
                        <span className="text-card-price text-deep-navy">
                          ${Number(item.price || 0).toFixed(2)}
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={!isAvailable}
                        onClick={(e) => handleAddToCart(e, item)}
                        className={`text-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-3 transition-all duration-200 ${
                          !isAvailable
                            ? "cursor-not-allowed bg-horizon-mist text-mountain-slate"
                            : isAdded
                              ? "cursor-pointer bg-meadow-green text-snow-white"
                              : "cursor-pointer bg-alpine-blue text-snow-white hover:bg-royal-sky active:scale-95"
                        }`}
                      >
                        {!isAvailable ? (
                          "Sold Out"
                        ) : isAdded ? (
                          <>
                            <Check className="h-4 w-4" /> Added
                          </>
                        ) : (
                          <>
                            <Plus className="h-4 w-4" /> Add
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default AllFoodSection;
