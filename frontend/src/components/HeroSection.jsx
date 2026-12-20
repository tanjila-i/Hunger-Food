import React, { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { Flame, ArrowRight, Star, Clock, ShieldCheck } from "lucide-react";
import { useFoodStore } from "../store/useFoodStore"; // Adjust import path if needed

const FALLBACK_DISH = {
  _id: null,
  name: "Smoky Double Burger",
  category: "Fast Food",
  price: 19,
  rating: 4.9,
  reviews: "2.4k+",
  prepTime: "25 min",
  badge: "Hot Deal",
  description: "Brioche bun • Aged cheddar • Fries",
  isAvailable: true,
  image:
    "https://plus.unsplash.com/premium_photo-1675283476222-6a1a01d6a0ba?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
};

const HeroSection = () => {
  const { foods, pagination, isLoading, getAllFoods } = useFoodStore();

  // Fetch available foods if store is empty
  useEffect(() => {
    if (foods.length === 0) {
      getAllFoods({ isAvailable: true, limit: 10 }).catch(() => {
        // Silently fall back to default hero showcase if API fails
      });
    }
  }, [foods.length, getAllFoods]);

  // Pick the best featured dish (prioritize Hot Deal / Bestseller, then highest rated)
  const featuredFood = useMemo(() => {
    if (!foods || foods.length === 0) return FALLBACK_DISH;

    const availableFoods = foods.filter((item) => item.isAvailable !== false);
    const pool = availableFoods.length > 0 ? availableFoods : foods;

    const highlighted =
      pool.find((item) =>
        ["hot deal", "bestseller", "chef's pick"].includes(
          item.badge?.toLowerCase(),
        ),
      ) || pool[0];

    return {
      ...FALLBACK_DISH,
      ...highlighted,
    };
  }, [foods]);

  // Dynamic metrics derived from store data
  const totalMenuCount = pagination?.totalFoods || foods.length || 24;
  const displayRating = featuredFood.rating || 4.9;
  const displayPrepTime = featuredFood.prepTime || "25 min";
  const displayPrice =
    typeof featuredFood.price === "number"
      ? featuredFood.price % 1 === 0
        ? `$${featuredFood.price}`
        : `$${featuredFood.price.toFixed(2)}`
      : "$19";

  // Map category to your existing routes
  const categoryRoute = useMemo(() => {
    const cat = featuredFood.category?.toLowerCase() || "";
    if (cat.includes("fast")) return "/fast-food";
    if (cat.includes("soup")) return "/soup";
    if (cat.includes("coffee")) return "/coffee";
    if (cat.includes("soft")) return "/soft-drink";
    return "/all-food";
  }, [featuredFood.category]);

  return (
    <section className="relative overflow-hidden bg-cloud-tint">
      {/* Subtle Decorative Warm Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-autumn-gold/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-alpine-blue/10 blur-3xl"
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-20 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Strong Headline, Subcopy & Actions */}
          <div className="lg:col-span-6">
            {/* Hot Deal / Promo Pill */}
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-horizon-mist bg-snow-white px-3.5 py-1.5 shadow-xs">
              <Flame className="h-4 w-4 text-alpine-blue" />
              <span className="text-badge uppercase tracking-wider text-deep-navy">
                Fresh &amp; Hot • {totalMenuCount}+ Dishes Ready
              </span>
            </div>

            {/* Strong Headline */}
            <h1 className="text-page-h1 tracking-tight text-deep-navy">
              Craving Something{" "}
              <span className="text-alpine-blue">Bold &amp; Delicious?</span>
            </h1>

            {/* Supporting Tagline */}
            <p className="text-body mt-5 max-w-xl text-mountain-slate">
              From sizzling gourmet burgers and rich artisan soups to freshly
              brewed coffee—crafted with farm-fresh ingredients and delivered
              piping hot straight to your table.
            </p>

            {/* Primary & Secondary CTA Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/all-food"
                className="text-btn inline-flex items-center gap-2 rounded-full bg-alpine-blue px-7 py-4 text-snow-white shadow-md transition-colors hover:bg-royal-sky"
              >
                <span>Explore Full Menu</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                to={categoryRoute}
                className="text-btn inline-flex items-center gap-2 rounded-full border border-horizon-mist bg-snow-white px-7 py-4 text-deep-navy transition-colors hover:border-alpine-blue hover:text-alpine-blue"
              >
                Order {featuredFood.category || "Fast Food"}
              </Link>
            </div>

            {/* Quick Trust & Delivery Metrics */}
            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-horizon-mist/70 pt-6 sm:max-w-md">
              <div>
                <div className="flex items-center gap-1 font-heading text-lg font-bold text-deep-navy">
                  <span>{displayRating}</span>
                  <Star className="h-4 w-4 fill-autumn-gold text-autumn-gold" />
                </div>
                <p className="text-caption text-mountain-slate">
                  {featuredFood.reviews || "2.4k+"} Reviews
                </p>
              </div>

              <div>
                <div className="flex items-center gap-1.5 font-heading text-lg font-bold text-deep-navy">
                  <Clock className="h-4 w-4 text-lake-teal" />
                  <span>{displayPrepTime}</span>
                </div>
                <p className="text-caption text-mountain-slate">
                  Avg. Prep &amp; Delivery
                </p>
              </div>

              <div>
                <div className="flex items-center gap-1.5 font-heading text-lg font-bold text-meadow-green">
                  <ShieldCheck className="h-4 w-4" />
                  <span>100%</span>
                </div>
                <p className="text-caption text-mountain-slate">
                  Fresh Kitchen
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Food Showcase Image & Floating Badges */}
          <div className="relative lg:col-span-6">
            <div className="relative mx-auto max-w-lg lg:max-w-none">
              {/* Main Food Image Frame */}
              <div className="overflow-hidden rounded-3xl border-4 border-snow-white bg-deep-navy shadow-2xl">
                {isLoading && foods.length === 0 ? (
                  <div className="h-[340px] w-full animate-pulse bg-horizon-mist/40 sm:h-[440px] lg:h-[490px]" />
                ) : (
                  <img
                    src={featuredFood.image || FALLBACK_DISH.image}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_DISH.image;
                    }}
                    alt={featuredFood.name}
                    className="h-[340px] w-full object-cover transition-transform duration-500 hover:scale-105 sm:h-[440px] lg:h-[490px]"
                  />
                )}
              </div>

              {/* Floating Top-Right Badge */}
              <div className="absolute -top-4 right-4 rounded-2xl bg-autumn-gold px-4 py-2.5 text-deep-navy shadow-lg sm:-right-4">
                <p className="text-badge uppercase tracking-wide">
                  {featuredFood.badge || "Chef's Pick"}
                </p>
                <p className="font-heading text-base font-extrabold">
                  {featuredFood.category || "Today's Special"}
                </p>
              </div>

              {/* Floating Bottom-Left Dish Card */}
              <div className="absolute -bottom-5 left-4 right-4 flex items-center justify-between gap-4 rounded-2xl border border-horizon-mist bg-snow-white/95 p-4 shadow-xl backdrop-blur-md sm:right-auto sm:w-85">
                <div className="min-w-0">
                  <span
                    className={`text-badge inline-block rounded-full px-2.5 py-1 ${
                      featuredFood.isAvailable !== false
                        ? "bg-meadow-green/15 text-forest-green"
                        : "bg-alpine-blue/15 text-alpine-blue"
                    }`}
                  >
                    {featuredFood.isAvailable !== false
                      ? "Available Now"
                      : "Sold Out"}
                  </span>
                  <h2 className="text-card-h3 mt-1.5 truncate">
                    {featuredFood.name}
                  </h2>
                  <p className="text-caption line-clamp-1 text-mountain-slate">
                    {featuredFood.description}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <span className="text-card-price text-alpine-blue">
                    {displayPrice}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
