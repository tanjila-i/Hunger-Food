import React, { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  Home,
  UtensilsCrossed,
  Pizza,
  Soup,
  Coffee,
  CupSoda,
  LogIn,
  UserPlus,
  LogOut,
  LayoutDashboard,
  User as UserIcon,
  ShoppingBag,
  Menu,
  X,
  Flame,
} from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";

const PublicSidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  // Pull state & actions from Zustand
  const { user, isAuthenticated, isCheckingAuth, isLoading, logout } =
    useAuthStore();

  const navItems = [
    { name: "Home", path: "/", icon: Home },
    { name: "All Food", path: "/all-food", icon: UtensilsCrossed },
    { name: "Fast Food", path: "/fast-food", icon: Pizza },
    { name: "Soup", path: "/soup", icon: Soup },
    { name: "Coffee", path: "/coffee", icon: Coffee },
    { name: "Soft Drink", path: "/soft-drink", icon: CupSoda },
  ];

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

  // Role helpers
  const isStaff = user?.role === "admin" || user?.role === "delivery";
  const dashboardPath = user?.role === "admin" ? "/admin" : "/delivery";

  return (
    <>
      {/* Mobile Top Header Bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-deep-navy px-4 py-3 text-snow-white shadow-md md:hidden">
        <Link
          to="/"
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

        <button
          onClick={toggleSidebar}
          aria-label="Toggle Menu"
          className="rounded-lg p-2 text-snow-white transition-colors hover:bg-white/10 focus:outline-none"
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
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
              to="/"
              onClick={closeSidebar}
              className="flex items-center gap-3 font-heading text-xl font-bold tracking-wide text-snow-white"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-alpine-blue shadow-sm">
                <Flame className="h-6 w-6 text-autumn-gold" />
              </span>
              <span>
                Hunger <span className="text-autumn-gold">Food</span>
              </span>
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

          {/* Navigation Links with Icons */}
          <nav className="mt-6 px-3">
            <p className="mb-3 px-3 font-heading text-xs font-semibold tracking-wider text-horizon-mist uppercase">
              Menu Categories
            </p>
            <ul className="space-y-1.5">
              {navItems.map((item) => {
                const IconComponent = item.icon;
                return (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      end={item.path === "/"}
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

        {/* Bottom Auth Actions */}
        <div className="border-t border-white/10 p-4">
          {isCheckingAuth ? (
            /* Loading Skeleton during initial checkAuth */
            <div className="space-y-2.5 animate-pulse">
              <div className="h-12 rounded-xl bg-white/10" />
              <div className="h-10 rounded-xl bg-white/10" />
            </div>
          ) : isAuthenticated && user ? (
            /* Authenticated View */
            <div className="flex flex-col gap-2">
              {/* User Info Pill */}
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
                    {user.name || "User"}
                  </p>
                  <p className="truncate text-caption text-horizon-mist capitalize">
                    {user.role || "user"}
                  </p>
                </div>
              </div>

              {/* Role-Based Navigation Buttons */}
              {isStaff ? (
                /* Admin or Delivery Role -> Dashboard Link */
                <Link
                  to={dashboardPath}
                  onClick={closeSidebar}
                  className="flex items-center justify-center gap-2 rounded-xl bg-alpine-blue px-4 py-2.5 text-btn text-snow-white transition-colors hover:bg-royal-sky"
                >
                  <LayoutDashboard className="h-4 w-4 text-autumn-gold" />
                  <span>Dashboard</span>
                </Link>
              ) : (
                /* Regular User Role -> Profile & Orders Links */
                <>
                  <NavLink
                    to="/profile"
                    onClick={closeSidebar}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-btn transition-colors ${
                        isActive
                          ? "bg-alpine-blue text-snow-white"
                          : "border border-horizon-mist/20 bg-white/5 text-snow-white hover:bg-white/15"
                      }`
                    }
                  >
                    <UserIcon className="h-4 w-4 text-autumn-gold" />
                    <span>Profile</span>
                  </NavLink>

                  <NavLink
                    to="/my-orders"
                    onClick={closeSidebar}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-btn transition-colors ${
                        isActive
                          ? "bg-alpine-blue text-snow-white"
                          : "border border-horizon-mist/20 bg-white/5 text-snow-white hover:bg-white/15"
                      }`
                    }
                  >
                    <ShoppingBag className="h-4 w-4 text-autumn-gold" />
                    <span>My Orders</span>
                  </NavLink>
                </>
              )}

              {/* Logout Button (Shown for all logged-in roles) */}
              <button
                onClick={handleLogout}
                disabled={isLoading}
                className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-btn text-red-200 transition-colors hover:bg-red-500/20 hover:text-white disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" />
                <span>{isLoading ? "Logging out..." : "Logout"}</span>
              </button>
            </div>
          ) : (
            /* Guest View (Logged Out) */
            <div className="flex flex-col gap-2.5">
              <Link
                to="/login"
                onClick={closeSidebar}
                className="flex items-center justify-center gap-2 rounded-xl border border-horizon-mist/30 bg-white/5 px-4 py-2.5 text-btn text-snow-white transition-colors hover:bg-white/15"
              >
                <LogIn className="h-4 w-4 text-autumn-gold" />
                <span>Login</span>
              </Link>

              <Link
                to="/register"
                onClick={closeSidebar}
                className="flex items-center justify-center gap-2 rounded-xl bg-alpine-blue px-4 py-2.5 text-btn text-snow-white shadow-sm transition-colors hover:bg-royal-sky"
              >
                <UserPlus className="h-4 w-4 text-autumn-gold" />
                <span>Sign Up</span>
              </Link>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

export default PublicSidebar;
