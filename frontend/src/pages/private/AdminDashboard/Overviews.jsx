import React, { useEffect, useMemo, useState } from "react";
import {
  UtensilsCrossed,
  ShoppingBag,
  Users,
  DollarSign,
  RefreshCw,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  Truck,
  AlertCircle,
} from "lucide-react";
import { useAuthStore } from "../../../store/useAuthStore";
import { useFoodStore } from "../../../store/useFoodStore";
import { useOrderStore } from "../../../store/useOrderStore";

const STATUS_STYLES = {
  pending: "bg-autumn-gold/15 text-deep-navy border-autumn-gold/40",
  confirmed: "bg-forest-green/15 text-forest-green border-forest-green/30",
  preparing: "bg-lake-teal/15 text-lake-teal border-lake-teal/30",
  out_for_delivery: "bg-alpine-blue/15 text-alpine-blue border-alpine-blue/30",
  delivered: "bg-meadow-green/15 text-meadow-green border-meadow-green/30",
  cancelled: "bg-royal-sky/15 text-royal-sky border-royal-sky/30",
};

const formatCurrency = (amount = 0) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatStatusLabel = (status = "") =>
  status.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

const Overviews = ({ onNavigate }) => {
  const {
    user,
    users = [],
    pagination: userPagination,
    getAllUsers,
  } = useAuthStore();

  const {
    foods = [],
    pagination: foodPagination,
    isLoading: isFoodsLoading,
    error: foodError,
    getAllFoods,
  } = useFoodStore();

  const {
    orders = [],
    pagination: orderPagination,
    isLoading: isOrdersLoading,
    error: orderError,
    getAllOrders,
    getMyOrders,
    getDeliveryOrders,
  } = useOrderStore();

  const [statusFilter, setStatusFilter] = useState("all");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const role = user?.role || "customer";
  const isAdmin = role === "admin";
  const isDelivery = role === "delivery";

  const loadDashboardData = async (showSpinner = false) => {
    if (showSpinner) setIsRefreshing(true);

    const tasks = [getAllFoods({ limit: 50 })];

    if (isAdmin) {
      tasks.push(getAllOrders({ limit: 50 }));
      tasks.push(getAllUsers({ limit: 50 }));
    } else if (isDelivery) {
      tasks.push(getDeliveryOrders({ limit: 50 }));
    } else {
      tasks.push(getMyOrders({ limit: 50 }));
    }

    await Promise.allSettled(tasks);
    if (showSpinner) setIsRefreshing(false);
  };

  useEffect(() => {
    loadDashboardData(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  const metrics = useMemo(() => {
    const totalFoods = foodPagination?.totalFoods || foods.length || 0;
    const availableFoods = foods.filter((f) => f.isAvailable !== false).length;

    const totalOrders = orderPagination?.totalOrders || orders.length || 0;
    const activeOrders = orders.filter(
      (o) => !["delivered", "cancelled"].includes(o.orderStatus),
    ).length;

    const revenue = orders
      .filter((o) => o.orderStatus !== "cancelled")
      .reduce(
        (sum, o) => sum + (Number(o.totalAmount ?? o.totalPrice ?? 0) || 0),
        0,
      );

    const totalUsers = userPagination?.totalUsers || users.length || 0;

    return {
      totalFoods,
      availableFoods,
      totalOrders,
      activeOrders,
      revenue,
      totalUsers,
    };
  }, [foods, foodPagination, orders, orderPagination, users, userPagination]);

  const statusBreakdown = useMemo(() => {
    const counts = {
      pending: 0,
      confirmed: 0,
      preparing: 0,
      out_for_delivery: 0,
      delivered: 0,
      cancelled: 0,
    };
    for (const order of orders) {
      const key = order.orderStatus;
      if (key in counts) counts[key] += 1;
    }
    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === "all") return orders.slice(0, 8);
    return orders.filter((o) => o.orderStatus === statusFilter).slice(0, 8);
  }, [orders, statusFilter]);

  const topFoods = useMemo(() => foods.slice(0, 5), [foods]);

  const isLoading = isFoodsLoading || isOrdersLoading;
  const combinedError = foodError || orderError;

  return (
    <section className="space-y-6 p-4 md:p-6 bg-snow-white min-h-screen">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-horizon-mist pb-5">
        <div>
          <p className="text-badge uppercase tracking-wider text-alpine-blue font-semibold">
            Hunger Food • {formatStatusLabel(role)} Overview
          </p>
          <h1 className="text-page-h1 mt-1">
            Welcome back{user?.name ? `, ${user.name.split(" ")[0]}` : ""}
          </h1>
          <p className="text-body text-mountain-slate mt-1">
            Live snapshot of menu availability, order flow, and revenue.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => loadDashboardData(true)}
            disabled={isRefreshing || isLoading}
            className="text-btn inline-flex items-center gap-2 rounded-full border border-horizon-mist bg-white px-4 py-3 text-deep-navy transition hover:border-alpine-blue hover:text-alpine-blue disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw
              className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </button>

          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate(isAdmin ? "foods" : "orders")}
              className="text-btn inline-flex items-center gap-2 rounded-full bg-alpine-blue px-5 py-3 text-snow-white transition hover:bg-royal-sky cursor-pointer"
            >
              <TrendingUp className="h-4 w-4" />
              {isAdmin ? "Manage Menu" : "View Orders"}
            </button>
          )}
        </div>
      </div>

      {/* Error Banner */}
      {combinedError && (
        <div className="flex items-center gap-3 rounded-2xl border border-royal-sky/30 bg-royal-sky/10 px-4 py-3 text-royal-sky">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <p className="text-caption font-medium">{combinedError}</p>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title={isAdmin ? "Gross Revenue" : "Order Spend"}
          value={formatCurrency(metrics.revenue)}
          subtitle={`${metrics.totalOrders} total orders`}
          icon={DollarSign}
          accentClass="bg-alpine-blue/10 text-alpine-blue"
        />
        <KpiCard
          title="Active Orders"
          value={metrics.activeOrders}
          subtitle={`${statusBreakdown.delivered} delivered`}
          icon={ShoppingBag}
          accentClass="bg-lake-teal/15 text-lake-teal"
        />
        <KpiCard
          title="Menu Items"
          value={metrics.totalFoods}
          subtitle={`${metrics.availableFoods} available now`}
          icon={UtensilsCrossed}
          accentClass="bg-meadow-green/15 text-meadow-green"
        />
        <KpiCard
          title={isAdmin ? "Registered Users" : "Account Status"}
          value={
            isAdmin
              ? metrics.totalUsers
              : user?.isVerified
                ? "Verified"
                : "Pending"
          }
          subtitle={
            isAdmin
              ? "Customers, riders & admins"
              : user?.email || "Active session"
          }
          icon={Users}
          accentClass="bg-autumn-gold/20 text-deep-navy"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Recent Orders Table (2 cols) */}
        <div className="xl:col-span-2 rounded-2xl border border-horizon-mist bg-white p-5 shadow-xs">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
            <div>
              <h2 className="text-card-h3">Recent Orders</h2>
              <p className="text-caption text-mountain-slate">
                Filter by fulfillment stage
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                "all",
                "pending",
                "preparing",
                "out_for_delivery",
                "delivered",
              ].map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`text-badge rounded-full px-3 py-1.5 transition cursor-pointer ${
                    statusFilter === status
                      ? "bg-deep-navy text-snow-white"
                      : "bg-cloud-tint text-mountain-slate hover:text-deep-navy"
                  }`}
                >
                  {status === "all" ? "All" : formatStatusLabel(status)}
                </button>
              ))}
            </div>
          </div>

          {isOrdersLoading && orders.length === 0 ? (
            <div className="space-y-3 py-4">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="h-12 w-full animate-pulse rounded-xl bg-cloud-tint"
                />
              ))}
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="rounded-xl bg-cloud-tint/60 p-8 text-center">
              <p className="text-body text-mountain-slate">
                No orders match this filter yet.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-horizon-mist text-caption uppercase text-mountain-slate">
                    <th className="py-3 pr-4 font-semibold">Order ID</th>
                    <th className="py-3 px-4 font-semibold">Items</th>
                    <th className="py-3 px-4 font-semibold">Total</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 pl-4 font-semibold text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-horizon-mist/60 text-caption">
                  {filteredOrders.map((order) => {
                    const itemCount =
                      order.items?.reduce(
                        (acc, i) => acc + (i.quantity || 1),
                        0,
                      ) || 0;
                    const amount = order.totalAmount ?? order.totalPrice ?? 0;

                    return (
                      <tr
                        key={order._id}
                        className="hover:bg-cloud-tint/40 transition"
                      >
                        <td className="py-3.5 pr-4 font-semibold text-deep-navy">
                          #
                          {String(order._id || "")
                            .slice(-6)
                            .toUpperCase()}
                        </td>
                        <td className="py-3.5 px-4 text-mountain-slate">
                          {itemCount} {itemCount === 1 ? "item" : "items"}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-ink">
                          {formatCurrency(amount)}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`text-badge inline-flex items-center rounded-full border px-2.5 py-1 ${
                              STATUS_STYLES[order.orderStatus] ||
                              "bg-cloud-tint text-ink border-horizon-mist"
                            }`}
                          >
                            {formatStatusLabel(order.orderStatus || "pending")}
                          </span>
                        </td>
                        <td className="py-3.5 pl-4 text-right text-mountain-slate">
                          {order.createdAt
                            ? new Date(order.createdAt).toLocaleDateString()
                            : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Column: Pipeline + Menu Snapshot */}
        <div className="space-y-6">
          {/* Order Pipeline */}
          <div className="rounded-2xl border border-horizon-mist bg-white p-5 shadow-xs">
            <h2 className="text-card-h3 mb-4">Order Pipeline</h2>
            <div className="space-y-3">
              <PipelineRow
                icon={Clock}
                label="Pending"
                count={statusBreakdown.pending}
                total={orders.length}
                barClass="bg-autumn-gold"
              />
              <PipelineRow
                icon={CheckCircle2}
                label="Confirmed & Prep"
                count={statusBreakdown.confirmed + statusBreakdown.preparing}
                total={orders.length}
                barClass="bg-lake-teal"
              />
              <PipelineRow
                icon={Truck}
                label="Out for Delivery"
                count={statusBreakdown.out_for_delivery}
                total={orders.length}
                barClass="bg-alpine-blue"
              />
              <PipelineRow
                icon={CheckCircle2}
                label="Delivered"
                count={statusBreakdown.delivered}
                total={orders.length}
                barClass="bg-meadow-green"
              />
              <PipelineRow
                icon={XCircle}
                label="Cancelled"
                count={statusBreakdown.cancelled}
                total={orders.length}
                barClass="bg-royal-sky"
              />
            </div>
          </div>

          {/* Menu Highlights */}
          <div className="rounded-2xl border border-horizon-mist bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-card-h3">Menu Snapshot</h2>
              <span className="text-badge rounded-full bg-cloud-tint px-2.5 py-1 text-mountain-slate">
                {metrics.availableFoods}/{metrics.totalFoods} live
              </span>
            </div>

            {isFoodsLoading && foods.length === 0 ? (
              <div className="space-y-2.5">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="h-12 animate-pulse rounded-xl bg-cloud-tint"
                  />
                ))}
              </div>
            ) : topFoods.length === 0 ? (
              <p className="text-caption text-mountain-slate">
                No food items found.
              </p>
            ) : (
              <ul className="divide-y divide-horizon-mist/60">
                {topFoods.map((food) => (
                  <li
                    key={food._id}
                    className="flex items-center justify-between py-2.5 gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-caption font-semibold text-deep-navy truncate">
                        {food.name}
                      </p>
                      <p className="text-badge text-mountain-slate truncate">
                        {food.category || "General"}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-caption font-bold text-ink">
                        {formatCurrency(food.price)}
                      </p>
                      <span
                        className={`text-badge ${
                          food.isAvailable !== false
                            ? "text-meadow-green"
                            : "text-royal-sky"
                        }`}
                      >
                        {food.isAvailable !== false ? "Available" : "Sold out"}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

const KpiCard = ({ title, value, subtitle, icon: Icon, accentClass }) => (
  <div className="rounded-2xl border border-horizon-mist bg-white p-5 shadow-xs flex items-start justify-between gap-4">
    <div>
      <p className="text-caption text-mountain-slate font-medium">{title}</p>
      <p className="text-card-price text-deep-navy mt-1">{value}</p>
      <p className="text-badge text-mountain-slate mt-1.5">{subtitle}</p>
    </div>
    <div className={`rounded-xl p-3 ${accentClass}`}>
      <Icon className="h-5 w-5" />
    </div>
  </div>
);

const PipelineRow = ({ icon: Icon, label, count, total, barClass }) => {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;

  return (
    <div>
      <div className="flex items-center justify-between text-caption mb-1">
        <span className="inline-flex items-center gap-2 text-ink font-medium">
          <Icon className="h-4 w-4 text-mountain-slate" />
          {label}
        </span>
        <span className="text-mountain-slate font-semibold">
          {count} <span className="text-badge">({pct}%)</span>
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-cloud-tint">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

export default Overviews;
