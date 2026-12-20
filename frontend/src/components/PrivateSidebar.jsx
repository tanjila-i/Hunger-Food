import React, { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  UtensilsCrossed,
  PlusCircle,
  ShoppingBag,
  Users,
  Truck,
  CheckCircle2,
  User as UserIcon,
  Store,
  LogOut,
  Menu,
  X,
  Flame,
} from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";

const PrivateSidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const { user, isLoading, logout } = useAuthStore();

  const isAdmin = user?.role === "admin";
  const isDelivery = user?.role === "delivery";

  // Role-specific navigation items
  const adminNavItems = [
    { name: "Dashboard", path: "/admin", icon: LayoutDashboard, end: true },
    { name: "Manage Foods", path: "/admin/all-posts", icon: UtensilsCrossed },
    { name: "Add New Food", path: "/admin/post-food", icon: PlusCircle },
    { name: "All Orders", path: "/admin/all-orders", icon: ShoppingBag },
    { name: "Manage Users", path: "/admin/all-users", icon: Users },
    { name: "My Profile", path: "/profile", icon: UserIcon },
  ];

  const deliveryNavItems = [
    { name: "Dashboard", path: "/delivery", icon: LayoutDashboard, end: true },
    { name: "Active Deliveries", path: "/delivery/active", icon: Truck },
    { name: "Completed Orders", path: "/delivery/history", icon: CheckCircle2 },
    { name: "My Profile", path: "/profile", icon: UserIcon },
  ];

  const navItems = isAdmin ? adminNavItems : isDelivery ? deliveryNavItems : [];

  const toggleSidebar = () => setIsOpen(!isOpen);
  const closeSidebar = () => setIsOpen(false);

  const handleLogout = async () => {
    try {
      await logout();
      closeSidebar();
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <>
      {/* Mobile Top Header Bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-deep-navy px-4 py-3 text-snow-white shadow-md md:hidden">
        <Link
          to={isAdmin ? "/admin" : "/delivery"}
          onClick={closeSidebar}
          className="flex items-center gap-2 font-heading text-lg font-bold tracking-wide text-snow-white"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-alpine-blue text-snow-white">
            <Flame className="h-5 w-5 text-autumn-gold" />
          </span>
          <span>
            Hunger <span className="text-autumn-gold">Food</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <span className="rounded-md bg-white/10 px-2 py-1 text-badge text-autumn-gold uppercase">
            {user?.role || "Staff"}
          </span>
          <button
            onClick={toggleSidebar}
            aria-label="Toggle Menu"
            className="rounded-lg p-2 text-snow-white transition-colors hover:bg-white/10 focus:outline-none"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </header>

      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-ink/60 backdrop-blur-xs transition-opacity md:hidden"
        />
      )}

      {/* Sidebar Drawer (Mobile) & Fixed Sidebar (Desktop) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col justify-between bg-deep-navy text-snow-white transition-transform duration-300 ease-in-out md:sticky md:top-0 md:h-screen md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="overflow-y-auto">
          {/* Brand Header */}
          <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
            <Link
              to={isAdmin ? "/admin" : "/delivery"}
              onClick={closeSidebar}
              className="flex items-center gap-3 font-heading text-xl font-bold tracking-wide text-snow-white"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-alpine-blue shadow-sm">
                <Flame className="h-6 w-6 text-autumn-gold" />
              </span>
              <div className="flex flex-col">
                <span className="leading-none">
                  Hunger <span className="text-autumn-gold">Food</span>
                </span>
                <span className="mt-1 text-[10px] font-semibold tracking-widest text-horizon-mist uppercase">
                  {isAdmin ? "Admin Panel" : "Delivery Portal"}
                </span>
              </div>
            </Link>

            {/* Close Button inside Mobile Drawer */}
            <button
              onClick={closeSidebar}
              aria-label="Close Sidebar"
              className="rounded-lg p-1.5 text-horizon-mist hover:bg-white/10 hover:text-snow-white md:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Role-Based Navigation Links */}
          <nav className="mt-6 px-3">
            <p className="mb-3 px-3 font-heading text-xs font-semibold tracking-wider text-horizon-mist uppercase">
              {isAdmin ? "Management" : "Deliveries"}
            </p>
            <ul className="space-y-1.5">
              {navItems.map((item) => {
                const IconComponent = item.icon;
                return (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      end={item.end}
                      onClick={closeSidebar}
                      className={({ isActive }) =>
                        `group flex items-center gap-3.5 rounded-xl px-3.5 py-3 text-menu-link font-medium transition-all duration-200 ${
                          isActive
                            ? "bg-alpine-blue text-snow-white shadow-sm"
                            : "text-horizon-mist hover:bg-white/10 hover:text-snow-white"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <IconComponent
                            className={`h-5 w-5 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                              isActive
                                ? "text-autumn-gold"
                                : "text-horizon-mist group-hover:text-snow-white"
                            }`}
                          />
                          <span>{item.name}</span>
                        </>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        {/* Bottom Staff Profile & Actions */}
        <div className="border-t border-white/10 p-4">
          <div className="flex flex-col gap-2">
            {/* Staff Info Pill */}
            {user && (
              <div className="mb-1 flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-alpine-blue font-heading font-bold text-autumn-gold">
                  {user.name ? (
                    user.name.charAt(0).toUpperCase()
                  ) : (
                    <UserIcon className="h-4 w-4" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-heading text-sm font-semibold text-snow-white">
                    {user.name || "Staff Member"}
                  </p>
                  <p className="truncate text-caption text-autumn-gold capitalize">
                    {user.role}
                  </p>
                </div>
              </div>
            )}

            {/* Back to Public Website Link */}
            <Link
              to="/"
              onClick={closeSidebar}
              className="flex items-center justify-center gap-2 rounded-xl border border-horizon-mist/25 bg-white/5 px-4 py-2.5 text-btn text-snow-white transition-colors hover:bg-white/15"
            >
              <Store className="h-4 w-4 text-autumn-gold" />
              <span>Back to Store</span>
            </Link>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              disabled={isLoading}
              className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-btn text-red-200 transition-colors hover:bg-red-500/20 hover:text-white disabled:opacity-50"
            >
              <LogOut className="h-4 w-4" />
              <span>{isLoading ? "Logging out..." : "Logout"}</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default PrivateSidebar;
