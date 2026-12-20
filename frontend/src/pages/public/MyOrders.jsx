import React, { useEffect, useState } from "react";
import {
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  Truck,
  ChefHat,
  Eye,
  MapPin,
  Phone,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
  X,
  ShoppingBag,
} from "lucide-react";
import toast from "react-hot-toast";
import { useOrderStore } from "../../store/useOrderStore";

const STATUS_TABS = [
  { label: "All Orders", value: "" },
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Preparing", value: "preparing" },
  { label: "Out for Delivery", value: "out-for-delivery" },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
];

const getStatusBadge = (status) => {
  const normalized = status?.toLowerCase() || "pending";

  switch (normalized) {
    case "pending":
      return {
        label: "Pending",
        icon: Clock,
        classes: "bg-autumn-gold/15 text-deep-navy border-autumn-gold/30",
      };
    case "confirmed":
      return {
        label: "Confirmed",
        icon: CheckCircle2,
        classes: "bg-forest-green/10 text-forest-green border-forest-green/25",
      };
    case "preparing":
      return {
        label: "Preparing",
        icon: ChefHat,
        classes: "bg-lake-teal/15 text-lake-teal border-lake-teal/30",
      };
    case "out-for-delivery":
      return {
        label: "Out for Delivery",
        icon: Truck,
        classes: "bg-alpine-blue/10 text-alpine-blue border-alpine-blue/25",
      };
    case "delivered":
      return {
        label: "Delivered",
        icon: CheckCircle2,
        classes: "bg-meadow-green/15 text-meadow-green border-meadow-green/30",
      };
    case "cancelled":
      return {
        label: "Cancelled",
        icon: XCircle,
        classes: "bg-royal-sky/10 text-royal-sky border-royal-sky/25",
      };
    default:
      return {
        label: status || "Unknown",
        icon: Package,
        classes: "bg-horizon-mist/30 text-mountain-slate border-horizon-mist",
      };
  }
};

const formatAddress = (addr) => {
  if (!addr) return "Not provided";
  if (typeof addr === "string") return addr;
  return (
    [addr.street, addr.city, addr.state, addr.zipCode]
      .filter(Boolean)
      .join(", ") || "Not provided"
  );
};

const MyOrders = () => {
  const {
    orders,
    selectedOrder,
    pagination,
    isLoading,
    isSubmitting,
    error,
    getMyOrders,
    getSingleOrder,
    cancelOrder,
    clearSelectedOrder,
  } = useOrderStore();

  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const limit = 8;

  // Cancel modal state
  const [cancelModalOrder, setCancelModalOrder] = useState(null);
  const [cancellationReason, setCancellationReason] = useState("");

  useEffect(() => {
    const params = { page, limit };
    if (statusFilter) params.status = statusFilter;

    getMyOrders(params).catch((err) => {
      toast.error(err.message || "Could not load your orders");
    });
  }, [page, statusFilter, getMyOrders]);

  // Close modals on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        if (cancelModalOrder && !isSubmitting) {
          setCancelModalOrder(null);
          setCancellationReason("");
        } else if (selectedOrder) {
          clearSelectedOrder();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [cancelModalOrder, selectedOrder, isSubmitting, clearSelectedOrder]);

  const handleStatusChange = (newStatus) => {
    setStatusFilter(newStatus);
    setPage(1);
  };

  const handleViewDetails = async (orderId) => {
    try {
      await getSingleOrder(orderId);
    } catch (err) {
      toast.error(err.message || "Failed to load order details");
    }
  };

  const handleConfirmCancel = async (e) => {
    e.preventDefault();
    if (!cancelModalOrder) return;

    try {
      await cancelOrder(cancelModalOrder._id, cancellationReason.trim());
      toast.success("Order cancelled successfully");
      setCancelModalOrder(null);
      setCancellationReason("");
    } catch (err) {
      toast.error(err.message || "Failed to cancel order");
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

  const formatPrice = (amount) => {
    return `$${Number(amount || 0).toFixed(2)}`;
  };

  const canCancelOrder = (status) => {
    return ["pending", "confirmed"].includes(status?.toLowerCase());
  };

  const totalPages = Math.max(
    1,
    pagination?.totalPages ||
      Math.ceil((pagination?.totalOrders || orders.length) / limit) ||
      1,
  );

  return (
    <section className="min-h-screen bg-snow-white py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Page Header */}
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-section-h2 text-deep-navy">My Orders</h1>
            <p className="text-body mt-1 text-mountain-slate">
              Track your current food deliveries and view past order history.
            </p>
          </div>
          <div className="text-caption font-semibold text-mountain-slate">
            Total Orders:{" "}
            <span className="text-deep-navy">
              {pagination?.totalOrders ?? orders.length}
            </span>
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-2">
          {STATUS_TABS.map((tab) => {
            const isActive = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => handleStatusChange(tab.value)}
                className={`text-btn cursor-pointer whitespace-nowrap rounded-full px-4 py-2.5 transition ${
                  isActive
                    ? "bg-alpine-blue text-snow-white shadow-sm"
                    : "border border-horizon-mist bg-white text-mountain-slate hover:bg-cloud-tint hover:text-deep-navy"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Error Alert */}
        {error && !isLoading && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-royal-sky/30 bg-royal-sky/10 p-4 text-royal-sky">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <p className="text-body font-medium">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {isLoading ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-horizon-mist/60 bg-white p-8">
            <Loader2 className="h-9 w-9 animate-spin text-alpine-blue" />
            <p className="text-body mt-3 text-mountain-slate">
              Loading your orders...
            </p>
          </div>
        ) : orders.length === 0 ? (
          /* Empty State */
          <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-horizon-mist/60 bg-white p-10 text-center shadow-sm">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-cloud-tint text-alpine-blue">
              <ShoppingBag className="h-8 w-8" />
            </div>
            <h3 className="text-card-h3 mt-4 text-deep-navy">
              No orders found
            </h3>
            <p className="text-body mt-1 max-w-md text-mountain-slate">
              {statusFilter
                ? `You don't have any orders marked as "${statusFilter}".`
                : "You haven't placed any food orders yet. Explore our menu to get started!"}
            </p>
            {statusFilter && (
              <button
                type="button"
                onClick={() => handleStatusChange("")}
                className="text-btn mt-5 cursor-pointer rounded-xl bg-alpine-blue px-5 py-2.5 text-snow-white transition hover:bg-royal-sky"
              >
                View All Orders
              </button>
            )}
          </div>
        ) : (
          /* Orders List */
          <div className="space-y-4">
            {orders.map((order) => {
              const statusInfo = getStatusBadge(order.orderStatus);
              const StatusIcon = statusInfo.icon;
              const items = order.items || [];
              const previewItems = items.slice(0, 3);
              const remainingCount = items.length - previewItems.length;
              const addressText = formatAddress(
                order.deliveryAddress || order.shippingAddress,
              );

              return (
                <div
                  key={order._id}
                  className="overflow-hidden rounded-2xl border border-horizon-mist/70 bg-white shadow-sm transition hover:border-horizon-mist"
                >
                  {/* Card Top Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-horizon-mist/50 bg-cloud-tint/60 px-5 py-3.5">
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
                      <div>
                        <span className="text-caption text-mountain-slate">
                          Order ID:{" "}
                        </span>
                        <span className="text-caption font-bold text-deep-navy">
                          #
                          {order.orderNumber ||
                            order._id?.slice(-8).toUpperCase()}
                        </span>
                      </div>
                      <div className="text-caption text-mountain-slate">
                        Placed on{" "}
                        <span className="font-medium text-ink">
                          {formatDate(order.createdAt)}
                        </span>
                      </div>
                    </div>

                    {/* Status & Payment Badges */}
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-badge inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 uppercase ${statusInfo.classes}`}
                      >
                        <StatusIcon className="h-3.5 w-3.5" />
                        {statusInfo.label}
                      </span>

                      <span
                        className={`text-badge rounded-full px-3 py-1.5 uppercase ${
                          order.paymentStatus === "paid"
                            ? "bg-meadow-green/10 text-meadow-green"
                            : "bg-horizon-mist/40 text-mountain-slate"
                        }`}
                      >
                        {order.paymentStatus || "unpaid"}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-col gap-5 p-5 lg:flex-row lg:items-center lg:justify-between">
                    {/* Items Preview */}
                    <div className="flex-1 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-3">
                        {previewItems.map((item, idx) => (
                          <div
                            key={item._id || item.menuItem?._id || idx}
                            className="flex items-center gap-2.5 rounded-xl border border-horizon-mist/50 bg-snow-white px-3 py-2"
                          >
                            {item.image || item.menuItem?.image ? (
                              <img
                                src={item.image || item.menuItem?.image}
                                alt={item.name || item.menuItem?.name || "Item"}
                                className="h-10 w-10 rounded-lg object-cover"
                              />
                            ) : (
                              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cloud-tint text-alpine-blue">
                                <Package className="h-4 w-4" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="text-caption max-w-[160px] truncate font-semibold text-deep-navy">
                                {item.name || item.menuItem?.name || "Item"}
                              </p>
                              <p className="text-caption text-mountain-slate">
                                Qty: {item.quantity || 1} &middot;{" "}
                                {formatPrice(item.price)}
                              </p>
                            </div>
                          </div>
                        ))}
                        {remainingCount > 0 && (
                          <span className="text-caption rounded-full bg-cloud-tint px-3 py-1.5 font-medium text-mountain-slate">
                            +{remainingCount} more
                          </span>
                        )}
                      </div>

                      {addressText !== "Not provided" && (
                        <p className="text-caption flex items-center gap-1.5 text-mountain-slate">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-alpine-blue" />
                          <span className="truncate">{addressText}</span>
                        </p>
                      )}
                    </div>

                    {/* Total & Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-horizon-mist/40 pt-4 lg:flex-col lg:items-end lg:border-t-0 lg:pt-0">
                      <div className="lg:text-right">
                        <p className="text-caption text-mountain-slate">
                          Total Amount
                        </p>
                        <p className="text-card-h3 font-bold text-deep-navy">
                          {formatPrice(
                            order.totalAmount ??
                              order.totalPrice ??
                              order.total,
                          )}
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleViewDetails(order._id)}
                          className="text-btn inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-horizon-mist bg-white px-4 py-2 text-deep-navy transition hover:bg-cloud-tint"
                        >
                          <Eye className="h-4 w-4" />
                          Details
                        </button>

                        {canCancelOrder(order.orderStatus) && (
                          <button
                            type="button"
                            onClick={() => {
                              setCancelModalOrder(order);
                              setCancellationReason("");
                            }}
                            className="text-btn inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-royal-sky/30 bg-royal-sky/10 px-4 py-2 text-royal-sky transition hover:bg-royal-sky/20"
                          >
                            <XCircle className="h-4 w-4" />
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!isLoading && orders.length > 0 && totalPages > 1 && (
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-horizon-mist/60 bg-white px-5 py-3.5">
            <p className="text-caption text-mountain-slate">
              Page <span className="font-semibold text-deep-navy">{page}</span>{" "}
              of{" "}
              <span className="font-semibold text-deep-navy">{totalPages}</span>
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="text-btn inline-flex cursor-pointer items-center gap-1 rounded-xl border border-horizon-mist bg-white px-3.5 py-2 text-deep-navy transition hover:bg-cloud-tint disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="text-btn inline-flex cursor-pointer items-center gap-1 rounded-xl border border-horizon-mist bg-white px-3.5 py-2 text-deep-navy transition hover:bg-cloud-tint disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-deep-navy/50 p-4 backdrop-blur-xs"
          onClick={clearSelectedOrder}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-horizon-mist bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-horizon-mist/60 bg-white px-6 py-4">
              <div>
                <h2 className="text-card-h3 text-deep-navy">
                  Order #
                  {selectedOrder.orderNumber ||
                    selectedOrder._id?.slice(-8).toUpperCase()}
                </h2>
                <p className="text-caption text-mountain-slate">
                  Placed on {formatDate(selectedOrder.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={clearSelectedOrder}
                className="cursor-pointer rounded-lg p-1.5 text-mountain-slate transition hover:bg-cloud-tint hover:text-deep-navy"
                aria-label="Close order details"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="space-y-6 p-6">
              {/* Status Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-cloud-tint/60 p-4">
                <div className="flex items-center gap-2">
                  {(() => {
                    const info = getStatusBadge(selectedOrder.orderStatus);
                    const Icon = info.icon;
                    return (
                      <span
                        className={`text-badge inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 uppercase ${info.classes}`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {info.label}
                      </span>
                    );
                  })()}
                  <span className="text-caption text-mountain-slate">
                    Payment:{" "}
                    <strong className="uppercase text-deep-navy">
                      {selectedOrder.paymentStatus || "unpaid"}
                    </strong>
                  </span>
                </div>
                {selectedOrder.paymentMethod && (
                  <span className="text-caption inline-flex items-center gap-1.5 text-mountain-slate">
                    <CreditCard className="h-4 w-4 text-alpine-blue" />
                    {selectedOrder.paymentMethod}
                  </span>
                )}
              </div>

              {/* Cancellation Reason if cancelled */}
              {selectedOrder.orderStatus?.toLowerCase() === "cancelled" &&
                selectedOrder.cancellationReason && (
                  <div className="rounded-xl border border-royal-sky/30 bg-royal-sky/10 p-3.5 text-caption text-royal-sky">
                    <strong>Cancellation Reason:</strong>{" "}
                    {selectedOrder.cancellationReason}
                  </div>
                )}

              {/* Items List */}
              <div>
                <h3 className="text-caption mb-3 font-bold uppercase tracking-wider text-mountain-slate">
                  Items ({selectedOrder.items?.length || 0})
                </h3>
                <div className="divide-y divide-horizon-mist/50 rounded-xl border border-horizon-mist/60">
                  {(selectedOrder.items || []).map((item, idx) => {
                    const qty = item.quantity || 1;
                    const price = Number(item.price || 0);
                    return (
                      <div
                        key={item._id || item.menuItem?._id || idx}
                        className="flex items-center justify-between gap-4 p-3.5"
                      >
                        <div className="flex items-center gap-3">
                          {item.image || item.menuItem?.image ? (
                            <img
                              src={item.image || item.menuItem?.image}
                              alt={item.name || item.menuItem?.name || "Item"}
                              className="h-12 w-12 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-cloud-tint text-alpine-blue">
                              <Package className="h-5 w-5" />
                            </div>
                          )}
                          <div>
                            <p className="text-body font-semibold text-deep-navy">
                              {item.name || item.menuItem?.name || "Item"}
                            </p>
                            <p className="text-caption text-mountain-slate">
                              {formatPrice(price)} &times; {qty}
                            </p>
                          </div>
                        </div>
                        <p className="text-body font-semibold text-deep-navy">
                          {formatPrice(price * qty)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Delivery Info */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-horizon-mist/60 p-4">
                  <p className="text-caption mb-1.5 flex items-center gap-1.5 font-semibold text-deep-navy">
                    <MapPin className="h-4 w-4 text-alpine-blue" />
                    Delivery Address
                  </p>
                  <p className="text-caption text-mountain-slate">
                    {formatAddress(
                      selectedOrder.deliveryAddress ||
                        selectedOrder.shippingAddress,
                    )}
                  </p>
                </div>

                <div className="rounded-xl border border-horizon-mist/60 p-4">
                  <p className="text-caption mb-1.5 flex items-center gap-1.5 font-semibold text-deep-navy">
                    <Phone className="h-4 w-4 text-alpine-blue" />
                    Contact Phone
                  </p>
                  <p className="text-caption text-mountain-slate">
                    {selectedOrder.phone ||
                      selectedOrder.shippingAddress?.phone ||
                      selectedOrder.deliveryAddress?.phone ||
                      "Not provided"}
                  </p>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="space-y-2 rounded-xl bg-cloud-tint/40 p-4 text-caption">
                {(selectedOrder.subtotal ?? selectedOrder.itemsPrice) !=
                  null && (
                  <div className="flex justify-between text-mountain-slate">
                    <span>Subtotal</span>
                    <span>
                      {formatPrice(
                        selectedOrder.subtotal ?? selectedOrder.itemsPrice,
                      )}
                    </span>
                  </div>
                )}
                {selectedOrder.deliveryFee != null && (
                  <div className="flex justify-between text-mountain-slate">
                    <span>Delivery Fee</span>
                    <span>{formatPrice(selectedOrder.deliveryFee)}</span>
                  </div>
                )}
                {selectedOrder.tax != null && (
                  <div className="flex justify-between text-mountain-slate">
                    <span>Tax</span>
                    <span>{formatPrice(selectedOrder.tax)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-horizon-mist/60 pt-2 text-body font-bold text-deep-navy">
                  <span>Total</span>
                  <span>
                    {formatPrice(
                      selectedOrder.totalAmount ??
                        selectedOrder.totalPrice ??
                        selectedOrder.total,
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 border-t border-horizon-mist/60 px-6 py-4">
              {canCancelOrder(selectedOrder.orderStatus) && (
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedOrder;
                    clearSelectedOrder();
                    setCancelModalOrder(target);
                    setCancellationReason("");
                  }}
                  className="text-btn cursor-pointer rounded-xl border border-royal-sky/30 bg-royal-sky/10 px-4 py-2.5 text-royal-sky transition hover:bg-royal-sky/20"
                >
                  Cancel Order
                </button>
              )}
              <button
                type="button"
                onClick={clearSelectedOrder}
                className="text-btn cursor-pointer rounded-xl bg-alpine-blue px-5 py-2.5 text-snow-white transition hover:bg-royal-sky"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Order Modal */}
      {cancelModalOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-deep-navy/50 p-4 backdrop-blur-xs"
          onClick={() => {
            if (!isSubmitting) {
              setCancelModalOrder(null);
              setCancellationReason("");
            }
          }}
        >
          <form
            onSubmit={handleConfirmCancel}
            className="w-full max-w-md rounded-2xl border border-horizon-mist bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-card-h3 text-deep-navy">Cancel Order</h2>
                <p className="text-caption mt-1 text-mountain-slate">
                  Are you sure you want to cancel order #
                  {cancelModalOrder.orderNumber ||
                    cancelModalOrder._id?.slice(-8).toUpperCase()}
                  ?
                </p>
              </div>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setCancelModalOrder(null);
                  setCancellationReason("");
                }}
                className="cursor-pointer rounded-lg p-1 text-mountain-slate transition hover:bg-cloud-tint hover:text-deep-navy disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-5">
              <label
                htmlFor="cancellationReason"
                className="text-caption mb-1.5 block font-semibold text-deep-navy"
              >
                Reason for cancellation (optional)
              </label>
              <textarea
                id="cancellationReason"
                rows={3}
                value={cancellationReason}
                onChange={(e) => setCancellationReason(e.target.value)}
                placeholder="Changed my mind, wrong address, long wait time..."
                className="text-body w-full rounded-xl border border-horizon-mist bg-snow-white px-3.5 py-2.5 text-ink outline-none transition focus:border-alpine-blue"
              />
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setCancelModalOrder(null);
                  setCancellationReason("");
                }}
                className="text-btn cursor-pointer rounded-xl border border-horizon-mist bg-white px-4 py-2.5 text-deep-navy transition hover:bg-cloud-tint disabled:opacity-50"
              >
                Keep Order
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="text-btn inline-flex cursor-pointer items-center gap-2 rounded-xl bg-royal-sky px-5 py-2.5 text-snow-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {isSubmitting ? "Cancelling..." : "Confirm Cancel"}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
};

export default MyOrders;
