import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Search,
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
  PackageCheck,
  Calendar,
  CreditCard,
  MapPin,
  User,
  Phone,
  Truck,
  X,
  Loader2,
  Receipt,
} from "lucide-react";
import toast from "react-hot-toast";
import { useOrderStore } from "../../../store/useOrderStore";

const CompletedOrders = () => {
  const {
    orders = [],
    selectedOrder,
    pagination = { totalOrders: 0, totalPages: 1, currentPage: 1 },
    isLoading,
    isSubmitting,
    getAllOrders,
    getSingleOrder,
    deleteOrder,
    clearSelectedOrder,
  } = useOrderStore();

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const limit = 10;

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch completed ("delivered") orders
  useEffect(() => {
    const fetchCompleted = async () => {
      try {
        await getAllOrders({
          status: "delivered",
          page,
          limit,
          ...(debouncedSearch ? { search: debouncedSearch } : {}),
        });
      } catch (err) {
        toast.error(err?.message || "Failed to load completed orders");
      }
    };

    fetchCompleted();
  }, [getAllOrders, page, debouncedSearch]);

  const handleViewDetails = async (orderId) => {
    setIsModalOpen(true);
    try {
      await getSingleOrder(orderId);
    } catch (err) {
      toast.error(err?.message || "Could not load order details");
      setIsModalOpen(false);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    clearSelectedOrder();
  };

  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to delete this order record?")) {
      return;
    }
    setDeletingId(orderId);
    try {
      await deleteOrder(orderId);
      toast.success("Order deleted successfully");
      if (selectedOrder?._id === orderId) {
        handleCloseModal();
      }
    } catch (err) {
      toast.error(err?.message || "Failed to delete order");
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatCurrency = (amount) => {
    return `$${Number(amount || 0).toFixed(2)}`;
  };

  const formatAddress = (addr) => {
    if (!addr) return "N/A";
    if (typeof addr === "string") return addr;
    return [addr.street, addr.area, addr.city, addr.postalCode]
      .filter(Boolean)
      .join(", ");
  };

  const getOrderTotal = (order) =>
    order?.totalAmount ?? order?.pricing?.total ?? 0;

  // Calculate revenue on the current page
  const pageRevenue = orders.reduce(
    (sum, order) => sum + getOrderTotal(order),
    0,
  );

  const totalPages = Math.max(1, pagination?.totalPages || 1);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header & Summary */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-meadow-green/10 text-meadow-green">
              <PackageCheck className="h-5 w-5" />
            </span>
            <h1 className="text-section-h2 text-deep-navy">Completed Orders</h1>
          </div>
          <p className="text-body mt-1 text-mountain-slate">
            History of all successfully delivered customer orders.
          </p>
        </div>

        {/* Summary Pills */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl border border-horizon-mist/60 bg-white px-4 py-2.5 shadow-sm">
            <p className="text-caption text-mountain-slate">Total Delivered</p>
            <p className="font-heading text-lg font-bold text-deep-navy">
              {pagination?.totalOrders ?? orders.length}
            </p>
          </div>
          <div className="rounded-xl border border-horizon-mist/60 bg-cloud-tint px-4 py-2.5 shadow-sm">
            <p className="text-caption text-mountain-slate">Page Revenue</p>
            <p className="font-heading text-lg font-bold text-meadow-green">
              {formatCurrency(pageRevenue)}
            </p>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-horizon-mist/60 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mountain-slate" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order #, customer name, or phone..."
            className="text-form-input w-full rounded-xl border border-horizon-mist bg-snow-white py-2.5 pl-10 pr-9 text-ink outline-none transition focus:border-alpine-blue focus:ring-2 focus:ring-alpine-blue/20"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-mountain-slate hover:text-deep-navy"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-badge inline-flex items-center gap-1.5 rounded-full bg-meadow-green/10 px-3 py-1.5 text-meadow-green">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Status: Delivered
          </span>
        </div>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-horizon-mist/60 bg-white p-8">
          <Loader2 className="h-8 w-8 animate-spin text-alpine-blue" />
          <p className="text-body mt-3 text-mountain-slate">
            Loading completed orders...
          </p>
        </div>
      ) : orders.length === 0 ? (
        /* Empty State */
        <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-horizon-mist/60 bg-white p-8 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-cloud-tint text-alpine-blue">
            <PackageCheck className="h-7 w-7" />
          </div>
          <h3 className="text-card-h3 mt-4 text-deep-navy">
            No completed orders found
          </h3>
          <p className="text-body mt-1 max-w-md text-mountain-slate">
            {debouncedSearch
              ? `No delivered orders matched "${debouncedSearch}". Try a different search term.`
              : "Delivered orders will appear here once deliveries are completed."}
          </p>
          {debouncedSearch && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="text-btn mt-4 cursor-pointer rounded-xl bg-alpine-blue px-4 py-2 text-white transition hover:bg-royal-sky"
            >
              Reset Search
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-horizon-mist/60 bg-white shadow-sm lg:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-horizon-mist/60 bg-cloud-tint/70 text-xs font-semibold uppercase tracking-wider text-deep-navy">
                    <th className="px-6 py-4">Order ID</th>
                    <th className="px-6 py-4">Customer</th>
                    <th className="px-6 py-4">Items</th>
                    <th className="px-6 py-4">Total</th>
                    <th className="px-6 py-4">Payment</th>
                    <th className="px-6 py-4">Delivered At</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-horizon-mist/40 text-sm">
                  {orders.map((order) => {
                    const total = getOrderTotal(order);
                    const customerName =
                      order.customer?.name ||
                      order.shippingAddress?.fullName ||
                      "Guest Customer";
                    const customerPhone =
                      order.shippingAddress?.phone ||
                      order.customer?.phone ||
                      "";
                    const isPaid = order.paymentStatus === "paid";
                    const isDeleting = isSubmitting && deletingId === order._id;

                    return (
                      <tr
                        key={order._id}
                        className="transition-colors hover:bg-cloud-tint/30"
                      >
                        {/* Order Number */}
                        <td className="whitespace-nowrap px-6 py-4 font-heading font-semibold text-deep-navy">
                          {order.orderNumber ||
                            `#${order._id?.slice(-6).toUpperCase()}`}
                        </td>

                        {/* Customer */}
                        <td className="px-6 py-4">
                          <div className="font-semibold text-ink">
                            {customerName}
                          </div>
                          {customerPhone && (
                            <div className="text-caption text-mountain-slate">
                              {customerPhone}
                            </div>
                          )}
                        </td>

                        {/* Items Count */}
                        <td className="px-6 py-4 text-mountain-slate">
                          <span className="font-medium text-ink">
                            {order.items?.length || 0}
                          </span>{" "}
                          {order.items?.length === 1 ? "item" : "items"}
                        </td>

                        {/* Total Price */}
                        <td className="whitespace-nowrap px-6 py-4 font-semibold text-deep-navy">
                          {formatCurrency(total)}
                        </td>

                        {/* Payment */}
                        <td className="whitespace-nowrap px-6 py-4">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-xs font-medium uppercase text-ink">
                              {order.paymentMethod || "N/A"}
                            </span>
                            <span
                              className={`inline-flex w-fit rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                isPaid
                                  ? "bg-meadow-green/10 text-meadow-green"
                                  : "bg-autumn-gold/15 text-deep-navy"
                              }`}
                            >
                              {order.paymentStatus || "pending"}
                            </span>
                          </div>
                        </td>

                        {/* Delivered At */}
                        <td className="whitespace-nowrap px-6 py-4 text-xs text-mountain-slate">
                          {formatDate(order.deliveredAt || order.updatedAt)}
                        </td>

                        {/* Actions */}
                        <td className="whitespace-nowrap px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleViewDetails(order._id)}
                              title="View Order Details"
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-horizon-mist px-2.5 py-1.5 text-xs font-medium text-deep-navy transition hover:bg-cloud-tint"
                            >
                              <Eye className="h-3.5 w-3.5 text-alpine-blue" />
                              View
                            </button>
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => handleDeleteOrder(order._id)}
                              title="Delete Order"
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-royal-sky/30 px-2.5 py-1.5 text-xs font-medium text-royal-sky transition hover:bg-royal-sky/10 disabled:opacity-50"
                            >
                              {isDeleting ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="h-3.5 w-3.5" />
                              )}
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card List */}
          <div className="space-y-4 lg:hidden">
            {orders.map((order) => {
              const total = getOrderTotal(order);
              const customerName =
                order.customer?.name ||
                order.shippingAddress?.fullName ||
                "Guest Customer";
              const isPaid = order.paymentStatus === "paid";
              const isDeleting = isSubmitting && deletingId === order._id;

              return (
                <div
                  key={order._id}
                  className="rounded-2xl border border-horizon-mist/60 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-heading text-sm font-bold text-deep-navy">
                        {order.orderNumber ||
                          `#${order._id?.slice(-6).toUpperCase()}`}
                      </p>
                      <p className="text-sm font-medium text-ink">
                        {customerName}
                      </p>
                    </div>
                    <p className="font-heading text-base font-bold text-meadow-green">
                      {formatCurrency(total)}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-mountain-slate">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(order.deliveredAt || order.updatedAt)}
                    </span>
                    <span className="inline-flex items-center gap-1 uppercase">
                      <CreditCard className="h-3.5 w-3.5" />
                      {order.paymentMethod || "N/A"} ·{" "}
                      <strong
                        className={
                          isPaid ? "text-meadow-green" : "text-deep-navy"
                        }
                      >
                        {order.paymentStatus || "pending"}
                      </strong>
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-end gap-2 border-t border-horizon-mist/40 pt-3">
                    <button
                      type="button"
                      onClick={() => handleViewDetails(order._id)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-horizon-mist px-3 py-1.5 text-xs font-medium text-deep-navy hover:bg-cloud-tint"
                    >
                      <Eye className="h-3.5 w-3.5 text-alpine-blue" />
                      Details
                    </button>
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => handleDeleteOrder(order._id)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-royal-sky/30 px-3 py-1.5 text-xs font-medium text-royal-sky hover:bg-royal-sky/10 disabled:opacity-50"
                    >
                      {isDeleting ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between rounded-2xl border border-horizon-mist/60 bg-white px-4 py-3 shadow-sm">
              <p className="text-xs text-mountain-slate">
                Page{" "}
                <span className="font-semibold text-deep-navy">{page}</span> of{" "}
                <span className="font-semibold text-deep-navy">
                  {totalPages}
                </span>
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1 || isLoading}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-horizon-mist px-3 py-1.5 text-xs font-medium text-deep-navy transition hover:bg-cloud-tint disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages || isLoading}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-horizon-mist px-3 py-1.5 text-xs font-medium text-deep-navy transition hover:bg-cloud-tint disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Order Details Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-deep-navy/50 p-4 backdrop-blur-2xs"
          onClick={handleCloseModal}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-horizon-mist bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-horizon-mist/60 pb-4">
              <div className="flex items-center gap-2">
                <Receipt className="h-5 w-5 text-meadow-green" />
                <h2 className="font-heading text-lg font-bold text-deep-navy">
                  {selectedOrder
                    ? `Order ${
                        selectedOrder.orderNumber ||
                        `#${selectedOrder._id?.slice(-6).toUpperCase()}`
                      }`
                    : "Order Details"}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                aria-label="Close modal"
                className="cursor-pointer rounded-lg p-1.5 text-mountain-slate transition hover:bg-cloud-tint hover:text-deep-navy"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {!selectedOrder ? (
              <div className="flex min-h-[220px] items-center justify-center">
                <Loader2 className="h-7 w-7 animate-spin text-alpine-blue" />
              </div>
            ) : (
              <div className="mt-5 space-y-5 text-sm">
                {/* Customer & Delivery Info */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-cloud-tint/70 p-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-mountain-slate">
                      Customer
                    </p>
                    <p className="mt-1.5 flex items-center gap-1.5 font-medium text-deep-navy">
                      <User className="h-4 w-4 text-alpine-blue" />
                      {selectedOrder.customer?.name ||
                        selectedOrder.shippingAddress?.fullName ||
                        "Guest Customer"}
                    </p>
                    {(selectedOrder.shippingAddress?.phone ||
                      selectedOrder.customer?.phone) && (
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-mountain-slate">
                        <Phone className="h-3.5 w-3.5" />
                        {selectedOrder.shippingAddress?.phone ||
                          selectedOrder.customer?.phone}
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl bg-cloud-tint/70 p-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-mountain-slate">
                      Delivery Address
                    </p>
                    <p className="mt-1.5 flex items-start gap-1.5 text-xs text-deep-navy">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-meadow-green" />
                      <span>
                        {formatAddress(selectedOrder.shippingAddress)}
                      </span>
                    </p>
                    {selectedOrder.rider?.name && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-mountain-slate">
                        <Truck className="h-3.5 w-3.5" />
                        Rider: {selectedOrder.rider.name}
                      </p>
                    )}
                  </div>
                </div>

                {/* Items */}
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-mountain-slate">
                    Items ({selectedOrder.items?.length || 0})
                  </p>
                  <div className="divide-y divide-horizon-mist/50 rounded-xl border border-horizon-mist/60">
                    {(selectedOrder.items || []).map((item, idx) => (
                      <div
                        key={item._id || item.productId || idx}
                        className="flex items-center justify-between px-4 py-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-deep-navy">
                            {item.name || item.title || "Item"}
                          </p>
                          <p className="text-mountain-slate">
                            Qty: {item.quantity || 1} ×{" "}
                            {formatCurrency(item.price || 0)}
                          </p>
                        </div>
                        <span className="font-semibold text-deep-navy">
                          {formatCurrency(
                            (item.price || 0) * (item.quantity || 1),
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Summary */}
                <div className="space-y-1.5 border-t border-horizon-mist/60 pt-4 text-xs">
                  <div className="flex justify-between text-mountain-slate">
                    <span>Delivered At</span>
                    <span className="font-medium text-deep-navy">
                      {formatDate(
                        selectedOrder.deliveredAt || selectedOrder.updatedAt,
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between text-mountain-slate">
                    <span>Payment</span>
                    <span className="font-medium uppercase text-deep-navy">
                      {selectedOrder.paymentMethod || "N/A"} (
                      {selectedOrder.paymentStatus || "pending"})
                    </span>
                  </div>
                  <div className="flex justify-between pt-1 text-base font-bold text-deep-navy">
                    <span>Total</span>
                    <span className="text-meadow-green">
                      {formatCurrency(getOrderTotal(selectedOrder))}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CompletedOrders;
