import React, { useState, useMemo, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Search,
  Star,
  Flame,
  Snowflake,
  Coffee,
  ShoppingBag,
  Sparkles,
  Clock,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { useFoodStore } from "../../store/useFoodStore";

const CATEGORIES = [
  "All",
  "Hot Coffee",
  "Iced Coffee",
  "Specialty",
  "Cold Brew",
];

const SIZES = [
  { label: "S", extra: 0 },
  { label: "M", extra: 0.75 },
  { label: "L", extra: 1.5 },
];

const FALLBACK_COFFEE_IMAGE =
  "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80";

const API_BASE_URL = import.meta.env.VITE_API_URL || "https://hunger-food-au2j.onrender.com";

const resolveImageUrl = (item) => {
  const rawImage =
    item?.image?.url ||
    item?.image ||
    item?.imageUrl ||
    item?.photo ||
    (Array.isArray(item?.images) && (item.images[0]?.url || item.images[0])) ||
    "";

  if (!rawImage || typeof rawImage !== "string") {
    return FALLBACK_COFFEE_IMAGE;
  }

  if (
    rawImage.startsWith("http://") ||
    rawImage.startsWith("https://") ||
    rawImage.startsWith("data:")
  ) {
    return rawImage;
  }

  const cleanPath = rawImage.startsWith("/") ? rawImage : `/${rawImage}`;
  return `${API_BASE_URL}${cleanPath}`;
};

const CoffeePage = () => {
  const { foods, getAllFoods, isLoading, error } = useFoodStore();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSizes, setSelectedSizes] = useState({});
  const [failedImages, setFailedImages] = useState({});

  const fetchCoffees = useCallback(() => {
    getAllFoods({ category: "Coffee", limit: 50 }).catch(() => {
      // Error is handled via store error state
    });
  }, [getAllFoods]);

  useEffect(() => {
    fetchCoffees();
  }, [fetchCoffees]);

  const storeCoffees = useMemo(() => {
    return (foods || [])
      .filter((item) => {
        const cat = (item.category || "").toLowerCase();
        return (
          cat === "coffee" ||
          cat === "hot coffee" ||
          cat === "iced coffee" ||
          cat === "cold brew" ||
          cat === "specialty"
        );
      })
      .map((item) => {
        const id = item._id || item.id;
        const nameLower = (item.name || "").toLowerCase();
        const isIced =
          item.temp === "Iced" ||
          nameLower.includes("iced") ||
          nameLower.includes("cold") ||
          nameLower.includes("frappe") ||
          nameLower.includes("nitro");

        const subCategory =
          item.subCategory ||
          (CATEGORIES.includes(item.category)
            ? item.category
            : nameLower.includes("cold brew") || nameLower.includes("nitro")
              ? "Cold Brew"
              : isIced
                ? "Iced Coffee"
                : "Hot Coffee");

        const isAvailable = item.isAvailable !== false;

        return {
          ...item,
          id,
          subCategory,
          temp: item.temp || (isIced ? "Iced" : "Hot"),
          roast: item.roast || "House Roast",
          prepTime: item.prepTime || "4 mins",
          rating: item.rating ?? 4.8,
          isAvailable,
          badge: !isAvailable
            ? "Sold Out"
            : item.badge || (item.isFeatured ? "Chef's Pick" : "Fresh Brew"),
          badgeColor: !isAvailable
            ? "bg-mountain-slate text-snow-white"
            : item.badgeColor || "bg-meadow-green text-snow-white",
          image: resolveImageUrl(item),
        };
      });
  }, [foods]);

  const filteredCoffees = useMemo(() => {
    return storeCoffees.filter((item) => {
      const matchesCategory =
        selectedCategory === "All" ||
        item.subCategory.toLowerCase() === selectedCategory.toLowerCase() ||
        item.category?.toLowerCase() === selectedCategory.toLowerCase();

      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !query ||
        (item.name || "").toLowerCase().includes(query) ||
        (item.description || "").toLowerCase().includes(query) ||
        (item.roast || "").toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [storeCoffees, selectedCategory, searchQuery]);

  const getItemSize = (id) => selectedSizes[id] || "M";

  const handleSizeSelect = (id, sizeLabel) => {
    setSelectedSizes((prev) => ({ ...prev, [id]: sizeLabel }));
  };

  const getFinalPrice = (basePrice, id) => {
    const currentSize = getItemSize(id);
    const sizeObj = SIZES.find((s) => s.label === currentSize) || SIZES[1];
    return (Number(basePrice || 0) + sizeObj.extra).toFixed(2);
  };

  const handleAddToCart = (coffee) => {
    if (!coffee.isAvailable) {
      toast.error(`${coffee.name} is currently out of stock.`);
      return;
    }

    const size = getItemSize(coffee.id);
    const finalPrice = getFinalPrice(coffee.price, coffee.id);

    toast.success(`Added ${coffee.name} (${size}) - $${finalPrice} to order!`, {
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
  };

  const handleImageError = (id) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <div className="min-h-screen bg-snow-white text-ink">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-deep-navy via-royal-sky to-alpine-blue text-snow-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{
            backgroundImage: `url("${FALLBACK_COFFEE_IMAGE}")`,
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-badge mb-4 inline-flex items-center gap-1.5 rounded-full bg-alpine-blue px-3.5 py-1.5 text-snow-white">
              <Coffee className="h-3.5 w-3.5" />
              Freshly Roasted Daily
            </span>
            <h1 className="text-page-h1 !text-snow-white">
              Crafted Coffee &amp; Espresso Bar
            </h1>
            <p className="text-body mt-4 text-horizon-mist">
              From velvety hot cappuccinos to 18-hour slow-steeped nitro cold
              brews—discover your daily caffeine ritual made to order.
            </p>
          </div>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="border-b border-horizon-mist/60 bg-cloud-tint">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Category Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {CATEGORIES.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`text-btn cursor-pointer rounded-full px-5 py-2.5 transition-all ${
                      isActive
                        ? "bg-alpine-blue text-snow-white shadow-sm"
                        : "border border-horizon-mist bg-snow-white text-deep-navy hover:border-alpine-blue hover:text-alpine-blue"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:w-80">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-mountain-slate" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search espresso, latte, roast..."
                className="text-form-input w-full rounded-full border border-horizon-mist bg-snow-white py-2.5 pr-4 pl-10 text-ink placeholder:text-mountain-slate focus:border-alpine-blue focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Coffee Menu Grid */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-section-h2">
              {selectedCategory === "All"
                ? "All Coffee Creations"
                : selectedCategory}
            </h2>
            <p className="text-caption mt-1 text-mountain-slate">
              {isLoading
                ? "Loading freshly brewed options..."
                : `Showing ${filteredCoffees.length} freshly brewed ${
                    filteredCoffees.length === 1 ? "option" : "options"
                  }`}
            </p>
          </div>

          {!isLoading && (
            <button
              type="button"
              onClick={fetchCoffees}
              className="text-btn inline-flex cursor-pointer items-center gap-2 rounded-full border border-horizon-mist bg-snow-white px-4 py-2 text-deep-navy transition-colors hover:border-alpine-blue hover:text-alpine-blue"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh Menu
            </button>
          )}
        </div>

        {/* Error State */}
        {error && !isLoading ? (
          <div className="rounded-2xl border border-red-200 bg-red-50/70 p-8 text-center">
            <AlertCircle className="mx-auto mb-3 h-10 w-10 text-red-600" />
            <h3 className="text-lg font-semibold text-ink">
              Couldn&apos;t load the coffee menu
            </h3>
            <p className="text-caption mx-auto mt-1 max-w-md text-mountain-slate">
              {typeof error === "string"
                ? error
                : error?.message ||
                  "Please check your connection and try again."}
            </p>
            <button
              type="button"
              onClick={fetchCoffees}
              className="text-btn mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-alpine-blue px-5 py-2.5 text-snow-white transition-opacity hover:opacity-95"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </button>
          </div>
        ) : isLoading ? (
          /* Loading Skeleton */
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="animate-pulse overflow-hidden rounded-2xl border border-horizon-mist/60 bg-snow-white"
              >
                <div className="h-56 bg-horizon-mist/40" />
                <div className="space-y-3 p-5">
                  <div className="h-4 w-1/3 rounded bg-horizon-mist/40" />
                  <div className="h-5 w-2/3 rounded bg-horizon-mist/50" />
                  <div className="h-4 w-full rounded bg-horizon-mist/30" />
                  <div className="h-4 w-5/6 rounded bg-horizon-mist/30" />
                  <div className="flex items-center justify-between pt-3">
                    <div className="h-8 w-28 rounded-full bg-horizon-mist/40" />
                    <div className="h-9 w-28 rounded-full bg-horizon-mist/50" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredCoffees.length === 0 ? (
          /* Empty State */
          <div className="rounded-2xl border border-horizon-mist/70 bg-cloud-tint p-12 text-center">
            <Sparkles className="mx-auto mb-3 h-10 w-10 text-alpine-blue" />
            <h3 className="text-lg font-semibold text-ink">
              No coffee matches your filters
            </h3>
            <p className="text-caption mx-auto mt-1 max-w-md text-mountain-slate">
              Try clearing your search query or switching to another roast
              category.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
              className="text-btn mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-alpine-blue px-5 py-2.5 text-snow-white transition-opacity hover:opacity-95"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          /* Menu Grid */
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCoffees.map((coffee) => {
              const currentSize = getItemSize(coffee.id);
              const finalPrice = getFinalPrice(coffee.price, coffee.id);
              const imgSrc = failedImages[coffee.id]
                ? FALLBACK_COFFEE_IMAGE
                : coffee.image;

              return (
                <article
                  key={coffee.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-horizon-mist/70 bg-snow-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  {/* Image Header */}
                  <div className="relative h-56 overflow-hidden bg-cloud-tint">
                    <Link
                      to={`/food-info/${coffee.id}`}
                      className="block h-full w-full"
                    >
                      <img
                        src={imgSrc}
                        alt={coffee.name}
                        onError={() => handleImageError(coffee.id)}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </Link>

                    {/* Badge */}
                    <span
                      className={`text-badge absolute top-3 left-3 rounded-full px-3 py-1 ${coffee.badgeColor}`}
                    >
                      {coffee.badge}
                    </span>

                    {/* Temp Pill */}
                    <span className="text-badge absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-ink/80 px-2.5 py-1 text-snow-white backdrop-blur-xs">
                      {coffee.temp === "Iced" ? (
                        <Snowflake className="h-3.5 w-3.5 text-sky-300" />
                      ) : (
                        <Flame className="h-3.5 w-3.5 text-amber-400" />
                      )}
                      {coffee.temp}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="mb-2 flex items-center justify-between gap-2 text-xs text-mountain-slate">
                      <span className="font-medium text-alpine-blue">
                        {coffee.subCategory} · {coffee.roast}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-ink">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {Number(coffee.rating).toFixed(1)}
                      </span>
                    </div>

                    <Link
                      to={`/food-info/${coffee.id}`}
                      className="text-lg font-semibold text-ink transition-colors hover:text-alpine-blue"
                    >
                      {coffee.name}
                    </Link>

                    <p className="text-caption mt-1.5 line-clamp-2 flex-1 text-mountain-slate">
                      {coffee.description ||
                        "Rich, aromatic coffee brewed fresh to order."}
                    </p>

                    <div className="mt-4 flex items-center gap-2 text-xs text-mountain-slate">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{coffee.prepTime}</span>
                    </div>

                    {/* Size Selector */}
                    <div className="mt-4 flex items-center justify-between border-t border-horizon-mist/60 pt-4">
                      <div
                        className="inline-flex rounded-full bg-cloud-tint p-1"
                        role="group"
                        aria-label={`Select size for ${coffee.name}`}
                      >
                        {SIZES.map((size) => {
                          const active = currentSize === size.label;
                          return (
                            <button
                              key={size.label}
                              type="button"
                              onClick={() =>
                                handleSizeSelect(coffee.id, size.label)
                              }
                              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                                active
                                  ? "bg-deep-navy text-snow-white"
                                  : "text-mountain-slate hover:text-ink"
                              }`}
                            >
                              {size.label}
                            </button>
                          );
                        })}
                      </div>

                      <div className="text-right">
                        <span className="text-lg font-bold text-ink">
                          ${finalPrice}
                        </span>
                      </div>
                    </div>

                    {/* Add to Order CTA */}
                    <button
                      type="button"
                      disabled={!coffee.isAvailable}
                      onClick={() => handleAddToCart(coffee)}
                      className={`text-btn mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 transition-all ${
                        coffee.isAvailable
                          ? "cursor-pointer bg-alpine-blue text-snow-white hover:opacity-95"
                          : "cursor-not-allowed bg-horizon-mist text-mountain-slate"
                      }`}
                    >
                      <ShoppingBag className="h-4 w-4" />
                      {coffee.isAvailable ? "Add to Order" : "Out of Stock"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default CoffeePage;
