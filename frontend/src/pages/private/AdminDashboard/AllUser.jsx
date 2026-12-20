import React, { useEffect, useState } from "react";
import {
  Search,
  Users,
  ShieldCheck,
  UserCheck,
  UserX,
  Mail,
  Phone,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Filter,
  RefreshCw,
} from "lucide-react";
import { useAuthStore } from "../../../store/useAuthStore";

const AllUser = () => {
  const {
    users = [],
    pagination = {},
    isLoading,
    error,
    getAllUsers,
  } = useAuthStore();

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;

  // Fetch users whenever page or filters change (with 350ms debounce for search)
  useEffect(() => {
    const timer = setTimeout(() => {
      const params = {
        page,
        limit,
        ...(search.trim() && { search: search.trim() }),
        ...(roleFilter && { role: roleFilter }),
        ...(statusFilter !== "" && { isVerified: statusFilter }),
      };

      getAllUsers(params).catch(() => {});
    }, 350);

    return () => clearTimeout(timer);
  }, [page, search, roleFilter, statusFilter, getAllUsers]);

  const handleResetFilters = () => {
    setSearch("");
    setRoleFilter("");
    setStatusFilter("");
    setPage(1);
  };

  const totalUsers = pagination?.totalUsers ?? users.length;
  const totalPages = pagination?.totalPages ?? 1;
  const currentPage = pagination?.currentPage ?? page;

  const getAvatar = (user) =>
    user.image || user.avatar?.url || user.avatar || user.profilePic;

  const getInitials = (name) =>
    (name || "U")
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-snow-white p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header Section */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-section-h2 text-deep-navy">All Users</h1>
            <p className="text-body mt-1 text-mountain-slate">
              Manage registered customers, staff, and account verification
              statuses.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <div className="flex items-center gap-2 rounded-xl border border-horizon-mist bg-cloud-tint px-4 py-2.5">
              <Users className="h-5 w-5 text-alpine-blue" />
              <span className="text-btn text-deep-navy">
                {totalUsers} {totalUsers === 1 ? "User" : "Users"}
              </span>
            </div>

            <button
              type="button"
              onClick={() => getAllUsers({ page: currentPage, limit })}
              disabled={isLoading}
              title="Refresh list"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-horizon-mist bg-white text-deep-navy transition hover:border-alpine-blue hover:text-alpine-blue disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
              />
            </button>
          </div>
        </div>

        {/* Search & Filters Bar */}
        <div className="rounded-2xl border border-horizon-mist/70 bg-white p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            {/* Search Input */}
            <div className="relative md:col-span-6">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-mountain-slate" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by name, email, or phone..."
                className="text-form-input w-full rounded-xl border border-horizon-mist bg-snow-white py-2.5 pr-4 pl-10 text-ink placeholder:text-mountain-slate focus:border-alpine-blue focus:bg-white focus:outline-none"
              />
            </div>

            {/* Role Filter */}
            <div className="relative md:col-span-2">
              <select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setPage(1);
                }}
                className="text-form-input w-full rounded-xl border border-horizon-mist bg-snow-white px-3.5 py-2.5 text-ink focus:border-alpine-blue focus:bg-white focus:outline-none"
              >
                <option value="">All Roles</option>
                <option value="user">User</option>
                <option value="admin">Admin</option>
                <option value="delivery">Delivery</option>
              </select>
            </div>

            {/* Verification Status Filter */}
            <div className="relative md:col-span-2">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="text-form-input w-full rounded-xl border border-horizon-mist bg-snow-white px-3.5 py-2.5 text-ink focus:border-alpine-blue focus:bg-white focus:outline-none"
              >
                <option value="">All Status</option>
                <option value="true">Verified</option>
                <option value="false">Unverified</option>
              </select>
            </div>

            {/* Reset Button */}
            <div className="md:col-span-2">
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-btn flex h-full w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-horizon-mist bg-cloud-tint px-4 py-2.5 text-deep-navy transition hover:bg-horizon-mist/40"
              >
                <Filter className="h-4 w-4 text-alpine-blue" />
                Reset
              </button>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="rounded-xl border border-alpine-blue/30 bg-alpine-blue/10 px-4 py-3 text-alpine-blue">
            <p className="text-body font-medium">{error}</p>
          </div>
        )}

        {/* Desktop Table View */}
        <div className="hidden overflow-hidden rounded-2xl border border-horizon-mist/70 bg-white shadow-sm md:block">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-horizon-mist/70 bg-cloud-tint/80 text-deep-navy">
                  <th className="text-caption px-6 py-4 font-semibold tracking-wider uppercase">
                    User
                  </th>
                  <th className="text-caption px-6 py-4 font-semibold tracking-wider uppercase">
                    Contact
                  </th>
                  <th className="text-caption px-6 py-4 font-semibold tracking-wider uppercase">
                    Role
                  </th>
                  <th className="text-caption px-6 py-4 font-semibold tracking-wider uppercase">
                    Status
                  </th>
                  <th className="text-caption px-6 py-4 font-semibold tracking-wider uppercase">
                    Joined
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-horizon-mist/50">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, idx) => (
                    <tr key={idx} className="animate-pulse">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-horizon-mist/50" />
                          <div className="space-y-2">
                            <div className="h-4 w-32 rounded bg-horizon-mist/50" />
                            <div className="h-3 w-24 rounded bg-horizon-mist/40" />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 w-40 rounded bg-horizon-mist/50" />
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-6 w-16 rounded-full bg-horizon-mist/50" />
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-6 w-20 rounded-full bg-horizon-mist/50" />
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 w-24 rounded bg-horizon-mist/50" />
                      </td>
                    </tr>
                  ))
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-14 text-center">
                      <Users className="mx-auto h-10 w-10 text-mountain-slate/60" />
                      <p className="text-card-h3 mt-3 text-deep-navy">
                        No users found
                      </p>
                      <p className="text-caption mt-1 text-mountain-slate">
                        Try adjusting your search query or filter criteria.
                      </p>
                    </td>
                  </tr>
                ) : (
                  users.map((user) => {
                    const avatarUrl = getAvatar(user);
                    return (
                      <tr
                        key={user._id}
                        className="transition-colors hover:bg-cloud-tint/40"
                      >
                        {/* User Info */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3.5">
                            {avatarUrl ? (
                              <img
                                src={avatarUrl}
                                alt={user.name}
                                className="h-10 w-10 rounded-full border border-horizon-mist object-cover"
                              />
                            ) : (
                              <div className="text-btn flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-alpine-blue/10 text-alpine-blue">
                                {getInitials(user.name)}
                              </div>
                            )}
                            <div>
                              <p className="text-body font-semibold text-deep-navy">
                                {user.name || "Unnamed User"}
                              </p>
                              {user.address && (
                                <p className="text-caption flex items-center gap-1 text-mountain-slate">
                                  <MapPin className="h-3.5 w-3.5 shrink-0 text-lake-teal" />
                                  <span className="max-w-[200px] truncate">
                                    {typeof user.address === "string"
                                      ? user.address
                                      : user.address?.street || "N/A"}
                                  </span>
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Contact */}
                        <td className="px-6 py-4">
                          <div className="space-y-1">
                            <p className="text-caption flex items-center gap-1.5 text-ink">
                              <Mail className="h-3.5 w-3.5 text-mountain-slate" />
                              {user.email}
                            </p>
                            {user.phone && (
                              <p className="text-caption flex items-center gap-1.5 text-mountain-slate">
                                <Phone className="h-3.5 w-3.5 text-mountain-slate" />
                                {user.phone}
                              </p>
                            )}
                          </div>
                        </td>

                        {/* Role */}
                        <td className="px-6 py-4">
                          <span
                            className={`text-badge inline-flex items-center gap-1 rounded-full px-3 py-1 uppercase ${
                              user.role === "admin"
                                ? "bg-deep-navy text-white"
                                : user.role === "delivery"
                                  ? "bg-lake-teal/15 text-lake-teal"
                                  : "bg-cloud-tint text-alpine-blue"
                            }`}
                          >
                            {user.role === "admin" && (
                              <ShieldCheck className="h-3.5 w-3.5" />
                            )}
                            {user.role || "user"}
                          </span>
                        </td>

                        {/* Verification & Account Status */}
                        <td className="px-6 py-4">
                          <div className="flex flex-col items-start gap-1.5">
                            {user.isVerified ? (
                              <span className="text-badge inline-flex items-center gap-1 rounded-full bg-meadow-green/15 px-2.5 py-1 text-meadow-green">
                                <UserCheck className="h-3.5 w-3.5" />
                                Verified
                              </span>
                            ) : (
                              <span className="text-badge inline-flex items-center gap-1 rounded-full bg-autumn-gold/20 px-2.5 py-1 text-deep-navy">
                                <UserX className="h-3.5 w-3.5 text-autumn-gold" />
                                Unverified
                              </span>
                            )}
                            {user.status && user.status !== "active" && (
                              <span className="text-badge rounded-full bg-horizon-mist/30 px-2.5 py-0.5 text-mountain-slate capitalize">
                                {user.status}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Joined Date */}
                        <td className="text-caption px-6 py-4 text-mountain-slate">
                          {formatDate(user.createdAt)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Card View */}
        <div className="space-y-3 md:hidden">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="animate-pulse space-y-3 rounded-2xl border border-horizon-mist/70 bg-white p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-full bg-horizon-mist/50" />
                  <div className="space-y-2">
                    <div className="h-4 w-32 rounded bg-horizon-mist/50" />
                    <div className="h-3 w-40 rounded bg-horizon-mist/40" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="h-6 w-16 rounded-full bg-horizon-mist/50" />
                  <div className="h-6 w-20 rounded-full bg-horizon-mist/50" />
                </div>
              </div>
            ))
          ) : users.length === 0 ? (
            <div className="rounded-2xl border border-horizon-mist/70 bg-white px-4 py-12 text-center">
              <Users className="mx-auto h-10 w-10 text-mountain-slate/60" />
              <p className="text-card-h3 mt-3 text-deep-navy">No users found</p>
              <p className="text-caption mt-1 text-mountain-slate">
                Try adjusting your search query or filter criteria.
              </p>
            </div>
          ) : (
            users.map((user) => {
              const avatarUrl = getAvatar(user);
              return (
                <div
                  key={user._id}
                  className="space-y-3 rounded-2xl border border-horizon-mist/70 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt={user.name}
                          className="h-11 w-11 rounded-full border border-horizon-mist object-cover"
                        />
                      ) : (
                        <div className="text-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-alpine-blue/10 text-alpine-blue">
                          {getInitials(user.name)}
                        </div>
                      )}
                      <div>
                        <p className="text-body font-semibold text-deep-navy">
                          {user.name || "Unnamed User"}
                        </p>
                        <p className="text-caption text-mountain-slate">
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span
                      className={`text-badge inline-flex items-center gap-1 rounded-full px-2.5 py-1 uppercase ${
                        user.role === "admin"
                          ? "bg-deep-navy text-white"
                          : user.role === "delivery"
                            ? "bg-lake-teal/15 text-lake-teal"
                            : "bg-cloud-tint text-alpine-blue"
                      }`}
                    >
                      {user.role || "user"}
                    </span>

                    {user.isVerified ? (
                      <span className="text-badge inline-flex items-center gap-1 rounded-full bg-meadow-green/15 px-2.5 py-1 text-meadow-green">
                        <UserCheck className="h-3.5 w-3.5" />
                        Verified
                      </span>
                    ) : (
                      <span className="text-badge inline-flex items-center gap-1 rounded-full bg-autumn-gold/20 px-2.5 py-1 text-deep-navy">
                        <UserX className="h-3.5 w-3.5 text-autumn-gold" />
                        Unverified
                      </span>
                    )}

                    {user.phone && (
                      <span className="text-caption ml-auto flex items-center gap-1 text-mountain-slate">
                        <Phone className="h-3.5 w-3.5" />
                        {user.phone}
                      </span>
                    )}
                  </div>

                  <div className="text-caption flex items-center justify-between border-t border-horizon-mist/40 pt-2 text-mountain-slate">
                    <span>Joined: {formatDate(user.createdAt)}</span>
                    {user.status && (
                      <span className="capitalize">{user.status}</span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-horizon-mist/70 bg-white px-5 py-4 shadow-sm sm:flex-row">
            <p className="text-caption text-mountain-slate">
              Showing page{" "}
              <span className="font-semibold text-deep-navy">
                {currentPage}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-deep-navy">{totalPages}</span>{" "}
              ({totalUsers} total {totalUsers === 1 ? "user" : "users"})
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage <= 1 || isLoading}
                className="text-btn inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-horizon-mist bg-snow-white px-3.5 py-2 text-deep-navy transition hover:border-alpine-blue hover:bg-cloud-tint hover:text-alpine-blue disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>

              {/* Page Numbers */}
              <div className="hidden items-center gap-1 sm:flex">
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(
                    (p) =>
                      p === 1 ||
                      p === totalPages ||
                      Math.abs(p - currentPage) <= 1,
                  )
                  .reduce((acc, p, idx, arr) => {
                    if (idx > 0 && p - arr[idx - 1] > 1) {
                      acc.push("ellipsis-" + p);
                    }
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((item) =>
                    typeof item === "string" ? (
                      <span
                        key={item}
                        className="px-2 text-sm text-mountain-slate"
                      >
                        ...
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setPage(item)}
                        disabled={isLoading}
                        className={`text-btn h-9 w-9 cursor-pointer rounded-xl transition ${
                          currentPage === item
                            ? "bg-alpine-blue text-white shadow-sm"
                            : "border border-horizon-mist bg-white text-deep-navy hover:bg-cloud-tint"
                        }`}
                      >
                        {item}
                      </button>
                    ),
                  )}
              </div>

              <button
                type="button"
                onClick={() =>
                  setPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={currentPage >= totalPages || isLoading}
                className="text-btn inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-horizon-mist bg-snow-white px-3.5 py-2 text-deep-navy transition hover:border-alpine-blue hover:bg-cloud-tint hover:text-alpine-blue disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AllUser;
