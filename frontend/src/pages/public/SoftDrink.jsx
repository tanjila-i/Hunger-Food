import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Search,
  CupSoda,
  Sparkles,
  Flame,
  Star,
  Plus,
  Check,
  SlidersHorizontal,
  Snowflake,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { useFoodStore } from "../../store/useFoodStore";

const SUB_FILTERS = [
  "All",
  "Carbonated",
  "Mocktails",
  "Fresh Juices",
  "Iced Teas",
];

const FALLBACK_DRINK_IMAGES = {
  carbonated: "https://unsplash.com",
  mocktails: "https://unsplash.com",
  "fresh juices": "https://unsplash.com",
  "iced teas": "https://unsplash.com",
  default: "https://unsplash.com",
};

const getDrinkImage = (drink) => {
  const rawImage =
    typeof drink?.image === "string"
      ? drink.image
      : drink?.image?.url || drink?.images?.[0];

  if (rawImage && rawImage.trim() !== "") {
    return rawImage;
  }

  const sub = drink?.subCategory?.toLowerCase() || "";
  const name = drink?.name?.toLowerCase() || "";

  if (
    sub.includes("mocktail") ||
    name.includes("mojito") ||
    name.includes("spritz")
  ) {
    return FALLBACK_DRINK_IMAGES.mocktails;
  }
  if (
    sub.includes("juice") ||
    name.includes("juice") ||
    name.includes("orange")
  ) {
    return FALLBACK_DRINK_IMAGES["fresh juices"];
  }
  if (sub.includes("tea") || name.includes("tea")) {
    return FALLBACK_DRINK_IMAGES["iced teas"];
  }
  if (
    sub.includes("carbonated") ||
    name.includes("cola") ||
    name.includes("soda")
  ) {
    return FALLBACK_DRINK_IMAGES.carbonated;
  }

  return FALLBACK_DRINK_IMAGES.default;
};

const SoftDrink = () => {
  const navigate = useNavigate();
  const { foods, isLoading, error, getAllFoods } = useFoodStore();

  const [selectedSubFilter, setSelectedSubFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [addedIds, setAddedIds] = useState([]);

  const fetchSoftDrinks = async () => {
    try {
      await getAllFoods({ category: "Soft Drink", limit: 50 });
    } catch (err) {
      toast.error(err.message || "Failed to load soft drinks");
    }
  };

  useEffect(() => {
    fetchSoftDrinks();
  }, []);

  const filteredDrinks = useMemo(() => {
    return (foods || [])
      .filter((drink) => {
        const category = drink.category?.toLowerCase() || "";
        const isSoftDrink =
          !category ||
          category.includes("soft drink") ||
          category.includes("drink");

        const matchesSubFilter =
          selectedSubFilter === "All" ||
          drink.subCategory?.toLowerCase() ===
            selectedSubFilter.toLowerCase() ||
          drink.name?.toLowerCase().includes(selectedSubFilter.toLowerCase()) ||
          drink.description
            ?.toLowerCase()
            .includes(selectedSubFilter.toLowerCase());

        const matchesSearch =
          drink.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          drink.description?.toLowerCase().includes(searchQuery.toLowerCase());

        return isSoftDrink && matchesSubFilter && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === "price-low") return (a.price || 0) - (b.price || 0);
        if (sortBy === "price-high") return (b.price || 0) - (a.price || 0);
        if (sortBy === "rating") return (b.rating || 0) - (a.rating || 0);
        return 0;
      });
  }, [foods, selectedSubFilter, searchQuery, sortBy]);

  const handleOpenFoodInfo = (itemId) => {
    if (!itemId) return;
    navigate(`/food-info/${itemId}`);
  };

  const handleAddToOrder = (e, drink) => {
    e.stopPropagation();
    if (drink.isAvailable === false) return;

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

    const itemId = drink._id || drink.id;
    setAddedIds((prev) => [...prev, itemId]);
    setTimeout(() => {
      setAddedIds((prev) => prev.filter((id) => id !== itemId));
    }, 1400);
  };

  const resetFilters = () => {
    setSelectedSubFilter("All");
    setSearchQuery("");
    setSortBy("featured");
  };

  return (
    <div className="min-h-screen bg-snow-white pb-16">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-deep-navy via-royal-sky to-alpine-blue px-4 py-12 text-snow-white sm:px-8 lg:px-12 lg:py-16">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="text-badge mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-snow-white backdrop-blur-sm">
              <Snowflake className="h-3.5 w-3.5 text-autumn-gold" />
              Served Ice-Cold • Hunger Food Beverage Bar
            </span>
            <h1 className="text-page-h1 !text-snow-white">
              Chilled Soft Drinks &amp; Refreshers
            </h1>
            <p className="text-body mt-4 text-horizon-mist">
              From fizzy classics and freshly pressed juices to handcrafted
              citrus mocktails—find the perfect cold pairing for every meal.
            </p>
          </div>

          <div className="w-full rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md lg:w-80">
            <div className="flex items-center gap-2 text-autumn-gold">
              <Flame className="h-5 w-5" />
              <span className="text-badge uppercase tracking-wider">
                Meal Add-On Deal
              </span>
            </div>
            <p className="mt-2 font-heading text-lg font-semibold text-snow-white">
              Free Upsize on Any Soft Drink
            </p>
            <p className="text-caption mt-1 text-horizon-mist">
              Order any burger or combo meal and get a complimentary upgrade to
              450 ml.
            </p>
          </div>
        </div>
      </section>

      {/* Filter, Search & Sort Controls */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-8 lg:px-12">
        <div className="rounded-2xl border border-horizon-mist/70 bg-cloud-tint p-4 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative max-w-md flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mountain-slate" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cola, mojito, iced tea..."
                className="text-form-input w-full rounded-xl border border-horizon-mist bg-snow-white py-2.5 pl-10 pr-4 text-ink placeholder:text-mountain-slate focus:border-alpine-blue focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-3">
              <label
                htmlFor="drink-sort"
                className="text-form-label flex items-center gap-1.5 text-mountain-slate"
              >
                <SlidersHorizontal className="h-4 w-4 text-alpine-blue" />
                Sort:
              </label>
              <select
                id="drink-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="text-form-input cursor-pointer rounded-xl border border-horizon-mist bg-snow-white px-3.5 py-2 text-ink focus:border-alpine-blue focus:outline-none"
              >
                <option value="featured">Featured</option>
                <option value="rating">Top Rated</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            {SUB_FILTERS.map((filter) => {
              const isActive = selectedSubFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setSelectedSubFilter(filter)}
                  className={`text-btn cursor-pointer rounded-full px-4 py-2.5 transition-all ${
                    isActive
                      ? "bg-alpine-blue text-snow-white shadow-sm"
                      : "border border-horizon-mist bg-snow-white text-deep-navy hover:border-alpine-blue hover:text-alpine-blue"
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results Count */}
        <div className="mt-6 flex items-center justify-between">
          <p className="text-caption text-mountain-slate">
            Showing{" "}
            <span className="font-semibold text-deep-navy">
              {filteredDrinks.length}
            </span>{" "}
            {filteredDrinks.length === 1 ? "drink" : "drinks"}
          </p>

          {(selectedSubFilter !== "All" || searchQuery) && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-btn cursor-pointer text-alpine-blue transition-colors hover:text-royal-sky hover:underline"
            >
              Reset Filters
            </button>
          )}
        </div>

        {/* Content States */}
        {/* Content States */}
        <div className="mt-6">
          {/* 1. Loading Skeleton Grid */}
          {isLoading && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex animate-pulse flex-col overflow-hidden rounded-2xl border border-horizon-mist/70 bg-snow-white shadow-sm"
                >
                  <div className="h-52 w-full bg-horizon-mist/40" />
                  <div className="flex flex-1 flex-col p-5">
                    <div className="mb-3 flex items-center justify-between">
                      <div className="h-3.5 w-20 rounded bg-horizon-mist/50" />
                      <div className="h-3.5 w-12 rounded bg-horizon-mist/50" />
                    </div>
                    <div className="mb-2 h-6 w-3/4 rounded bg-horizon-mist/60" />
                    <div className="mb-1.5 h-3.5 w-full rounded bg-horizon-mist/40" />
                    <div className="mb-5 h-3.5 w-2/3 rounded bg-horizon-mist/40" />
                    <div className="mt-auto flex items-center justify-between border-t border-horizon-mist/50 pt-4">
                      <div className="h-7 w-16 rounded bg-horizon-mist/60" />
                      <div className="h-10 w-24 rounded-xl bg-horizon-mist/60" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 2. Error State */}
          {!isLoading && error && (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-alpine-blue/30 bg-cloud-tint px-6 py-14 text-center">
              <AlertCircle className="mb-3 h-10 w-10 text-alpine-blue" />
              <h3 className="text-card-h3 mb-1 text-deep-navy">
                Unable to Load Soft Drinks
              </h3>
              <p className="text-body mb-6 max-w-md text-mountain-slate">
                {error}
              </p>
              <button
                type="button"
                onClick={fetchSoftDrinks}
                className="text-btn inline-flex cursor-pointer items-center gap-2 rounded-xl bg-alpine-blue px-5 py-3 text-snow-white transition-colors hover:bg-royal-sky"
              >
                <RefreshCw className="h-4 w-4" />
                Try Again
              </button>
            </div>
          )}

          {/* 3. Empty State */}
          {!isLoading && !error && filteredDrinks.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-horizon-mist/70 bg-cloud-tint px-6 py-14 text-center">
              <CupSoda className="mb-3 h-10 w-10 text-mountain-slate" />
              <h3 className="text-card-h3 mb-1 text-deep-navy">
                No Refreshers Found
              </h3>
              <p className="text-body mb-6 max-w-md text-mountain-slate">
                We couldn&apos;t find any soft drinks matching your current
                filter or search term.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="text-btn cursor-pointer rounded-xl bg-alpine-blue px-5 py-3 text-snow-white transition-colors hover:bg-royal-sky"
              >
                Show All Soft Drinks
              </button>
            </div>
          )}

          {/* 4. Soft Drinks Grid */}
          {!isLoading && !error && filteredDrinks.length > 0 && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredDrinks.map((drink) => {
                const itemId = drink._id || drink.id;
                const isAdded = addedIds.includes(itemId);
                const isAvailable = drink.isAvailable !== false;
                const imageSrc = getDrinkImage(drink);

                return (
                  <article
                    key={itemId}
                    onClick={() => handleOpenFoodInfo(itemId)}
                    className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-horizon-mist/70 bg-snow-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-alpine-blue/40 hover:shadow-xl"
                  >
                    {/* Image Wrapper */}
                    <div className="relative h-52 w-full overflow-hidden bg-cloud-tint">
                      <img
                        src={imageSrc}
                        alt={drink.name}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = FALLBACK_DRINK_IMAGES.default;
                        }}
                        className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                          !isAvailable ? "grayscale opacity-75" : ""
                        }`}
                      />

                      {/* Availability / Promo Badge */}
                      <span
                        className={`text-badge absolute left-3 top-3 inline-flex items-center gap-1 rounded-full px-3 py-1.5 shadow-sm ${
                          !isAvailable
                            ? "bg-mountain-slate text-snow-white"
                            : drink.badge
                              ? "bg-autumn-gold text-deep-navy"
                              : "bg-meadow-green text-snow-white"
                        }`}
                      >
                        <Sparkles className="h-3 w-3" />
                        {!isAvailable ? "Sold Out" : drink.badge || "Chilled"}
                      </span>

                      {/* Rating Pill */}
                      <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-deep-navy/85 px-2.5 py-1 text-snow-white backdrop-blur-xs">
                        <Star className="h-3.5 w-3.5 fill-autumn-gold text-autumn-gold" />
                        <span className="text-caption font-semibold leading-none">
                          {Number(drink.rating ?? 4.8).toFixed(1)}
                        </span>
                      </div>
                    </div>

                    {/* Card Content */}
                    <div className="flex flex-1 flex-col p-5">
                      {/* Sub-category & Volume */}
                      <div className="text-caption mb-1.5 flex items-center justify-between text-mountain-slate">
                        <span className="font-semibold uppercase tracking-wide text-lake-teal">
                          {drink.subCategory || drink.category || "Soft Drink"}
                        </span>
                        <span>{drink.volume || "400 ml"}</span>
                      </div>

                      {/* Title */}
                      <h3 className="text-card-h3 mb-2 line-clamp-1 transition-colors group-hover:text-alpine-blue">
                        {drink.name}
                      </h3>

                      {/* Description */}
                      <p className="text-caption mb-5 line-clamp-2 flex-1 text-mountain-slate">
                        {drink.description ||
                          "Served ice-cold with crisp citrus and refreshing fizz."}
                      </p>

                      {/* Price & Add Button */}
                      <div className="mt-auto flex items-center justify-between gap-3 border-t border-horizon-mist/50 pt-4">
                        <div>
                          <span className="text-caption mb-1 block leading-none text-mountain-slate">
                            Price
                          </span>
                          <span className="text-card-price text-deep-navy">
                            ${Number(drink.price || 0).toFixed(2)}
                          </span>
                        </div>

                        <button
                          type="button"
                          disabled={!isAvailable}
                          onClick={(e) => handleAddToOrder(e, drink)}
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
                              <Check className="h-4 w-4" />
                              Added
                            </>
                          ) : (
                            <>
                              <Plus className="h-4 w-4" />
                              Add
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
    </div>
  );
};

export default SoftDrink;
