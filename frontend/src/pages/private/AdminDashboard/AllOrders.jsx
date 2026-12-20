import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Eye,
  Truck,
  Trash2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Package,
  CreditCard,
  MapPin,
  Phone,
  User as UserIcon,
  Calendar,
  X,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";
import toast from "react-hot-toast";
import { useOrderStore } from "../../../store/useOrderStore";
import { useAuthStore } from "../../../store/useAuthStore";

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "preparing",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"];
const PAYMENT_METHODS = ["cod", "card", "bkash", "nagad", "stripe"];

const AllOrders = () => {
  const {
    orders = [],
    selectedOrder,
    pagination,
    isLoading,
    isSubmitting,
    getAllOrders,
    getSingleOrder,
    assignDeliveryBoy,
    updateOrderStatus,
    cancelOrder,
    deleteOrder,
    clearSelectedOrder,
  } = useOrderStore();

  const users = useAuthStore((state) => state?.users ?? []);
  const getAllUsers = useAuthStore((state) => state?.getAllUsers);

  // Filter & Pagination States
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("");
  const [paymentMethodFilter, setPaymentMethodFilter] = useState("");

  // Track which order is currently mutating
  const [activeActionId, setActiveActionId] = useState(null);

  // Modal States
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [assignModalOrder, setAssignModalOrder] = useState(null);
  const [selectedDeliveryBoyId, setSelectedDeliveryBoyId] = useState("");
  const [cancelModalOrder, setCancelModalOrder] = useState(null);
  const [cancellationReason, setCancellationReason] = useState("");

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Fetch orders whenever filters or page change
  const fetchOrders = useCallback(() => {
    const params = {
      page,
      limit,
      ...(debouncedSearch && { search: debouncedSearch }),
      ...(statusFilter && { status: statusFilter }),
      ...(paymentStatusFilter && { paymentStatus: paymentStatusFilter }),
      ...(paymentMethodFilter && { paymentMethod: paymentMethodFilter }),
    };

    return getAllOrders(params).catch((err) => {
      toast.error(err?.message || "Failed to load orders");
    });
  }, [
    page,
    limit,
    debouncedSearch,
    statusFilter,
    paymentStatusFilter,
    paymentMethodFilter,
    getAllOrders,
  ]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Fetch delivery boys once for the assignment modal
  useEffect(() => {
    if (typeof getAllUsers === "function") {
      getAllUsers({ role: "delivery", status: "active", limit: 100 }).catch(
        () => {},
      );
    }
  }, [getAllUsers]);

  // Close top modal on Escape
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== "Escape") return;
      if (cancelModalOrder) {
        setCancelModalOrder(null);
        setCancellationReason("");
      } else if (assignModalOrder) {
        setAssignModalOrder(null);
        setSelectedDeliveryBoyId("");
      } else if (isDetailsOpen) {
        setIsDetailsOpen(false);
        clearSelectedOrder();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cancelModalOrder, assignModalOrder, isDetailsOpen, clearSelectedOrder]);

  const deliveryPartners = useMemo(
    () => users.filter((u) => u.role === "delivery"),
    [users],
  );

  const pageStats = useMemo(() => {
    return orders.reduce(
      (acc, order) => {
        if (order.status === "pending") acc.pending += 1;
        if (order.status === "out_for_delivery") acc.inTransit += 1;
        if (order.status === "delivered") acc.delivered += 1;
        if (order.status === "cancelled") acc.cancelled += 1;
        return acc;
      },
      { pending: 0, inTransit: 0, delivered: 0, cancelled: 0 },
    );
  }, [orders]);

  // Handlers
  const handleResetFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setStatusFilter("");
    setPaymentStatusFilter("");
    setPaymentMethodFilter("");
    setPage(1);
  };

  const handleViewOrder = async (orderId) => {
    setIsDetailsOpen(true);
    try {
      await getSingleOrder(orderId);
    } catch (err) {
      toast.error(err?.message || "Could not fetch order details");
      setIsDetailsOpen(false);
    }
  };

  const handleCloseDetails = () => {
    setIsDetailsOpen(false);
    clearSelectedOrder();
  };

  const handleInlineStatusChange = async (orderId, field, value) => {
    setActiveActionId(orderId);
    try {
      const res = await updateOrderStatus(orderId, { [field]: value });
      toast.success(res?.message || "Order updated");
    } catch (err) {
      toast.error(err?.message || "Update failed");
      fetchOrders();
    } finally {
      setActiveActionId(null);
    }
  };

  const openAssignModal = (order) => {
    setAssignModalOrder(order);
    setSelectedDeliveryBoyId(order.deliveryBoy?._id || order.deliveryBoy || "");
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assignModalOrder) return;
    if (!selectedDeliveryBoyId) {
      toast.error("Please select a delivery partner");
      return;
    }

    setActiveActionId(assignModalOrder._id);
    try {
      const res = await assignDeliveryBoy(
        assignModalOrder._id,
        selectedDeliveryBoyId,
      );
      toast.success(res?.message || "Delivery partner assigned");
      setAssignModalOrder(null);
      setSelectedDeliveryBoyId("");
      fetchOrders();
    } catch (err) {
      toast.error(err?.message || "Failed to assign delivery partner");
    } finally {
      setActiveActionId(null);
    }
  };

  const handleCancelSubmit = async (e) => {
    e.preventDefault();
    if (!cancelModalOrder) return;

    setActiveActionId(cancelModalOrder._id);
    try {
      const res = await cancelOrder(
        cancelModalOrder._id,
        cancellationReason.trim(),
      );
      toast.success(res?.message || "Order cancelled");
      setCancelModalOrder(null);
      setCancellationReason("");
      fetchOrders();
    } catch (err) {
      toast.error(err?.message || "Failed to cancel order");
    } finally {
      setActiveActionId(null);
    }
  };

  const handleDeleteOrder = async (order) => {
    const label = order.orderNumber || order._id?.slice(-6);
    const confirmed = window.confirm(
      `Delete order #${label} permanently? This cannot be undone.`,
    );
    if (!confirmed) return;

    setActiveActionId(order._id);
    try {
      const res = await deleteOrder(order._id);
      toast.success(res?.message || "Order deleted");
      if (selectedOrder?._id === order._id) {
        handleCloseDetails();
      }
      fetchOrders();
    } catch (err) {
      toast.error(err?.message || "Failed to delete order");
    } finally {
      setActiveActionId(null);
    }
  };

  // UI Helpers
  const formatLabel = (str) =>
    str ? str.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "";

  const formatCurrency = (amount) =>
    `৳${Number(amount || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getOrderStatusBadge = (status) => {
    switch (status) {
      case "delivered":
        return "bg-meadow-green/15 text-forest-green border-meadow-green/30";
      case "confirmed":
      case "preparing":
        return "bg-autumn-gold/15 text-deep-navy border-autumn-gold/40";
      case "out_for_delivery":
        return "bg-lake-teal/15 text-lake-teal border-lake-teal/30";
      case "cancelled":
        return "bg-alpine-blue/15 text-alpine-blue border-alpine-blue/30";
      default:
        return "bg-cloud-tint text-mountain-slate border-horizon-mist";
    }
  };

  const getPaymentStatusBadge = (status) => {
    switch (status) {
      case "paid":
        return "bg-meadow-green/15 text-forest-green";
      case "failed":
        return "bg-alpine-blue/15 text-alpine-blue";
      case "refunded":
        return "bg-lake-teal/15 text-lake-teal";
      default:
        return "bg-autumn-gold/15 text-deep-navy";
    }
  };

  const hasActiveFilters = Boolean(
    debouncedSearch ||
    statusFilter ||
    paymentStatusFilter ||
    paymentMethodFilter,
  );

  const totalPages = pagination?.totalPages || 1;
  const currentPage = pagination?.currentPage || page;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-section-h2 text-deep-navy">All Orders</h1>
          <p className="text-body mt-1 text-mountain-slate">
            Manage customer orders, payment statuses, and delivery assignments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => fetchOrders()}
            disabled={isLoading}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-horizon-mist bg-white px-3.5 py-2.5 text-sm font-medium text-deep-navy transition hover:bg-cloud-tint disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>

          <div className="rounded-xl border border-horizon-mist bg-cloud-tint px-4 py-2.5">
            <span className="text-caption text-mountain-slate">
              Total Orders:{" "}
            </span>
            <span className="font-heading font-bold text-deep-navy">
              {pagination?.totalOrders ?? orders.length}
            </span>
          </div>
        </div>
      </div>

      {/* Quick Page Status Strip */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-horizon-mist/70 bg-white px-4 py-3">
          <div className="text-xs text-mountain-slate">Pending (Page)</div>
          <div className="mt-0.5 text-lg font-bold text-deep-navy">
            {pageStats.pending}
          </div>
        </div>
        <div className="rounded-xl border border-horizon-mist/70 bg-white px-4 py-3">
          <div className="text-xs text-mountain-slate">Out for Delivery</div>
          <div className="mt-0.5 text-lg font-bold text-lake-teal">
            {pageStats.inTransit}
          </div>
        </div>
        <div className="rounded-xl border border-horizon-mist/70 bg-white px-4 py-3">
          <div className="text-xs text-mountain-slate">Delivered (Page)</div>
          <div className="mt-0.5 text-lg font-bold text-forest-green">
            {pageStats.delivered}
          </div>
        </div>
        <div className="rounded-xl border border-horizon-mist/70 bg-white px-4 py-3">
          <div className="text-xs text-mountain-slate">Cancelled (Page)</div>
          <div className="mt-0.5 text-lg font-bold text-alpine-blue">
            {pageStats.cancelled}
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="mb-6 rounded-2xl border border-horizon-mist/70 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative lg:col-span-4">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-mountain-slate" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search order #, name, phone..."
              className="text-form-input w-full rounded-xl border border-horizon-mist bg-snow-white py-2.5 pr-4 pl-10 text-ink outline-none transition focus:border-alpine-blue focus:ring-2 focus:ring-alpine-blue/20"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="text-form-input w-full cursor-pointer rounded-xl border border-horizon-mist bg-snow-white px-3.5 py-2.5 text-ink outline-none transition focus:border-alpine-blue focus:ring-2 focus:ring-alpine-blue/20"
            >
              <option value="">All Order Statuses</option>
              {ORDER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {formatLabel(st)}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={paymentStatusFilter}
              onChange={(e) => {
                setPaymentStatusFilter(e.target.value);
                setPage(1);
              }}
              className="text-form-input w-full cursor-pointer rounded-xl border border-horizon-mist bg-snow-white px-3.5 py-2.5 text-ink outline-none transition focus:border-alpine-blue focus:ring-2 focus:ring-alpine-blue/20"
            >
              <option value="">All Payment Statuses</option>
              {PAYMENT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {formatLabel(st)}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={paymentMethodFilter}
              onChange={(e) => {
                setPaymentMethodFilter(e.target.value);
                setPage(1);
              }}
              className="text-form-input w-full cursor-pointer rounded-xl border border-horizon-mist bg-snow-white px-3.5 py-2.5 text-ink outline-none transition focus:border-alpine-blue focus:ring-2 focus:ring-alpine-blue/20"
            >
              <option value="">All Methods</option>
              {PAYMENT_METHODS.map((method) => (
                <option key={method} value={method}>
                  {method.toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          <div className="flex lg:col-span-1">
            <button
              type="button"
              onClick={handleResetFilters}
              disabled={!hasActiveFilters}
              className="w-full cursor-pointer rounded-xl border border-horizon-mist bg-cloud-tint px-3 py-2.5 text-sm font-medium text-deep-navy transition hover:bg-horizon-mist/50 disabled:cursor-not-allowed disabled:opacity-50"
              title="Reset filters"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-2xl border border-horizon-mist/70 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-horizon-mist/60 text-left text-sm">
            <thead className="bg-cloud-tint/70 text-xs font-semibold tracking-wider text-mountain-slate uppercase">
              <tr>
                <th className="px-4 py-3.5">Order</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Total</th>
                <th className="px-4 py-3.5">Payment</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Delivery Partner</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-horizon-mist/50 bg-white">
              {isLoading && orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-14 text-center">
                    <div className="inline-flex items-center gap-2 text-mountain-slate">
                      <Loader2 className="h-5 w-5 animate-spin text-alpine-blue" />
                      <span>Loading orders...</span>
                    </div>
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-14 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center">
                      <Package className="mb-2 h-9 w-9 text-mountain-slate/60" />
                      <p className="font-medium text-deep-navy">
                        No orders found
                      </p>
                      <p className="mt-1 text-xs text-mountain-slate">
                        {hasActiveFilters
                          ? "Try adjusting or resetting your search filters."
                          : "Orders will appear here once customers place them."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const isCancelled = order.status === "cancelled";
                  const isDelivered = order.status === "delivered";
                  const isRowBusy =
                    isSubmitting && activeActionId === order._id;
                  const deliveryBoyName =
                    order.deliveryBoy?.name ||
                    order.deliveryBoy?.fullName ||
                    null;

                  return (
                    <tr
                      key={order._id}
                      className="transition hover:bg-snow-white/80"
                    >
                      <td className="px-4 py-3.5 align-top">
                        <div className="font-semibold text-deep-navy">
                          #{order.orderNumber || order._id?.slice(-6)}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1 text-xs text-mountain-slate">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatDate(order.createdAt)}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <div className="font-medium text-ink">
                          {order.shippingAddress?.fullName ||
                            order.user?.name ||
                            "Guest"}
                        </div>
                        <div className="text-xs text-mountain-slate">
                          {order.shippingAddress?.phone ||
                            order.user?.phone ||
                            "—"}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <div className="font-semibold text-deep-navy">
                          {formatCurrency(order.totalAmount)}
                        </div>
                        <div className="text-xs text-mountain-slate">
                          {order.items?.length || 0} item(s)
                        </div>
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <div className="flex flex-col gap-1.5">
                          <span className="inline-flex w-fit items-center gap-1 rounded-md bg-cloud-tint px-2 py-0.5 text-xs font-medium text-deep-navy uppercase">
                            <CreditCard className="h-3 w-3" />
                            {order.paymentMethod || "cod"}
                          </span>
                          <select
                            aria-label="Payment status"
                            value={order.paymentStatus || "pending"}
                            disabled={isRowBusy}
                            onChange={(e) =>
                              handleInlineStatusChange(
                                order._id,
                                "paymentStatus",
                                e.target.value,
                              )
                            }
                            className={`w-fit cursor-pointer rounded-md px-2 py-0.5 text-xs font-semibold outline-none disabled:opacity-60 ${getPaymentStatusBadge(
                              order.paymentStatus,
                            )}`}
                          >
                            {PAYMENT_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {formatLabel(st)}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <select
                          aria-label="Order status"
                          value={order.status || "pending"}
                          disabled={isRowBusy}
                          onChange={(e) =>
                            handleInlineStatusChange(
                              order._id,
                              "status",
                              e.target.value,
                            )
                          }
                          className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold outline-none disabled:opacity-60 ${getOrderStatusBadge(
                            order.status,
                          )}`}
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {formatLabel(st)}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        {deliveryBoyName ? (
                          <div className="inline-flex items-center gap-1.5 rounded-lg border border-horizon-mist bg-snow-white px-2.5 py-1 text-xs font-medium text-deep-navy">
                            <Truck className="h-3.5 w-3.5 text-lake-teal" />
                            {deliveryBoyName}
                          </div>
                        ) : (
                          <span className="text-xs text-mountain-slate italic">
                            Unassigned
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3.5 text-right align-top">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleViewOrder(order._id)}
                            className="cursor-pointer rounded-lg border border-horizon-mist p-2 text-deep-navy transition hover:bg-cloud-tint"
                            title="View order details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => openAssignModal(order)}
                            disabled={isCancelled || isDelivered || isRowBusy}
                            className="cursor-pointer rounded-lg border border-horizon-mist p-2 text-lake-teal transition hover:bg-lake-teal/10 disabled:cursor-not-allowed disabled:opacity-40"
                            title="Assign delivery partner"
                          >
                            <Truck className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setCancelModalOrder(order);
                              setCancellationReason(
                                order.cancellationReason || "",
                              );
                            }}
                            disabled={isCancelled || isDelivered || isRowBusy}
                            className="cursor-pointer rounded-lg border border-horizon-mist p-2 text-autumn-gold transition hover:bg-autumn-gold/15 disabled:cursor-not-allowed disabled:opacity-40"
                            title="Cancel order"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteOrder(order)}
                            disabled={isRowBusy}
                            className="cursor-pointer rounded-lg border border-horizon-mist p-2 text-alpine-blue transition hover:bg-alpine-blue/10 disabled:cursor-not-allowed disabled:opacity-40"
                            title="Delete order"
                          >
                            {isRowBusy ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-horizon-mist/60 bg-cloud-tint/40 px-4 py-3 sm:flex-row">
          <div className="text-xs text-mountain-slate">
            Page{" "}
            <span className="font-semibold text-deep-navy">{currentPage}</span>{" "}
            of{" "}
            <span className="font-semibold text-deep-navy">{totalPages}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1 || isLoading}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-horizon-mist bg-white px-3 py-1.5 text-xs font-medium text-deep-navy transition hover:bg-cloud-tint disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>

            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages || isLoading}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-horizon-mist bg-white px-3 py-1.5 text-xs font-medium text-deep-navy transition hover:bg-cloud-tint disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Order Details Modal */}
      {isDetailsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-deep-navy/50 p-4 backdrop-blur-xs"
          onClick={handleCloseDetails}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-horizon-mist bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-horizon-mist/60 pb-3">
              <div>
                <h2 className="text-lg font-bold text-deep-navy">
                  Order Details
                  {selectedOrder?.orderNumber
                    ? ` #${selectedOrder.orderNumber}`
                    : ""}
                </h2>
                {selectedOrder?.createdAt && (
                  <p className="text-xs text-mountain-slate">
                    Placed on {formatDate(selectedOrder.createdAt)}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={handleCloseDetails}
                className="cursor-pointer rounded-lg p-1.5 text-mountain-slate hover:bg-cloud-tint hover:text-deep-navy"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {!selectedOrder ? (
              <div className="flex items-center justify-center py-12 text-mountain-slate">
                <Loader2 className="mr-2 h-5 w-5 animate-spin text-alpine-blue" />
                Loading order details...
              </div>
            ) : (
              <div className="space-y-5 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${getOrderStatusBadge(
                      selectedOrder.status,
                    )}`}
                  >
                    {formatLabel(selectedOrder.status)}
                  </span>
                  <span
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${getPaymentStatusBadge(
                      selectedOrder.paymentStatus,
                    )}`}
                  >
                    Payment: {formatLabel(selectedOrder.paymentStatus)} (
                    {(selectedOrder.paymentMethod || "cod").toUpperCase()})
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 rounded-xl border border-horizon-mist/60 bg-snow-white p-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-mountain-slate uppercase">
                      Customer
                    </div>
                    <div className="flex items-center gap-2 font-medium text-deep-navy">
                      <UserIcon className="h-4 w-4 text-alpine-blue" />
                      {selectedOrder.shippingAddress?.fullName ||
                        selectedOrder.user?.name ||
                        "Guest"}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-mountain-slate">
                      <Phone className="h-3.5 w-3.5" />
                      {selectedOrder.shippingAddress?.phone ||
                        selectedOrder.user?.phone ||
                        "N/A"}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-mountain-slate uppercase">
                      Shipping Address
                    </div>
                    <div className="flex items-start gap-2 text-xs text-ink">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-lake-teal" />
                      <span>
                        {[
                          selectedOrder.shippingAddress?.address,
                          selectedOrder.shippingAddress?.city,
                          selectedOrder.shippingAddress?.postalCode,
                        ]
                          .filter(Boolean)
                          .join(", ") || "No address provided"}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="mb-2 text-xs font-semibold text-mountain-slate uppercase">
                    Order Items
                  </h3>
                  <div className="divide-y divide-horizon-mist/50 rounded-xl border border-horizon-mist/60">
                    {(selectedOrder.items || []).map((item, idx) => (
                      <div
                        key={item._id || idx}
                        className="flex items-center justify-between gap-3 px-4 py-3"
                      >
                        <div>
                          <div className="font-medium text-deep-navy">
                            {item.name || item.product?.name || "Item"}
                          </div>
                          <div className="text-xs text-mountain-slate">
                            Qty: {item.quantity} × {formatCurrency(item.price)}
                          </div>
                        </div>
                        <div className="font-semibold text-deep-navy">
                          {formatCurrency(item.quantity * item.price)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {selectedOrder.cancellationReason && (
                  <div className="rounded-xl border border-alpine-blue/30 bg-alpine-blue/10 p-3 text-xs text-deep-navy">
                    <span className="font-semibold">Cancellation Reason: </span>
                    {selectedOrder.cancellationReason}
                  </div>
                )}

                <div className="space-y-1.5 border-t border-horizon-mist/60 pt-3 text-sm">
                  <div className="flex justify-between text-mountain-slate">
                    <span>Subtotal</span>
                    <span>
                      {formatCurrency(
                        selectedOrder.subtotal ?? selectedOrder.totalAmount,
                      )}
                    </span>
                  </div>
                  {typeof selectedOrder.deliveryFee === "number" && (
                    <div className="flex justify-between text-mountain-slate">
                      <span>Delivery Fee</span>
                      <span>{formatCurrency(selectedOrder.deliveryFee)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-bold text-deep-navy">
                    <span>Total</span>
                    <span>{formatCurrency(selectedOrder.totalAmount)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Assign Delivery Partner Modal */}
      {assignModalOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-deep-navy/50 p-4 backdrop-blur-xs"
          onClick={() => {
            setAssignModalOrder(null);
            setSelectedDeliveryBoyId("");
          }}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-horizon-mist bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-horizon-mist/60 pb-3">
              <div className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-lake-teal" />
                <h2 className="text-lg font-bold text-deep-navy">
                  Assign Delivery Partner
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAssignModalOrder(null);
                  setSelectedDeliveryBoyId("");
                }}
                className="cursor-pointer rounded-lg p-1.5 text-mountain-slate hover:bg-cloud-tint hover:text-deep-navy"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAssignSubmit} className="space-y-4">
              <p className="text-xs text-mountain-slate">
                Order{" "}
                <span className="font-semibold text-deep-navy">
                  #
                  {assignModalOrder.orderNumber ||
                    assignModalOrder._id?.slice(-6)}
                </span>{" "}
                —{" "}
                {assignModalOrder.shippingAddress?.fullName ||
                  assignModalOrder.user?.name ||
                  "Customer"}
              </p>

              <div>
                <label
                  htmlFor="delivery-partner-select"
                  className="mb-1.5 block text-xs font-semibold text-deep-navy"
                >
                  Select Delivery Partner
                </label>
                <select
                  id="delivery-partner-select"
                  value={selectedDeliveryBoyId}
                  onChange={(e) => setSelectedDeliveryBoyId(e.target.value)}
                  className="text-form-input w-full rounded-xl border border-horizon-mist bg-snow-white px-3.5 py-2.5 text-ink outline-none transition focus:border-alpine-blue focus:ring-2 focus:ring-alpine-blue/20"
                >
                  <option value="">-- Choose a partner --</option>
                  {deliveryPartners.map((partner) => (
                    <option key={partner._id} value={partner._id}>
                      {partner.name || partner.fullName || partner.email}
                      {partner.phone ? ` (${partner.phone})` : ""}
                    </option>
                  ))}
                </select>
                {deliveryPartners.length === 0 && (
                  <p className="mt-1.5 text-xs text-mountain-slate">
                    No active delivery partners found in auth store.
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setAssignModalOrder(null);
                    setSelectedDeliveryBoyId("");
                  }}
                  className="cursor-pointer rounded-xl border border-horizon-mist bg-white px-4 py-2 text-sm font-medium text-deep-navy hover:bg-cloud-tint"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !selectedDeliveryBoyId}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-lake-teal px-4 py-2 text-sm font-semibold text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting && activeActionId === assignModalOrder._id && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  Assign Partner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cancel Order Modal */}
      {cancelModalOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-deep-navy/50 p-4 backdrop-blur-xs"
          onClick={() => {
            setCancelModalOrder(null);
            setCancellationReason("");
          }}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-horizon-mist bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-horizon-mist/60 pb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-autumn-gold" />
                <h2 className="text-lg font-bold text-deep-navy">
                  Cancel Order
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCancelModalOrder(null);
                  setCancellationReason("");
                }}
                className="cursor-pointer rounded-lg p-1.5 text-mountain-slate hover:bg-cloud-tint hover:text-deep-navy"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCancelSubmit} className="space-y-4">
              <p className="text-xs text-mountain-slate">
                Are you sure you want to cancel order{" "}
                <span className="font-semibold text-deep-navy">
                  #
                  {cancelModalOrder.orderNumber ||
                    cancelModalOrder._id?.slice(-6)}
                </span>
                ?
              </p>

              <div>
                <label
                  htmlFor="cancellation-reason"
                  className="mb-1.5 block text-xs font-semibold text-deep-navy"
                >
                  Reason (optional)
                </label>
                <textarea
                  id="cancellation-reason"
                  rows={3}
                  value={cancellationReason}
                  onChange={(e) => setCancellationReason(e.target.value)}
                  placeholder="Out of stock, customer requested cancellation, unreachable phone..."
                  className="text-form-input w-full rounded-xl border border-horizon-mist bg-snow-white px-3.5 py-2.5 text-ink outline-none transition focus:border-alpine-blue focus:ring-2 focus:ring-alpine-blue/20"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setCancelModalOrder(null);
                    setCancellationReason("");
                  }}
                  className="cursor-pointer rounded-xl border border-horizon-mist bg-white px-4 py-2 text-sm font-medium text-deep-navy hover:bg-cloud-tint"
                >
                  Keep Order
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-alpine-blue px-4 py-2 text-sm font-semibold text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting && activeActionId === cancelModalOrder._id && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  Confirm Cancellation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllOrders;
