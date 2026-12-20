import React, { useEffect, useState } from "react";
import { useFoodStore } from "../../../store/useFoodStore";

const CATEGORIES = [
  "All",
  "Burgers",
  "Pizza",
  "Pasta",
  "Drinks",
  "Desserts",
  "Rice & Curry",
  "Snacks",
];

const AllPostFood = ({ onEdit, onView, onCreateNew }) => {
  const {
    foods,
    pagination,
    isLoading,
    isSubmitting,
    error,
    message,
    getAllFoods,
    toggleFoodAvailability,
    deleteFood,
    clearMessages,
  } = useFoodStore();

  // Filter & Pagination local state
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [availability, setAvailability] = useState("all"); // all | true | false
  const [sort, setSort] = useState("-createdAt");
  const [page, setPage] = useState(1);
  const [deletingId, setDeletingId] = useState(null);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch foods whenever filters or page change
  useEffect(() => {
    const params = {
      page,
      limit: 9,
      sort,
    };

    if (debouncedSearch) params.search = debouncedSearch;
    if (category !== "All") params.category = category;
    if (availability !== "all") params.isAvailable = availability;

    getAllFoods(params).catch(() => {});
  }, [debouncedSearch, category, availability, sort, page, getAllFoods]);

  // Auto-dismiss success/error banner after 4s
  useEffect(() => {
    if (!message && !error) return;
    const timer = setTimeout(() => clearMessages(), 4000);
    return () => clearTimeout(timer);
  }, [message, error, clearMessages]);

  const handleToggleStock = async (id) => {
    try {
      await toggleFoodAvailability(id);
    } catch {
      // Error is already stored in Zustand
    }
  };

  const handleDelete = async (food) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${food.name}"?`,
    );
    if (!confirmed) return;

    setDeletingId(food._id);
    try {
      await deleteFood(food._id);
    } catch {
      // Error is already stored in Zustand
    } finally {
      setDeletingId(null);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setCategory("All");
    setAvailability("all");
    setSort("-createdAt");
    setPage(1);
  };

  return (
    <section className="min-h-screen bg-snow-white px-4 py-8 md:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="text-badge inline-block rounded-full bg-cloud-tint px-3 py-1.5 text-alpine-blue">
              Menu Management
            </span>
            <h1 className="text-section-h2 mt-2">All Posted Foods</h1>
            <p className="text-caption mt-1 text-mountain-slate">
              Showing {pagination.count} of {pagination.totalFoods} items
            </p>
          </div>

          {onCreateNew && (
            <button
              onClick={onCreateNew}
              className="text-btn inline-flex items-center justify-center gap-2 rounded-full bg-alpine-blue px-6 py-3.5 text-snow-white transition-colors hover:bg-royal-sky"
            >
              <span>+</span>
              Add New Food
            </button>
          )}
        </div>

        {/* Alerts */}
        {(message || error) && (
          <div
            className={`mb-6 flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
              error
                ? "border-alpine-blue/30 bg-alpine-blue/10 text-royal-sky"
                : "border-meadow-green/30 bg-meadow-green/10 text-forest-green"
            }`}
          >
            <span className="font-medium">{error || message}</span>
            <button
              onClick={clearMessages}
              className="ml-4 text-xs font-semibold underline hover:opacity-75"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Filters & Search Bar */}
        <div className="mb-8 rounded-2xl border border-horizon-mist bg-cloud-tint/60 p-4 md:p-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            {/* Search */}
            <div className="md:col-span-5">
              <label className="text-form-label mb-1.5 block text-mountain-slate">
                Search Food
              </label>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or description..."
                className="text-form-input w-full rounded-xl border border-horizon-mist bg-snow-white px-4 py-2.5 text-ink placeholder:text-mountain-slate/60 focus:border-alpine-blue focus:outline-none focus:ring-2 focus:ring-alpine-blue/20"
              />
            </div>

            {/* Category */}
            <div className="md:col-span-3">
              <label className="text-form-label mb-1.5 block text-mountain-slate">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
                className="text-form-input w-full rounded-xl border border-horizon-mist bg-snow-white px-3.5 py-2.5 text-ink focus:border-alpine-blue focus:outline-none focus:ring-2 focus:ring-alpine-blue/20"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Availability */}
            <div className="md:col-span-2">
              <label className="text-form-label mb-1.5 block text-mountain-slate">
                Status
              </label>
              <select
                value={availability}
                onChange={(e) => {
                  setAvailability(e.target.value);
                  setPage(1);
                }}
                className="text-form-input w-full rounded-xl border border-horizon-mist bg-snow-white px-3.5 py-2.5 text-ink focus:border-alpine-blue focus:outline-none focus:ring-2 focus:ring-alpine-blue/20"
              >
                <option value="all">All Status</option>
                <option value="true">Available</option>
                <option value="false">Unavailable</option>
              </select>
            </div>

            {/* Sort */}
            <div className="md:col-span-2">
              <label className="text-form-label mb-1.5 block text-mountain-slate">
                Sort By
              </label>
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="text-form-input w-full rounded-xl border border-horizon-mist bg-snow-white px-3.5 py-2.5 text-ink focus:border-alpine-blue focus:outline-none focus:ring-2 focus:ring-alpine-blue/20"
              >
                <option value="-createdAt">Newest First</option>
                <option value="createdAt">Oldest First</option>
                <option value="price">Price: Low to High</option>
                <option value="-price">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Loading Skeleton */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-horizon-mist bg-white animate-pulse"
              >
                <div className="h-52 w-full bg-horizon-mist/40" />
                <div className="space-y-3 p-5">
                  <div className="h-4 w-24 rounded bg-horizon-mist/50" />
                  <div className="h-6 w-3/4 rounded bg-horizon-mist/60" />
                  <div className="h-4 w-full rounded bg-horizon-mist/40" />
                  <div className="flex items-center justify-between pt-3">
                    <div className="h-6 w-20 rounded bg-horizon-mist/60" />
                    <div className="h-8 w-24 rounded-full bg-horizon-mist/50" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : foods.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-horizon-mist bg-cloud-tint/40 px-6 py-16 text-center">
            <h3 className="text-card-h3">No food items found</h3>
            <p className="text-body mt-2 max-w-md text-mountain-slate">
              We couldn’t find any posted foods matching your current filters.
              Try clearing your search or adding a new dish.
            </p>
            <button
              onClick={resetFilters}
              className="text-btn mt-6 rounded-full border border-alpine-blue px-6 py-2.5 text-alpine-blue transition-colors hover:bg-alpine-blue hover:text-snow-white"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          /* Food Grid */
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {foods.map((food) => {
              const imageUrl =
                typeof food.image === "string"
                  ? food.image
                  : food.image?.url ||
                    "https://via.placeholder.com/600x400?text=No+Image";

              return (
                <article
                  key={food._id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-horizon-mist bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  {/* Image */}
                  <div className="relative h-52 w-full overflow-hidden bg-cloud-tint">
                    <img
                      src={imageUrl}
                      alt={food.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Availability Badge */}
                    <span
                      className={`text-badge absolute left-3 top-3 rounded-full px-3 py-1.5 text-snow-white shadow-sm ${
                        food.isAvailable ? "bg-meadow-green" : "bg-deep-navy/85"
                      }`}
                    >
                      {food.isAvailable ? "Available" : "Out of Stock"}
                    </span>

                    {/* Category Badge */}
                    {food.category && (
                      <span className="text-badge absolute right-3 top-3 rounded-full bg-autumn-gold px-3 py-1.5 text-deep-navy shadow-sm">
                        {food.category}
                      </span>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-card-h3 line-clamp-1">{food.name}</h3>
                      <span className="text-card-price shrink-0 text-alpine-blue">
                        ${Number(food.price).toFixed(2)}
                      </span>
                    </div>

                    <p className="text-caption mt-2 line-clamp-2 flex-1 text-mountain-slate">
                      {food.description || "No description provided."}
                    </p>

                    {/* Availability Toggle */}
                    <div className="mt-4 flex items-center justify-between border-t border-horizon-mist/60 pt-4">
                      <span className="text-caption font-medium text-ink">
                        Stock Status
                      </span>
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => handleToggleStock(food._id)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors disabled:opacity-50 ${
                          food.isAvailable
                            ? "bg-meadow-green"
                            : "bg-horizon-mist"
                        }`}
                        title="Toggle availability"
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            food.isAvailable ? "translate-x-6" : "translate-x-1"
                          }`}
                        />
                      </button>
                    </div>

                    {/* Actions */}
                    <div className="mt-4 flex items-center gap-2">
                      {onView && (
                        <button
                          onClick={() => onView(food)}
                          className="text-btn flex-1 rounded-xl border border-horizon-mist py-2.5 text-deep-navy transition-colors hover:bg-cloud-tint"
                        >
                          View
                        </button>
                      )}

                      {onEdit && (
                        <button
                          onClick={() => onEdit(food)}
                          className="text-btn flex-1 rounded-xl bg-lake-teal py-2.5 text-snow-white transition-opacity hover:opacity-90"
                        >
                          Edit
                        </button>
                      )}

                      <button
                        disabled={isSubmitting && deletingId === food._id}
                        onClick={() => handleDelete(food)}
                        className="text-btn flex-1 rounded-xl bg-alpine-blue/10 py-2.5 text-alpine-blue transition-colors hover:bg-alpine-blue hover:text-snow-white disabled:opacity-50"
                      >
                        {deletingId === food._id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!isLoading && pagination.totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="text-btn rounded-xl border border-horizon-mist bg-white px-4 py-2.5 text-deep-navy transition-colors hover:bg-cloud-tint disabled:cursor-not-allowed disabled:opacity-40"
            >
              Prev
            </button>

            <span className="text-caption px-4 font-medium text-mountain-slate">
              Page {pagination.currentPage} of {pagination.totalPages}
            </span>

            <button
              disabled={page >= pagination.totalPages}
              onClick={() =>
                setPage((p) => Math.min(pagination.totalPages, p + 1))
              }
              className="text-btn rounded-xl border border-horizon-mist bg-white px-4 py-2.5 text-deep-navy transition-colors hover:bg-cloud-tint disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default AllPostFood;
