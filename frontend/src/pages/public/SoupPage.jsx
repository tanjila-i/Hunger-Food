import React, { useState, useMemo, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Search,
  Flame,
  Star,
  Clock,
  ShoppingBag,
  Sparkles,
  Leaf,
  SlidersHorizontal,
  AlertCircle,
} from "lucide-react";
import { useFoodStore } from "../../store/useFoodStore";

const SOUP_IMAGES = [
  "https://images.unsplash.com/photo-1571809839227-b2ac3d261257?w=600&auto=format&fit=crop&q=60",
  "https://images.unsplash.com/photo-1613844237701-8f3664fc2eff?w=600&auto=format&fit=crop&q=60",
  "https://images.unsplash.com/photo-1701856625657-c010581ecbff?w=600&auto=format&fit=crop&q=60",
];

const getSoupImageUrl = (item, index = 0) => {
  const fallback = SOUP_IMAGES[index % SOUP_IMAGES.length];
  const candidate = item?.image || item?.images?.[0];
  if (!candidate) return fallback;
  if (typeof candidate === "string" && candidate.trim() !== "")
    return candidate;
  return candidate.url || candidate.secure_url || fallback;
};

const SUB_CATEGORIES = [
  "All",
  "Creamy",
  "Clear & Broth",
  "Spicy",
  "Vegetarian",
];

const SoupPage = () => {
  const navigate = useNavigate();
  const { foods, isLoading, error, getAllFoods } = useFoodStore();

  const [selectedSubCategory, setSelectedSubCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("featured");

  useEffect(() => {
    getAllFoods({ category: "Soup" }).catch(() => {});
  }, [getAllFoods]);

  const allSoups = useMemo(() => {
    return (foods || []).filter(
      (item) => item.category?.toLowerCase().trim() === "soup",
    );
  }, [foods]);

  const featuredSoup = useMemo(() => {
    return (
      allSoups.find((item) => item.isAvailable !== false) || allSoups[0] || null
    );
  }, [allSoups]);

  const filteredSoups = useMemo(() => {
    return allSoups
      .filter((item) => {
        const textBlob = `${item.name || ""} ${item.description || ""} ${
          item.subCategory || ""
        } ${item.badge || ""}`.toLowerCase();

        let matchesSubCategory = true;
        if (selectedSubCategory === "Creamy") {
          matchesSubCategory =
            textBlob.includes("cream") ||
            textBlob.includes("bisque") ||
            textBlob.includes("pumpkin") ||
            textBlob.includes("velvety");
        } else if (selectedSubCategory === "Clear & Broth") {
          matchesSubCategory =
            textBlob.includes("broth") ||
            textBlob.includes("clear") ||
            textBlob.includes("onion") ||
            textBlob.includes("noodle");
        } else if (selectedSubCategory === "Spicy") {
          matchesSubCategory =
            item.spiceLevel === "Hot" ||
            textBlob.includes("spicy") ||
            textBlob.includes("chili") ||
            textBlob.includes("tom yum") ||
            textBlob.includes("szechuan");
        } else if (selectedSubCategory === "Vegetarian") {
          matchesSubCategory =
            Boolean(item.isVeg) ||
            textBlob.includes("veg") ||
            textBlob.includes("pumpkin") ||
            textBlob.includes("mushroom");
        }

        const query = searchQuery.trim().toLowerCase();
        const matchesSearch =
          !query ||
          item.name?.toLowerCase().includes(query) ||
          item.description?.toLowerCase().includes(query);

        return matchesSubCategory && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === "price-low") return (a.price || 0) - (b.price || 0);
        if (sortBy === "price-high") return (b.price || 0) - (a.price || 0);
        if (sortBy === "rating") return (b.rating || 0) - (a.rating || 0);
        return 0;
      });
  }, [allSoups, selectedSubCategory, searchQuery, sortBy]);

  const handleOpenFoodInfo = (food) => {
    const id = food?._id || food?.id;
    if (!id) return;
    navigate(`/food-info/${id}`, { state: { food } });
  };

  const handleAddToCart = (e, food) => {
    e.stopPropagation();
    toast.success(`${food.name} added to your order!`, {
      style: {
        background: "#1e1c1b",
        color: "#faf9f8",
        border: "1px solid #c82824",
      },
      iconTheme: {
        primary: "#f6a61c",
        secondary: "#1e1c1b",
      },
    });
  };

  const handleResetFilters = () => {
    setSelectedSubCategory("All");
    setSearchQuery("");
    setSortBy("featured");
  };

  const featuredId = featuredSoup?._id || featuredSoup?.id;

  return (
    <div className="min-h-screen bg-snow-white text-ink">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-deep-navy via-royal-sky to-alpine-blue px-4 py-14 text-snow-white sm:px-8 lg:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <span className="text-badge inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-autumn-gold backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5" />
              FRESHLY SIMMERED DAILY
            </span>

            <h1 className="text-page-h1 !text-snow-white">
              Warm Bowls &amp; Artisan Soups
            </h1>

            <p className="text-body max-w-2xl text-horizon-mist">
              From velvety roasted bisques to bold, aromatic Asian broths—every
              bowl is slow-simmered to perfection and served piping hot with
              crusty artisan bread.
            </p>

            <div className="pt-2">
              <div className="relative max-w-xl">
                <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-mountain-slate" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search soups by flavor, ingredient, or style..."
                  className="text-form-input w-full rounded-full border border-horizon-mist/40 bg-snow-white py-3.5 pr-4 pl-12 text-ink shadow-lg placeholder:text-mountain-slate focus:border-autumn-gold focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="text-caption absolute top-1/2 right-4 -translate-y-1/2 cursor-pointer font-semibold text-alpine-blue hover:text-royal-sky"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Featured Bowl Preview Card */}
          <div className="lg:col-span-5">
            {featuredId ? (
              <Link
                to={`/food-info/${featuredId}`}
                state={{ food: featuredSoup }}
                className="block rounded-3xl border border-white/20 bg-deep-navy/40 p-3 shadow-2xl backdrop-blur-md transition hover:border-autumn-gold/60"
              >
                <img
                  src={getSoupImageUrl(featuredSoup, 0)}
                  alt={featuredSoup?.name || "Featured Soup Bowl"}
                  onError={(e) => {
                    e.currentTarget.src = SOUP_IMAGES[0];
                  }}
                  className="h-64 w-full rounded-2xl object-cover sm:h-72"
                />
                <div className="mt-3 flex items-center justify-between px-2 pb-1">
                  <div>
                    <p className="text-badge uppercase tracking-wider text-autumn-gold">
                      Today&apos;s Hot Bowl
                    </p>
                    <h2 className="font-heading text-lg font-semibold text-snow-white">
                      {featuredSoup?.name || "Artisan House Soup"}
                    </h2>
                  </div>
                  {featuredSoup?.price != null && (
                    <span className="rounded-full bg-alpine-blue px-3.5 py-1.5 font-heading text-sm font-bold text-snow-white">
                      ${Number(featuredSoup.price).toFixed(2)}
                    </span>
                  )}
                </div>
              </Link>
            ) : (
              <div className="rounded-3xl border border-white/20 bg-deep-navy/40 p-3 shadow-2xl backdrop-blur-md">
                <img
                  src={SOUP_IMAGES[0]}
                  alt="Featured Soup Bowl"
                  className="h-64 w-full rounded-2xl object-cover sm:h-72"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Filter & Sort Control Bar */}
      <section className="sticky top-0 z-20 border-b border-horizon-mist/60 bg-cloud-tint/95 px-4 py-4 backdrop-blur-md sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {SUB_CATEGORIES.map((subCategory) => {
              const isActive = selectedSubCategory === subCategory;
              return (
                <button
                  key={subCategory}
                  type="button"
                  onClick={() => setSelectedSubCategory(subCategory)}
                  className={`text-btn cursor-pointer rounded-full px-4 py-2.5 transition-all ${
                    isActive
                      ? "bg-alpine-blue text-snow-white shadow-sm"
                      : "border border-horizon-mist bg-snow-white text-deep-navy hover:border-alpine-blue hover:text-alpine-blue"
                  }`}
                >
                  {subCategory}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5 self-start md:self-auto">
            <SlidersHorizontal className="h-4 w-4 text-mountain-slate" />
            <label
              htmlFor="soup-sort"
              className="text-form-label text-mountain-slate"
            >
              Sort by:
            </label>
            <select
              id="soup-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="text-form-input cursor-pointer rounded-full border border-horizon-mist bg-snow-white px-4 py-2 text-deep-navy focus:border-alpine-blue focus:outline-none"
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>
      </section>

      {/* Main Soup Grid */}
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-caption text-mountain-slate">
            Showing{" "}
            <span className="font-semibold text-deep-navy">
              {filteredSoups.length}
            </span>{" "}
            {filteredSoups.length === 1 ? "bowl" : "bowls"}
            {selectedSubCategory !== "All" ? ` in ${selectedSubCategory}` : ""}
            {searchQuery.trim() ? ` for "${searchQuery.trim()}"` : ""}
          </p>

          {(selectedSubCategory !== "All" ||
            searchQuery.trim() ||
            sortBy !== "featured") && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-caption cursor-pointer font-semibold text-alpine-blue hover:underline"
            >
              Reset all filters
            </button>
          )}
        </div>

        {/* Error State */}
        {error && !isLoading && (
          <div className="mb-8 flex items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-red-800">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => getAllFoods({ category: "Soup" }).catch(() => {})}
              className="cursor-pointer rounded-full bg-red-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-800"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading Skeletons */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="animate-pulse overflow-hidden rounded-3xl border border-horizon-mist/50 bg-snow-white shadow-sm"
              >
                <div className="h-52 w-full bg-cloud-tint" />
                <div className="space-y-3 p-5">
                  <div className="h-5 w-2/3 rounded bg-cloud-tint" />
                  <div className="h-4 w-full rounded bg-cloud-tint" />
                  <div className="h-4 w-4/5 rounded bg-cloud-tint" />
                  <div className="flex items-center justify-between pt-3">
                    <div className="h-6 w-20 rounded bg-cloud-tint" />
                    <div className="h-10 w-28 rounded-full bg-cloud-tint" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredSoups.length === 0 ? (
          /* Empty State */
          <div className="rounded-3xl border border-dashed border-horizon-mist bg-cloud-tint/60 px-6 py-16 text-center">
            <Sparkles className="mx-auto mb-3 h-10 w-10 text-alpine-blue" />
            <h3 className="font-heading text-xl font-semibold text-deep-navy">
              No soups match your current filter
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-mountain-slate">
              Try clearing your search term or switching to another broth style
              to explore more simmering bowls.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-6 cursor-pointer rounded-full bg-alpine-blue px-6 py-2.5 text-sm font-semibold text-snow-white transition hover:bg-royal-sky"
            >
              Show All Soups
            </button>
          </div>
        ) : (
          /* Soup Cards Grid */
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSoups.map((food, index) => {
              const id = food?._id || food?.id;
              const isAvailable = food?.isAvailable !== false;
              const isSpicy =
                food?.spiceLevel === "Hot" ||
                food?.spiceLevel === "Spicy" ||
                /spicy|chili|tom yum|szechuan/i.test(
                  `${food?.name || ""} ${food?.badge || ""}`,
                );

              return (
                <article
                  key={id || index}
                  onClick={() => handleOpenFoodInfo(food)}
                  className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border border-horizon-mist/60 bg-snow-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-alpine-blue/50 hover:shadow-xl"
                >
                  <div>
                    <div className="relative h-52 w-full overflow-hidden bg-cloud-tint">
                      <img
                        src={getSoupImageUrl(food, index)}
                        alt={food?.name || "Soup"}
                        onError={(e) => {
                          e.currentTarget.src =
                            SOUP_IMAGES[index % SOUP_IMAGES.length];
                        }}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />

                      {/* Top Badges */}
                      <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                        {food?.badge && (
                          <span className="rounded-full bg-deep-navy/85 px-3 py-1 text-[11px] font-semibold text-autumn-gold backdrop-blur-xs">
                            {food.badge}
                          </span>
                        )}
                        {food?.isVeg && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-700/90 px-2.5 py-1 text-[11px] font-semibold text-white">
                            <Leaf className="h-3 w-3" />
                            Veg
                          </span>
                        )}
                        {isSpicy && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-700/90 px-2.5 py-1 text-[11px] font-semibold text-white">
                            <Flame className="h-3 w-3" />
                            Spicy
                          </span>
                        )}
                      </div>

                      {!isAvailable && (
                        <div className="absolute inset-0 flex items-center justify-center bg-deep-navy/65 backdrop-blur-[2px]">
                          <span className="rounded-full bg-snow-white px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-deep-navy">
                            Sold Out
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-heading text-lg font-semibold text-deep-navy transition-colors group-hover:text-alpine-blue">
                          {food?.name}
                        </h3>
                        {food?.price != null && (
                          <span className="shrink-0 font-heading text-lg font-bold text-alpine-blue">
                            ${Number(food.price).toFixed(2)}
                          </span>
                        )}
                      </div>

                      <p className="mt-2 line-clamp-2 text-sm text-mountain-slate">
                        {food?.description ||
                          "Slow-simmered house soup served hot with fresh garnishes."}
                      </p>

                      {/* Meta Row */}
                      <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-mountain-slate">
                        {food?.rating != null && (
                          <span className="inline-flex items-center gap-1 font-medium text-deep-navy">
                            <Star className="h-3.5 w-3.5 fill-autumn-gold text-autumn-gold" />
                            {Number(food.rating).toFixed(1)}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {food?.prepTime || "15–20 min"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="flex items-center justify-between border-t border-horizon-mist/40 px-5 py-3.5">
                    <Link
                      to={`/food-info/${id}`}
                      state={{ food }}
                      onClick={(e) => e.stopPropagation()}
                      className="text-xs font-semibold text-mountain-slate hover:text-alpine-blue"
                    >
                      View details
                    </Link>

                    <button
                      type="button"
                      disabled={!isAvailable}
                      onClick={(e) => handleAddToCart(e, food)}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-alpine-blue px-4 py-2 text-xs font-semibold text-snow-white transition hover:bg-royal-sky disabled:cursor-not-allowed disabled:bg-horizon-mist disabled:text-mountain-slate"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      {isAvailable ? "Add to Order" : "Unavailable"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default SoupPage;
