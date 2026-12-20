import React, { useCallback, useEffect, useState } from "react";
import {
  Truck,
  Package,
  MapPin,
  Phone,
  CheckCircle2,
  Clock,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
  DollarSign,
  AlertCircle,
  Loader2,
  Navigation,
  ShoppingBag,
} from "lucide-react";
import toast from "react-hot-toast";
import { useOrderStore } from "../../../store/useOrderStore";

const STATUS_TABS = [
  { label: "All Assigned", value: "" },
  { label: "Confirmed / Preparing", value: "confirmed" },
  { label: "Out for Delivery", value: "out_for_delivery" },
  { label: "Delivered", value: "delivered" },
];

const STATUS_STYLES = {
  pending: {
    label: "Pending",
    badge: "bg-autumn-gold/15 text-deep-navy border border-autumn-gold/30",
    dot: "bg-autumn-gold",
  },
  confirmed: {
    label: "Confirmed",
    badge: "bg-forest-green/10 text-forest-green border border-forest-green/25",
    dot: "bg-forest-green",
  },
  preparing: {
    label: "Preparing",
    badge: "bg-lake-teal/15 text-lake-teal border border-lake-teal/30",
    dot: "bg-lake-teal",
  },
  out_for_delivery: {
    label: "Out for Delivery",
    badge: "bg-alpine-blue/10 text-alpine-blue border border-alpine-blue/25",
    dot: "bg-alpine-blue",
  },
  delivered: {
    label: "Delivered",
    badge: "bg-meadow-green/10 text-meadow-green border border-meadow-green/25",
    dot: "bg-meadow-green",
  },
  cancelled: {
    label: "Cancelled",
    badge: "bg-royal-sky/10 text-royal-sky border border-royal-sky/25",
    dot: "bg-royal-sky",
  },
};

const DeliveryDashboard = () => {
  const {
    orders = [],
    selectedOrder,
    pagination = { totalOrders: 0, totalPages: 1, currentPage: 1 },
    isLoading,
    isSubmitting,
    error,
    getDeliveryOrders,
    getSingleOrder,
    updateOrderStatus,
    clearSelectedOrder,
    clearMessages,
  } = useOrderStore();

  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [updatingId, setUpdatingId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const limit = 8;

  const fetchAssignedOrders = useCallback(
    async (currentStatus = statusFilter, currentPage = page) => {
      try {
        const params = { page: currentPage, limit };
        if (currentStatus) params.status = currentStatus;
        await getDeliveryOrders(params);
      } catch (err) {
        toast.error(err?.message || "Failed to load deliveries");
      }
    },
    [getDeliveryOrders, page, statusFilter],
  );

  useEffect(() => {
    fetchAssignedOrders(statusFilter, page);
    return () => clearMessages();
  }, [clearMessages, fetchAssignedOrders, page, statusFilter]);

  const handleTabChange = (newStatus) => {
    setStatusFilter(newStatus);
    setPage(1);
  };

  const handleStatusUpdate = async (
    order,
    nextOrderStatus,
    markPaid = false,
  ) => {
    setUpdatingId(order._id);
    try {
      const payload = { orderStatus: nextOrderStatus };
      if (
        markPaid ||
        (nextOrderStatus === "delivered" && order.paymentMethod === "cod")
      ) {
        payload.paymentStatus = "paid";
      }

      const res = await updateOrderStatus(order._id, payload);
      toast.success(
        res?.message ||
          `Order marked as ${nextOrderStatus.replaceAll("_", " ")}`,
      );
    } catch (err) {
      toast.error(err?.message || "Could not update delivery status");
    } finally {
      setUpdatingId(null);
    }
  };

  const handlePaymentToggle = async (order) => {
    setUpdatingId(order._id);
    try {
      const nextPaymentStatus =
        order.paymentStatus === "paid" ? "pending" : "paid";
      const res = await updateOrderStatus(order._id, {
        orderStatus: order.orderStatus,
        paymentStatus: nextPaymentStatus,
      });
      toast.success(res?.message || `Payment marked as ${nextPaymentStatus}`);
    } catch (err) {
      toast.error(err?.message || "Could not update payment status");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleOpenDetails = async (orderId) => {
    setIsModalOpen(true);
    try {
      await getSingleOrder(orderId);
    } catch (err) {
      toast.error(err?.message || "Failed to load order details");
      setIsModalOpen(false);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    clearSelectedOrder();
  };

  // Summary counts from current list
  const activeCount = orders.filter((o) =>
    ["confirmed", "preparing", "out_for_delivery"].includes(o.orderStatus),
  ).length;
  const outForDeliveryCount = orders.filter(
    (o) => o.orderStatus === "out_for_delivery",
  ).length;
  const deliveredCount = orders.filter(
    (o) => o.orderStatus === "delivered",
  ).length;

  const formatCurrency = (amount) =>
    `৳${Number(amount || 0).toLocaleString("en-BD", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}`;

  const formatAddress = (shippingAddress) => {
    if (!shippingAddress) return "No address provided";
    if (typeof shippingAddress === "string") return shippingAddress;
    const { street, area, city, postalCode } = shippingAddress;
    return [street, area, city, postalCode].filter(Boolean).join(", ");
  };

  const getMapsUrl = (shippingAddress) => {
    const query = encodeURIComponent(formatAddress(shippingAddress));
    return `https://www.google.com/maps/search/?api=1&query=${query}`;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const totalPages = Math.max(1, pagination?.totalPages || 1);

  return (
    <div className="min-h-screen bg-snow-white py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-cloud-tint px-3 py-1 text-badge text-alpine-blue mb-2">
              <Truck className="h-3.5 w-3.5" />
              <span>Delivery Partner Portal</span>
            </div>
            <h1 className="text-section-h2 text-deep-navy">
              Assigned Deliveries
            </h1>
            <p className="text-body text-mountain-slate mt-1">
              Manage your active food deliveries, collect COD payments, and
              update drop-off status.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchAssignedOrders(statusFilter, page)}
            disabled={isLoading}
            className="text-btn inline-flex items-center justify-center gap-2 self-start rounded-xl border border-horizon-mist bg-white px-4 py-2.5 text-deep-navy shadow-xs transition hover:bg-cloud-tint disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw
              className={`h-4 w-4 text-alpine-blue ${isLoading ? "animate-spin" : ""}`}
            />
            <span>Refresh Queue</span>
          </button>
        </div>

        {/* Summary Stats */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-horizon-mist/60 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-caption font-semibold text-mountain-slate">
                Total Assigned
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cloud-tint text-alpine-blue">
                <Package className="h-5 w-5" />
              </div>
            </div>
            <p className="text-card-h3 mt-3 text-deep-navy">
              {pagination?.totalOrders ?? orders.length}
            </p>
          </div>

          <div className="rounded-2xl border border-horizon-mist/60 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-caption font-semibold text-mountain-slate">
                Active Queue
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lake-teal/15 text-lake-teal">
                <Clock className="h-5 w-5" />
              </div>
            </div>
            <p className="text-card-h3 mt-3 text-deep-navy">{activeCount}</p>
          </div>

          <div className="rounded-2xl border border-horizon-mist/60 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-caption font-semibold text-mountain-slate">
                On The Way
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-alpine-blue/10 text-alpine-blue">
                <Navigation className="h-5 w-5" />
              </div>
            </div>
            <p className="text-card-h3 mt-3 text-deep-navy">
              {outForDeliveryCount}
            </p>
          </div>

          <div className="rounded-2xl border border-horizon-mist/60 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-caption font-semibold text-mountain-slate">
                Completed (Page)
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-meadow-green/10 text-meadow-green">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            </div>
            <p className="text-card-h3 mt-3 text-deep-navy">{deliveredCount}</p>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-horizon-mist/60 pb-4">
          {STATUS_TABS.map((tab) => {
            const isActive = statusFilter === tab.value;
            return (
              <button
                key={tab.value || "all"}
                type="button"
                onClick={() => handleTabChange(tab.value)}
                className={`text-btn rounded-full px-4 py-2.5 transition cursor-pointer ${
                  isActive
                    ? "bg-alpine-blue text-white shadow-xs"
                    : "bg-white text-mountain-slate border border-horizon-mist/70 hover:bg-cloud-tint hover:text-deep-navy"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-royal-sky/30 bg-royal-sky/10 p-4 text-royal-sky">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span className="text-body font-medium">{error}</span>
            </div>
            <button
              type="button"
              onClick={() => fetchAssignedOrders(statusFilter, page)}
              className="text-btn cursor-pointer underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Content */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="animate-pulse rounded-2xl border border-horizon-mist/60 bg-white p-6 shadow-xs"
              >
                <div className="flex justify-between">
                  <div className="h-5 w-28 rounded bg-horizon-mist/40" />
                  <div className="h-6 w-24 rounded-full bg-horizon-mist/40" />
                </div>
                <div className="mt-4 space-y-2.5">
                  <div className="h-4 w-2/3 rounded bg-horizon-mist/30" />
                  <div className="h-14 w-full rounded-xl bg-cloud-tint" />
                </div>
                <div className="mt-5 flex justify-end gap-2">
                  <div className="h-9 w-24 rounded-xl bg-horizon-mist/40" />
                  <div className="h-9 w-32 rounded-xl bg-horizon-mist/50" />
                </div>
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-horizon-mist/60 bg-white px-6 py-16 text-center shadow-xs">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-cloud-tint text-alpine-blue">
              <Package className="h-8 w-8" />
            </div>
            <h3 className="text-card-h3 mt-4 text-deep-navy">
              No Assigned Deliveries
            </h3>
            <p className="text-body mt-1 max-w-md text-mountain-slate">
              {statusFilter
                ? `No orders found under "${statusFilter.replaceAll("_", " ")}".`
                : "You don't have any assigned deliveries right now."}
            </p>
            {statusFilter && (
              <button
                type="button"
                onClick={() => handleTabChange("")}
                className="text-btn mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-alpine-blue px-5 py-2.5 text-white transition hover:bg-royal-sky"
              >
                Show All Assigned
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {orders.map((order) => {
                const statusMeta =
                  STATUS_STYLES[order.orderStatus] || STATUS_STYLES.pending;
                const isBusy = isSubmitting && updatingId === order._id;
                const isPaid = order.paymentStatus === "paid";
                const isCod = order.paymentMethod?.toLowerCase() === "cod";
                const totalItems =
                  order.items?.reduce((sum, i) => sum + (i.quantity || 1), 0) ||
                  0;
                const phone =
                  order.shippingAddress?.phone || order.customer?.phone || "";

                return (
                  <div
                    key={order._id}
                    className="flex flex-col justify-between rounded-2xl border border-horizon-mist/70 bg-white p-5 shadow-xs transition hover:border-alpine-blue/40"
                  >
                    <div>
                      {/* Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-heading text-base font-bold text-deep-navy">
                              #
                              {order.orderNumber ||
                                order._id?.slice(-6).toUpperCase()}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusMeta.badge}`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`}
                              />
                              {statusMeta.label}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-mountain-slate">
                            {formatDate(order.createdAt)}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="font-heading text-lg font-bold text-deep-navy">
                            {formatCurrency(order.totalAmount)}
                          </p>
                          <span
                            className={`mt-0.5 inline-block rounded-md px-2 py-0.5 text-xs font-medium ${
                              isPaid
                                ? "bg-meadow-green/10 text-meadow-green"
                                : "bg-autumn-gold/15 text-deep-navy"
                            }`}
                          >
                            {isCod ? "COD" : order.paymentMethod || "Online"} ·{" "}
                            {isPaid ? "Paid" : "Pending"}
                          </span>
                        </div>
                      </div>

                      {/* Customer & Address */}
                      <div className="mt-4 space-y-2 rounded-xl bg-cloud-tint/70 p-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-deep-navy">
                            {order.customer?.name ||
                              order.shippingAddress?.fullName ||
                              "Customer"}
                          </p>
                          {phone && (
                            <a
                              href={`tel:${phone}`}
                              className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-alpine-blue shadow-2xs transition hover:bg-alpine-blue hover:text-white"
                            >
                              <Phone className="h-3.5 w-3.5" />
                              {phone}
                            </a>
                          )}
                        </div>

                        <div className="flex items-start justify-between gap-2 text-xs text-mountain-slate">
                          <div className="flex items-start gap-1.5">
                            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-alpine-blue" />
                            <span>{formatAddress(order.shippingAddress)}</span>
                          </div>
                          <a
                            href={getMapsUrl(order.shippingAddress)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex shrink-0 items-center gap-1 font-medium text-alpine-blue hover:underline"
                          >
                            <Navigation className="h-3 w-3" />
                            Route
                          </a>
                        </div>
                      </div>

                      {/* Items summary */}
                      <div className="mt-3 flex items-center justify-between text-xs text-mountain-slate">
                        <span className="inline-flex items-center gap-1.5">
                          <ShoppingBag className="h-3.5 w-3.5 text-alpine-blue" />
                          {totalItems} {totalItems === 1 ? "item" : "items"}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleOpenDetails(order._id)}
                          className="inline-flex cursor-pointer items-center gap-1 font-medium text-alpine-blue hover:underline"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Details
                        </button>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-horizon-mist/50 pt-4">
                      {isCod && order.orderStatus !== "cancelled" && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handlePaymentToggle(order)}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                            isPaid
                              ? "border-horizon-mist bg-white text-mountain-slate hover:bg-cloud-tint"
                              : "border-meadow-green/40 bg-meadow-green/10 text-meadow-green hover:bg-meadow-green hover:text-white"
                          }`}
                        >
                          <DollarSign className="h-3.5 w-3.5" />
                          {isPaid ? "Paid" : "Collect COD"}
                        </button>
                      )}

                      {["pending", "confirmed", "preparing"].includes(
                        order.orderStatus,
                      ) && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleStatusUpdate(order, "out_for_delivery")
                          }
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-alpine-blue px-4 py-2 text-xs font-semibold text-white transition hover:bg-royal-sky disabled:opacity-50"
                        >
                          {isBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Truck className="h-3.5 w-3.5" />
                          )}
                          Start Delivery
                        </button>
                      )}

                      {order.orderStatus === "out_for_delivery" && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleStatusUpdate(order, "delivered", isCod)
                          }
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-meadow-green px-4 py-2 text-xs font-semibold text-white transition hover:bg-forest-green disabled:opacity-50"
                        >
                          {isBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          )}
                          Mark Delivered
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-6 flex items-center justify-between rounded-2xl border border-horizon-mist/60 bg-white px-4 py-3 shadow-xs">
                <p className="text-xs text-mountain-slate">
                  Page{" "}
                  <span className="font-semibold text-deep-navy">{page}</span>{" "}
                  of{" "}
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
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-horizon-mist bg-white p-6 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-horizon-mist/60 pb-4">
                <h2 className="font-heading text-lg font-bold text-deep-navy">
                  {selectedOrder
                    ? `Order #${
                        selectedOrder.orderNumber ||
                        selectedOrder._id?.slice(-6).toUpperCase()
                      }`
                    : "Order Details"}
                </h2>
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
                <div className="flex min-h-[200px] items-center justify-center">
                  <Loader2 className="h-7 w-7 animate-spin text-alpine-blue" />
                </div>
              ) : (
                <div className="mt-4 space-y-4 text-sm">
                  <div className="rounded-xl bg-cloud-tint/70 p-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-mountain-slate">
                      Drop-off Info
                    </p>
                    <p className="mt-1 font-semibold text-deep-navy">
                      {selectedOrder.customer?.name ||
                        selectedOrder.shippingAddress?.fullName ||
                        "Customer"}
                    </p>
                    <p className="text-xs text-mountain-slate">
                      {formatAddress(selectedOrder.shippingAddress)}
                    </p>
                  </div>

                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-mountain-slate">
                      Items
                    </p>
                    <div className="divide-y divide-horizon-mist/50 rounded-xl border border-horizon-mist/60">
                      {(selectedOrder.items || []).map((item, idx) => (
                        <div
                          key={item._id || item.productId || idx}
                          className="flex items-center justify-between px-3.5 py-2.5 text-xs"
                        >
                          <div>
                            <p className="font-medium text-deep-navy">
                              {item.name || item.title || "Item"}
                            </p>
                            <p className="text-mountain-slate">
                              Qty: {item.quantity || 1}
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

                  <div className="flex items-center justify-between border-t border-horizon-mist/60 pt-3 text-sm font-bold text-deep-navy">
                    <span>Total Amount</span>
                    <span>{formatCurrency(selectedOrder.totalAmount)}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeliveryDashboard;
