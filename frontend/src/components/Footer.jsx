import React from "react";
import { Link } from "react-router-dom";
import {
  UtensilsCrossed,
  MapPin,
  Phone,
  Mail,
  Clock,
  ArrowUpRight,
} from "lucide-react";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const menuLinks = [
    { name: "All Foods", path: "/all-food" },
    { name: "Fast Food", path: "/fast-food" },
    { name: "Hot Soups", path: "/soup" },
    { name: "Fresh Coffee", path: "/coffee" },
    { name: "Soft Drinks", path: "/soft-drink" },
  ];

  const quickLinks = [
    { name: "Home", path: "/" },
    { name: "Sign In", path: "/login" },
    { name: "Create Account", path: "/register" },
  ];

  return (
    <footer className="bg-deep-navy text-horizon-mist border-t border-mountain-slate/30">
      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8 lg:py-16">
        {/* Top Grid */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-alpine-blue text-snow-white shadow-md">
                <UtensilsCrossed className="h-5 w-5" />
              </span>
              <span className="font-heading text-xl font-bold tracking-tight text-snow-white">
                Hunger <span className="text-autumn-gold">Food</span>
              </span>
            </Link>

            <p className="text-caption text-horizon-mist/90 max-w-xs leading-relaxed">
              Freshly prepared meals, artisan coffee, and refreshing drinks
              delivered hot to your table with bold flavor in every bite.
            </p>
          </div>

          {/* Menu Categories */}
          <div>
            <h3 className="text-footer-heading text-snow-white mb-4">
              Our Menu
            </h3>
            <ul className="space-y-2.5">
              {menuLinks.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="text-footer-link text-horizon-mist inline-flex items-center gap-1 transition-colors hover:text-autumn-gold"
                  >
                    <span>{item.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-footer-heading text-snow-white mb-4">
              Account & Links
            </h3>
            <ul className="space-y-2.5">
              {quickLinks.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="text-footer-link text-horizon-mist inline-flex items-center gap-1 transition-colors hover:text-autumn-gold"
                  >
                    <span>{item.name}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Opening Hours */}
          <div>
            <h3 className="text-footer-heading text-snow-white mb-4">
              Contact & Hours
            </h3>
            <ul className="space-y-3 text-footer-link">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-alpine-blue" />
                <span>124 Culinary Street, Downtown Food District</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-alpine-blue" />
                <span>+1 (555) 234-5678</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-alpine-blue" />
                <span>hello@hungerfood.com</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-1 h-4 w-4 shrink-0 text-autumn-gold" />
                <span>Mon – Sun: 10:00 AM – 11:00 PM</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-horizon-mist/15 pt-6 text-center sm:flex-row sm:text-left">
          <p className="text-caption text-horizon-mist/80">
            © {currentYear} Hunger Food. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6 text-caption text-horizon-mist/80">
            <a href="#" className="transition-colors hover:text-snow-white">
              Privacy Policy
            </a>
            <a href="#" className="transition-colors hover:text-snow-white">
              Terms of Service
            </a>
            <a href="#" className="transition-colors hover:text-snow-white">
              Cookie Policy
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
