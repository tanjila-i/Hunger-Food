import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Flame,
  Star,
  Clock,
  ShoppingBag,
  Plus,
  Check,
  SlidersHorizontal,
  AlertCircle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { useFoodStore } from "../../store/useFoodStore";

const SUB_CATEGORIES = [
  "All",
  "Burgers",
  "Fried Chicken",
  "Pizza",
  "Wraps & Tacos",
  "Sides",
];

const API_BASE_URL = import.meta.env.VITE_API_URL || "https://hunger-food-au2j.onrender.com";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=600&auto=format&fit=crop&q=60";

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

const Fastfood = () => {
  const { foods, pagination, isLoading, error, getAllFoods } = useFoodStore();

  const [selectedSubCategory, setSelectedSubCategory] = useState("All");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortBy, setSortBy] = useState("popular");
  const [currentPage, setCurrentPage] = useState(1);
  const [addedIds, setAddedIds] = useState([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setCurrentPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const sortMap = {
      popular: "-createdAt",
      rating: "-rating",
      "price-low": "price",
      "price-high": "-price",
    };

    const params = {
      category: "Fast Food",
      page: currentPage,
      limit: 12,
      sort: sortMap[sortBy] || "-createdAt",
    };

    if (debouncedSearch) {
      params.search = debouncedSearch;
    }

    getAllFoods(params).catch(() => {});
  }, [getAllFoods, currentPage, sortBy, debouncedSearch]);

  const displayedItems = useMemo(() => {
    const list = Array.isArray(foods) ? [...foods] : [];

    const filtered = list.filter((item) => {
      if (selectedSubCategory === "All") return true;

      const sub = (item.subCategory || "").toLowerCase();
      const text = `${item.name || ""} ${item.description || ""}`.toLowerCase();

      if (selectedSubCategory === "Burgers") {
        return (
          sub.includes("burger") ||
          text.includes("burger") ||
          text.includes("zinger")
        );
      }
      if (selectedSubCategory === "Fried Chicken") {
        return (
          sub.includes("chicken") ||
          text.includes("wing") ||
          text.includes("bucket") ||
          text.includes("fried chicken")
        );
      }
      if (selectedSubCategory === "Pizza") {
        return sub.includes("pizza") || text.includes("pizza");
      }
      if (selectedSubCategory === "Wraps & Tacos") {
        return (
          sub.includes("wrap") ||
          sub.includes("taco") ||
          text.includes("wrap") ||
          text.includes("shawarma") ||
          text.includes("taco")
        );
      }
      if (selectedSubCategory === "Sides") {
        return (
          sub.includes("side") ||
          text.includes("fries") ||
          text.includes("mozzarella") ||
          text.includes("nugget")
        );
      }
      return true;
    });

    return filtered.sort((a, b) => {
      if (sortBy === "price-low") return (a.price || 0) - (b.price || 0);
      if (sortBy === "price-high") return (b.price || 0) - (a.price || 0);
      if (sortBy === "rating") return (b.rating || 0) - (a.rating || 0);
      return 0;
    });
  }, [foods, selectedSubCategory, sortBy]);

  const handleAddToCart = (item) => {
    if (item.isAvailable === false) return;
    const itemId = item._id || item.id;
    setAddedIds((prev) => [...prev, itemId]);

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
      setAddedIds((prev) => prev.filter((id) => id !== itemId));
    }, 1500);
  };

  const handleResetFilters = () => {
    setSelectedSubCategory("All");
    setSearchInput("");
    setDebouncedSearch("");
    setSortBy("popular");
    setCurrentPage(1);
  };

  const handleRetry = () => {
    getAllFoods({
      category: "Fast Food",
      page: currentPage,
      limit: 12,
    }).catch(() => {});
  };

  const totalPages = pagination?.totalPages || 1;

  return (
    <div className="min-h-screen bg-snow-white text-ink">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-royal-sky via-alpine-blue to-deep-navy px-4 py-12 text-snow-white sm:px-8 md:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="text-badge mb-4 inline-flex items-center gap-1.5 rounded-full bg-autumn-gold px-3.5 py-1.5 text-deep-navy">
                <Flame className="h-3.5 w-3.5 fill-deep-navy" />
                Hot &amp; Fresh Fast Food
              </span>
              <h1 className="text-page-h1 !text-snow-white mb-4">
                Crave-Worthy Bites, Served Fast.
              </h1>
              <p className="text-body text-horizon-mist max-w-xl">
                Flame-grilled smash burgers, extra-crispy fried chicken, and
                wood-fired pizzas cooked to order and delivered piping hot.
              </p>
            </div>

            {/* Search & Quick Stats Card */}
            <div className="w-full max-w-md rounded-2xl border border-snow-white/15 bg-deep-navy/40 p-5 backdrop-blur-md">
              <label
                htmlFor="fastfood-search"
                className="text-form-label text-horizon-mist mb-2 block"
              >
                Find your favorite fast food
              </label>
              <div className="relative">
                <Search className="text-mountain-slate pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2" />
                <input
                  id="fastfood-search"
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search burgers, wings, pizza..."
                  className="text-form-input w-full rounded-xl border border-horizon-mist/40 bg-snow-white py-3 pr-10 pl-11 text-ink placeholder:text-mountain-slate focus:border-autumn-gold focus:outline-none"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => setSearchInput("")}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-full p-1 text-mountain-slate hover:bg-horizon-mist/40 hover:text-deep-navy"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="text-caption text-horizon-mist mt-4 flex items-center justify-between border-t border-snow-white/10 pt-3">
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-autumn-gold" />
                  Avg. prep: 12–18 mins
                </span>
                <span className="font-semibold text-snow-white">
                  {isLoading
                    ? "Loading..."
                    : `${displayedItems.length} of ${
                        pagination?.totalFoods || displayedItems.length
                      } items`}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Sort Controls */}
      <section className="sticky top-0 z-20 border-b border-horizon-mist/60 bg-cloud-tint/95 px-4 py-4 backdrop-blur-md sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 md:flex-row md:items-center">
          {/* Sub-Category Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {SUB_CATEGORIES.map((category) => {
              const isActive = selectedSubCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedSubCategory(category)}
                  className={`text-btn cursor-pointer rounded-full px-4 py-2.5 transition-all ${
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

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 self-start md:self-auto">
            <SlidersHorizontal className="h-4 w-4 text-mountain-slate" />
            <label
              htmlFor="sort-fastfood"
              className="text-form-label text-mountain-slate whitespace-nowrap"
            >
              Sort by:
            </label>
            <select
              id="sort-fastfood"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setCurrentPage(1);
              }}
              className="text-form-input cursor-pointer rounded-xl border border-horizon-mist bg-snow-white px-3.5 py-2 text-ink focus:border-alpine-blue focus:outline-none"
            >
              <option value="popular">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
        {/* Error State */}
        {error && !isLoading && (
          <div className="mx-auto my-8 flex max-w-xl flex-col items-center rounded-2xl border border-red-200 bg-red-50/70 p-8 text-center">
            <AlertCircle className="mb-3 h-10 w-10 text-red-500" />
            <h2 className="mb-1 text-lg font-semibold text-deep-navy">
              Unable to load fast food menu
            </h2>
            <p className="mb-5 text-sm text-mountain-slate">
              {typeof error === "string"
                ? error
                : "Something went wrong while fetching items. Please try again."}
            </p>
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-alpine-blue px-5 py-2.5 text-sm font-medium text-snow-white transition hover:bg-deep-navy"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {isLoading && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-horizon-mist/50 bg-snow-white shadow-sm"
              >
                <div className="h-48 w-full animate-pulse bg-horizon-mist/40" />
                <div className="space-y-3 p-4">
                  <div className="h-5 w-3/4 animate-pulse rounded bg-horizon-mist/50" />
                  <div className="h-4 w-full animate-pulse rounded bg-horizon-mist/35" />
                  <div className="flex items-center justify-between pt-2">
                    <div className="h-6 w-16 animate-pulse rounded bg-horizon-mist/50" />
                    <div className="h-9 w-24 animate-pulse rounded-xl bg-horizon-mist/50" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && displayedItems.length === 0 && (
          <div className="mx-auto my-12 flex max-w-md flex-col items-center rounded-2xl border border-horizon-mist/60 bg-cloud-tint p-10 text-center">
            <ShoppingBag className="mb-3 h-12 w-12 text-mountain-slate/60" />
            <h2 className="mb-1 text-lg font-semibold text-deep-navy">
              No fast food items found
            </h2>
            <p className="mb-6 text-sm text-mountain-slate">
              Try adjusting your search query or switching to a different
              category.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="cursor-pointer rounded-xl bg-alpine-blue px-5 py-2.5 text-sm font-medium text-snow-white transition hover:bg-deep-navy"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Food Cards Grid */}
        {!isLoading && !error && displayedItems.length > 0 && (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {displayedItems.map((item) => {
                const itemId = item._id || item.id;
                const isAdded = addedIds.includes(itemId);
                const isUnavailable = item.isAvailable === false;

                return (
                  <article
                    key={itemId}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-horizon-mist/60 bg-snow-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
                  >
                    <Link
                      to={`/food-info/${itemId}`}
                      className="relative block h-48 overflow-hidden bg-cloud-tint"
                    >
                      <img
                        src={resolveFoodImage(item.image || item.images?.[0])}
                        alt={item.name}
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_IMAGE;
                        }}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />

                      {/* Rating Badge */}
                      <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-deep-navy/85 px-2.5 py-1 text-xs font-semibold text-snow-white backdrop-blur-sm">
                        <Star className="h-3.5 w-3.5 fill-autumn-gold text-autumn-gold" />
                        {Number(item.rating || 4.5).toFixed(1)}
                      </span>

                      {isUnavailable && (
                        <div className="absolute inset-0 flex items-center justify-center bg-deep-navy/60 backdrop-blur-[2px]">
                          <span className="rounded-full bg-snow-white px-3 py-1 text-xs font-bold text-deep-navy">
                            Out of Stock
                          </span>
                        </div>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col p-4">
                      <div className="mb-1 flex items-start justify-between gap-2">
                        <Link
                          to={`/food-info/${itemId}`}
                          className="line-clamp-1 font-semibold text-deep-navy transition hover:text-alpine-blue"
                        >
                          {item.name}
                        </Link>
                      </div>

                      {item.subCategory && (
                        <span className="mb-2 text-xs font-medium text-alpine-blue">
                          {item.subCategory}
                        </span>
                      )}

                      <p className="mb-4 line-clamp-2 flex-1 text-sm text-mountain-slate">
                        {item.description ||
                          "Freshly prepared to order with quality ingredients."}
                      </p>

                      <div className="mt-auto flex items-center justify-between border-t border-horizon-mist/50 pt-3">
                        <span className="text-lg font-bold text-deep-navy">
                          ${Number(item.price || 0).toFixed(2)}
                        </span>

                        <button
                          type="button"
                          disabled={isUnavailable}
                          onClick={() => handleAddToCart(item)}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-all ${
                            isUnavailable
                              ? "cursor-not-allowed bg-horizon-mist/50 text-mountain-slate"
                              : isAdded
                                ? "bg-autumn-gold text-deep-navy"
                                : "bg-alpine-blue text-snow-white hover:bg-deep-navy"
                          }`}
                        >
                          {isAdded ? (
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

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(1, prev - 1))
                  }
                  className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-horizon-mist bg-snow-white px-3.5 py-2 text-sm font-medium text-deep-navy transition hover:border-alpine-blue disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </button>

                <span className="px-4 text-sm font-medium text-mountain-slate">
                  Page{" "}
                  <span className="font-semibold text-deep-navy">
                    {currentPage}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-deep-navy">
                    {totalPages}
                  </span>
                </span>

                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                  }
                  className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-horizon-mist bg-snow-white px-3.5 py-2 text-sm font-medium text-deep-navy transition hover:border-alpine-blue disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default Fastfood;
