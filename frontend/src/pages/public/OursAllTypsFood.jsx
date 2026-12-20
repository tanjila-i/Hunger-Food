import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Star,
  Plus,
  Flame,
  SlidersHorizontal,
  X,
  Clock,
  ChevronLeft,
  ChevronRight,
  Loader2,
  UtensilsCrossed,
  AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import { useFoodStore } from "../../store/useFoodStore";

const CATEGORIES = [
  "All",
  "Fast Food",
  "Soup",
  "Healthy",
  "Mains",
  "Coffee",
  "Soft Drink",
];

const API_BASE_URL = import.meta.env.VITE_API_URL || "https://hunger-food-au2j.onrender.com";

const FALLBACK_FOOD_IMAGE =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80";

// Resolves full URLs (Cloudinary/Unsplash), image objects, or relative backend upload paths
const resolveFoodImage = (image) => {
  if (!image) return FALLBACK_FOOD_IMAGE;

  const rawUrl =
    typeof image === "string" ? image : image.url || image.secure_url;
  if (!rawUrl) return FALLBACK_FOOD_IMAGE;

  if (
    rawUrl.startsWith("http://") ||
    rawUrl.startsWith("https://") ||
    rawUrl.startsWith("data:")
  ) {
    return rawUrl;
  }

  const cleanPath = rawUrl.startsWith("/") ? rawUrl : `/${rawUrl}`;
  return `${API_BASE_URL}${cleanPath}`;
};

const OursAllTypsFood = () => {
  const { foods, pagination, isLoading, error, getAllFoods } = useFoodStore();

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
      setCurrentPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const params = {
      page: currentPage,
      limit: 12,
      sort: sortBy,
    };

    if (selectedCategory !== "All") {
      params.category = selectedCategory;
    }

    if (debouncedSearch) {
      params.search = debouncedSearch;
    }

    getAllFoods(params).catch(() => {});
  }, [selectedCategory, debouncedSearch, sortBy, currentPage, getAllFoods]);

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setCurrentPage(1);
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    setCurrentPage(1);
  };

  const handleAddToCart = (item) => {
    if (item.isAvailable === false) {
      toast.error(`${item.name} is currently out of stock.`);
      return;
    }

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
  };

  const resetFilters = () => {
    setSelectedCategory("All");
    setSearchQuery("");
    setDebouncedSearch("");
    setSortBy("newest");
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-snow-white">
      {/* Top Banner with Search */}
      <section className="relative overflow-hidden bg-gradient-to-br from-royal-sky via-alpine-blue to-deep-navy px-4 py-12 text-snow-white sm:px-8 lg:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <span className="text-badge mb-4 inline-flex items-center gap-1.5 rounded-full border border-autumn-gold/30 bg-autumn-gold/20 px-3.5 py-1.5 text-autumn-gold">
              <Flame className="h-3.5 w-3.5" />
              Freshly Prepared Daily
            </span>
            <h1 className="text-page-h1 !text-snow-white tracking-tight">
              Explore Our Full Menu
            </h1>
            <p className="text-body mt-3 text-horizon-mist">
              From flame-grilled fast food and comforting artisan soups to
              handcrafted coffees and chilled refreshers—discover every flavor
              in one place.
            </p>
          </div>

          {/* Search Bar */}
          <div className="mt-8 max-w-xl">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-4 h-5 w-5 text-mountain-slate" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search burgers, pizza, soups, tacos, pasta..."
                className="text-form-input w-full rounded-full bg-snow-white py-3.5 pl-12 pr-12 text-ink shadow-lg placeholder:text-mountain-slate focus:outline-none focus:ring-2 focus:ring-autumn-gold"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-4 cursor-pointer rounded-full p-1 text-mountain-slate transition-colors hover:bg-horizon-mist/40 hover:text-deep-navy"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Sort Controls Bar */}
      <section className="sticky top-0 z-20 border-b border-horizon-mist/60 bg-cloud-tint/95 px-4 py-4 backdrop-blur-md sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategoryChange(category)}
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

          <div className="flex items-center justify-between gap-4 md:justify-end">
            <span className="text-caption text-mountain-slate">
              Showing <strong className="text-deep-navy">{foods.length}</strong>{" "}
              of{" "}
              <strong className="text-deep-navy">
                {pagination.totalFoods || foods.length}
              </strong>{" "}
              {(pagination.totalFoods || foods.length) === 1
                ? "dish"
                : "dishes"}
            </span>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-mountain-slate" />
              <select
                value={sortBy}
                onChange={handleSortChange}
                aria-label="Sort menu items"
                className="text-form-label cursor-pointer rounded-lg border border-horizon-mist bg-snow-white px-3 py-2 text-deep-navy focus:border-alpine-blue focus:outline-none"
              >
                <option value="newest">Sort: Featured</option>
                <option value="rating">Highest Rated</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Menu Grid Section */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
        {isLoading ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-mountain-slate">
            <Loader2 className="h-10 w-10 animate-spin text-alpine-blue" />
            <p className="text-body font-medium">Loading delicious dishes...</p>
          </div>
        ) : error ? (
          <div className="mx-auto max-w-md rounded-2xl border border-alpine-blue/30 bg-cloud-tint p-8 text-center">
            <AlertCircle className="mx-auto mb-3 h-10 w-10 text-alpine-blue" />
            <h3 className="text-card-h3 text-deep-navy">
              Could not load the menu
            </h3>
            <p className="text-body mt-1 text-mountain-slate">{error}</p>
            <button
              type="button"
              onClick={() =>
                getAllFoods({ page: currentPage, limit: 12, sort: sortBy })
              }
              className="text-btn mt-5 cursor-pointer rounded-full bg-alpine-blue px-6 py-3 text-snow-white transition hover:bg-royal-sky"
            >
              Try Again
            </button>
          </div>
        ) : foods.length > 0 ? (
          <>
            {/* Food Cards Grid */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {foods.map((item) => {
                const foodId = item._id || item.id;
                const isAvailable = item.isAvailable !== false;
                const imageUrl = resolveFoodImage(
                  item.image || item.images?.[0],
                );

                return (
                  <article
                    key={foodId}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-horizon-mist/70 bg-snow-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-alpine-blue/40 hover:shadow-xl"
                  >
                    {/* Clickable Card Image & Badges */}
                    <Link
                      to={`/food-info/${foodId}`}
                      className="relative block h-52 w-full overflow-hidden bg-cloud-tint"
                    >
                      <img
                        src={imageUrl}
                        alt={item.name}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = FALLBACK_FOOD_IMAGE;
                        }}
                        className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                          !isAvailable ? "opacity-60 grayscale" : ""
                        }`}
                      />

                      {/* Category Badge */}
                      {item.category && (
                        <span className="text-badge absolute left-3 top-3 rounded-full bg-deep-navy/85 px-3 py-1 text-snow-white backdrop-blur-sm">
                          {item.category}
                        </span>
                      )}

                      {/* Rating Badge */}
                      <span className="text-badge absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-snow-white/95 px-2.5 py-1 text-deep-navy shadow-sm backdrop-blur-sm">
                        <Star className="h-3.5 w-3.5 fill-autumn-gold text-autumn-gold" />
                        {Number(item.rating ?? 4.5).toFixed(1)}
                      </span>

                      {/* Out of Stock Overlay */}
                      {!isAvailable && (
                        <div className="absolute inset-0 flex items-center justify-center bg-deep-navy/40">
                          <span className="text-badge rounded-full bg-ink/90 px-4 py-1.5 text-snow-white shadow-md">
                            Out of Stock
                          </span>
                        </div>
                      )}
                    </Link>

                    {/* Card Content */}
                    <div className="flex flex-1 flex-col p-4">
                      <Link
                        to={`/food-info/${foodId}`}
                        className="group/title block"
                      >
                        <h3 className="text-card-h3 line-clamp-1 text-deep-navy transition-colors group-hover/title:text-alpine-blue">
                          {item.name}
                        </h3>
                      </Link>

                      {item.description && (
                        <p className="text-body mt-1.5 line-clamp-2 text-sm text-mountain-slate">
                          {item.description}
                        </p>
                      )}

                      {/* Meta Info (Prep Time / Calories) */}
                      <div className="mt-3 flex items-center gap-3 text-xs text-mountain-slate">
                        {item.prepTime && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-alpine-blue" />
                            {item.prepTime}
                          </span>
                        )}
                        {item.calories && (
                          <span className="inline-flex items-center gap-1">
                            <Flame className="h-3.5 w-3.5 text-autumn-gold" />
                            {item.calories} kcal
                          </span>
                        )}
                      </div>

                      {/* Price & Add to Cart */}
                      <div className="mt-auto flex items-center justify-between border-t border-horizon-mist/50 pt-4">
                        <div>
                          <span className="text-xs text-mountain-slate">
                            Price
                          </span>
                          <p className="text-lg font-bold text-deep-navy">
                            ${Number(item.price || 0).toFixed(2)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAddToCart(item)}
                          disabled={!isAvailable}
                          aria-label={`Add ${item.name} to order`}
                          className={`text-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 transition-all ${
                            isAvailable
                              ? "cursor-pointer bg-alpine-blue text-snow-white shadow-sm hover:bg-royal-sky active:scale-95"
                              : "cursor-not-allowed bg-horizon-mist/60 text-mountain-slate"
                          }`}
                        >
                          <Plus className="h-4 w-4" />
                          Add
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Pagination Controls */}
            {pagination?.totalPages > 1 && (
              <div className="mt-12 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage <= 1}
                  className="text-btn inline-flex cursor-pointer items-center gap-1 rounded-full border border-horizon-mist bg-snow-white px-4 py-2 text-deep-navy transition hover:border-alpine-blue hover:text-alpine-blue disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </button>

                <div className="flex items-center gap-1.5">
                  {Array.from(
                    { length: pagination.totalPages },
                    (_, i) => i + 1,
                  ).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setCurrentPage(pageNum)}
                      className={`h-9 w-9 cursor-pointer rounded-full text-sm font-medium transition ${
                        currentPage === pageNum
                          ? "bg-alpine-blue text-snow-white shadow-sm"
                          : "border border-horizon-mist bg-snow-white text-deep-navy hover:border-alpine-blue hover:text-alpine-blue"
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((p) =>
                      Math.min(pagination.totalPages, p + 1),
                    )
                  }
                  disabled={currentPage >= pagination.totalPages}
                  className="text-btn inline-flex cursor-pointer items-center gap-1 rounded-full border border-horizon-mist bg-snow-white px-4 py-2 text-deep-navy transition hover:border-alpine-blue hover:text-alpine-blue disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        ) : (
          /* Empty State */
          <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-2xl border border-dashed border-horizon-mist bg-cloud-tint/60 px-6 py-16 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-alpine-blue/10 text-alpine-blue">
              <UtensilsCrossed className="h-8 w-8" />
            </div>
            <h3 className="text-card-h3 text-deep-navy">No dishes found</h3>
            <p className="text-body mt-2 text-mountain-slate">
              We couldn't find any menu items matching your current search or
              category filter.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="text-btn mt-6 cursor-pointer rounded-full bg-alpine-blue px-6 py-2.5 text-snow-white transition hover:bg-royal-sky"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
};

export default OursAllTypsFood;
