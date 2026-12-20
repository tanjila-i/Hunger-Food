import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  RefreshCw,
  CupSoda,
  Star,
  Plus,
  Check,
  Clock,
} from "lucide-react";
import toast from "react-hot-toast";
import { useFoodStore } from "../store/useFoodStore";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const FALLBACK_DRINK_IMAGE =
  "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=600&auto=format&fit=crop&q=60";

const resolveDrinkImage = (drink) => {
  const rawImage =
    drink?.image?.url ||
    drink?.image ||
    drink?.imageUrl ||
    drink?.photo ||
    drink?.thumbnail ||
    (Array.isArray(drink?.images)
      ? drink.images[0]?.url || drink.images[0]
      : null);

  if (!rawImage || typeof rawImage !== "string") {
    return FALLBACK_DRINK_IMAGE;
  }

  if (
    rawImage.startsWith("http://") ||
    rawImage.startsWith("https://") ||
    rawImage.startsWith("data:image/")
  ) {
    return rawImage;
  }

  const normalizedPath = rawImage.startsWith("/") ? rawImage : `/${rawImage}`;
  return `${API_BASE_URL}${normalizedPath}`;
};

const DrinkSection = () => {
  const navigate = useNavigate();
  const { foods, isLoading, error, getAllFoods } = useFoodStore();
  const [activeFilter, setActiveFilter] = useState("All");
  const [addedIds, setAddedIds] = useState([]);

  useEffect(() => {
    getAllFoods({ limit: 50, page: 1 }).catch(() => {});
  }, [getAllFoods]);

  const drinksData = useMemo(() => {
    if (!Array.isArray(foods)) return [];

    const coffees = foods.filter(
      (item) => item.category?.toLowerCase().trim() === "coffee",
    );
    const softDrinks = foods.filter((item) => {
      const cat = item.category?.toLowerCase().trim();
      return cat === "soft drink" || cat === "soft drinks";
    });

    if (activeFilter === "Coffee") return coffees.slice(0, 4);
    if (activeFilter === "Soft Drink") return softDrinks.slice(0, 4);

    const combined = [...coffees.slice(0, 2), ...softDrinks.slice(0, 2)];
    if (combined.length < 4) {
      const remaining = [...coffees.slice(2), ...softDrinks.slice(2)];
      return [...combined, ...remaining].slice(0, 4);
    }

    return combined;
  }, [foods, activeFilter]);

  const counts = useMemo(() => {
    if (!Array.isArray(foods)) return { all: 0, coffee: 0, softDrink: 0 };

    const coffeeCount = Math.min(
      4,
      foods.filter((i) => i.category?.toLowerCase().trim() === "coffee").length,
    );
    const softDrinkCount = Math.min(
      4,
      foods.filter((i) => {
        const cat = i.category?.toLowerCase().trim();
        return cat === "soft drink" || cat === "soft drinks";
      }).length,
    );

    return {
      all: Math.min(4, coffeeCount + softDrinkCount),
      coffee: coffeeCount,
      softDrink: softDrinkCount,
    };
  }, [foods]);

  const handleAddToCart = (e, drink) => {
    e.stopPropagation(); // Prevent navigating to /food-info/:id when clicking Add
    const id = drink._id || drink.id;
    setAddedIds((prev) => [...prev, id]);

    toast.success(`${drink.name} added to your order!`, {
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
      setAddedIds((prev) => prev.filter((item) => item !== id));
    }, 1200);
  };

  return (
    <section className="bg-cloud-tint py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="inline-block text-badge uppercase tracking-wider px-3 py-1.5 rounded-full bg-alpine-blue/10 text-alpine-blue mb-3">
              Hunger Food Beverage Bar
            </span>
            <h2 className="text-section-h2">Coffee &amp; Soft Drinks</h2>
            <p className="text-body text-mountain-slate mt-2 max-w-xl">
              Freshly brewed specialty coffees and ice-cold sparkling refreshers
              crafted to pair with every meal.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2 bg-snow-white p-1.5 rounded-full border border-horizon-mist self-start md:self-auto">
            {["All", "Coffee", "Soft Drink"].map((tab) => {
              const isActive = activeFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveFilter(tab)}
                  className={`text-btn px-5 py-2.5 rounded-full transition-all cursor-pointer ${
                    isActive
                      ? "bg-alpine-blue text-snow-white shadow-sm"
                      : "text-mountain-slate hover:text-deep-navy"
                  }`}
                >
                  {tab === "All"
                    ? `All (${counts.all})`
                    : tab === "Coffee"
                      ? `Coffee (${counts.coffee})`
                      : `Soft Drinks (${counts.softDrink})`}
                </button>
              );
            })}
          </div>
        </div>

        {/* Loading Skeleton State */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="bg-snow-white rounded-2xl border border-horizon-mist/80 overflow-hidden shadow-sm animate-pulse flex flex-col"
              >
                <div className="h-52 w-full bg-horizon-mist/40" />
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex justify-between mb-3">
                    <div className="h-3 w-16 rounded bg-horizon-mist/50" />
                    <div className="h-3 w-12 rounded bg-horizon-mist/50" />
                  </div>
                  <div className="h-6 w-3/4 rounded bg-horizon-mist/60 mb-2" />
                  <div className="h-3.5 w-full rounded bg-horizon-mist/40 mb-1.5" />
                  <div className="h-3.5 w-2/3 rounded bg-horizon-mist/40 mb-4" />
                  <div className="mt-auto pt-4 border-t border-horizon-mist/60 flex items-center justify-between">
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
          <div className="flex flex-col items-center justify-center rounded-2xl border border-alpine-blue/30 bg-snow-white px-6 py-12 text-center shadow-sm">
            <AlertCircle className="mb-3 h-10 w-10 text-alpine-blue" />
            <h3 className="text-card-h3 mb-1 text-deep-navy">
              Unable to Load Beverages
            </h3>
            <p className="text-body mb-6 max-w-md text-mountain-slate">
              {error}
            </p>
            <button
              type="button"
              onClick={() => getAllFoods({ limit: 50, page: 1 })}
              className="text-btn inline-flex cursor-pointer items-center gap-2 rounded-xl bg-alpine-blue px-5 py-3 text-snow-white transition hover:bg-royal-sky"
            >
              <RefreshCw className="h-4 w-4" /> Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && drinksData.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-horizon-mist/80 bg-snow-white px-6 py-12 text-center shadow-sm">
            <CupSoda className="mb-3 h-10 w-10 text-mountain-slate" />
            <h3 className="text-card-h3 mb-1 text-deep-navy">
              No Drinks Available Yet
            </h3>
            <p className="text-body text-mountain-slate">
              Check back soon for freshly brewed coffees and chilled soft
              drinks.
            </p>
          </div>
        )}

        {/* 4 Cards Responsive Grid */}
        {!isLoading && !error && drinksData.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {drinksData.map((drink) => {
              const drinkId = drink._id || drink.id;
              const isAdded = addedIds.includes(drinkId);
              const isAvailable = drink.isAvailable !== false;
              const badgeText =
                drink.badge || (isAvailable ? "Fresh" : "Sold Out");
              const badgeColor =
                drink.badgeColor ||
                (isAvailable
                  ? "bg-meadow-green text-snow-white"
                  : "bg-mountain-slate text-snow-white");

              const savedImage = resolveDrinkImage(drink);
              const price = Number(drink.price || 0).toFixed(2);
              const rating = drink.rating ?? 4.8;
              const prepTime = drink.prepTime || "5–10 min";

              return (
                <article
                  key={drinkId}
                  role="button"
                  tabIndex={0}
                  onClick={() => navigate(`/food-info/${drinkId}`)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      navigate(`/food-info/${drinkId}`);
                    }
                  }}
                  className="group cursor-pointer bg-snow-white rounded-2xl border border-horizon-mist/80 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col focus:outline-none focus:ring-2 focus:ring-alpine-blue"
                >
                  {/* Image Wrapper */}
                  {/* Image Wrapper */}
                  <div className="relative h-52 w-full overflow-hidden bg-horizon-mist/30">
                    <img
                      src={savedImage}
                      alt={drink.name}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = FALLBACK_DRINK_IMAGE;
                      }}
                      className={`h-full w-full object-cover group-hover:scale-105 transition-transform duration-500 ${
                        !isAvailable ? "grayscale opacity-75" : ""
                      }`}
                    />

                    {/* Top-Left Status Badge */}
                    <span
                      className={`text-badge absolute top-3 left-3 px-3 py-1.5 rounded-full shadow-sm ${badgeColor}`}
                    >
                      {badgeText}
                    </span>

                    {/* Top-Right Rating Pill */}
                    <div className="absolute top-3 right-3 flex items-center gap-1 bg-snow-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full shadow-sm">
                      <Star className="w-3.5 h-3.5 fill-autumn-gold text-autumn-gold" />
                      <span className="text-xs font-semibold text-deep-navy">
                        {Number(rating).toFixed(1)}
                      </span>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-5 flex-1 flex flex-col">
                    {/* Meta Row: Category & Prep Time */}
                    <div className="flex items-center justify-between text-xs text-mountain-slate mb-2">
                      <span className="uppercase tracking-wider font-medium text-alpine-blue">
                        {drink.category || "Beverage"}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {drink.volume || prepTime}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="text-card-h3 text-deep-navy mb-1.5 line-clamp-1 group-hover:text-alpine-blue transition-colors">
                      {drink.name}
                    </h3>

                    {/* Description */}
                    <p className="text-body text-mountain-slate text-sm line-clamp-2 mb-4">
                      {drink.description ||
                        "Crafted fresh to order for a smooth, refreshing taste."}
                    </p>

                    {/* Price & Add Button Footer */}
                    <div className="mt-auto pt-4 border-t border-horizon-mist/60 flex items-center justify-between gap-3">
                      <div>
                        <span className="block text-[11px] uppercase tracking-wider text-mountain-slate">
                          Price
                        </span>
                        <span className="text-card-price text-deep-navy">
                          ${price}
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={!isAvailable}
                        onClick={(e) => handleAddToCart(e, drink)}
                        className={`text-btn inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
                          isAdded
                            ? "bg-meadow-green text-snow-white shadow-sm"
                            : "bg-alpine-blue text-snow-white hover:bg-royal-sky shadow-sm active:scale-95"
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-4 h-4" /> Added
                          </>
                        ) : (
                          <>
                            <Plus className="w-4 h-4" />{" "}
                            {isAvailable ? "Add" : "Sold Out"}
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

export default DrinkSection;
