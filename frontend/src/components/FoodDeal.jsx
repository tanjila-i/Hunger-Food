import React, { useState } from "react";
import {
  Flame,
  Clock,
  ShoppingBag,
  Check,
  Tag,
  ArrowRight,
} from "lucide-react";

const FOOD_DEALS = [
  {
    id: 1,
    badge: "40% OFF",
    tag: "Hot Deal",
    title: "Double Smash Burger Combo",
    description:
      "Two juicy beef patties, melted cheddar, crispy fries, and a chilled soft drink.",
    originalPrice: 18.5,
    dealPrice: 11.1,
    validUntil: "Ends in 4h 30m",
    promoCode: "SMASH40",
    image:
      "https://plus.unsplash.com/premium_photo-1684349034700-d3abbaa83ee1?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    featured: true,
  },
  {
    id: 2,
    badge: "BUY 1 GET 1",
    tag: "Weekend Special",
    title: "Wood-Fired Pepperoni Feast",
    description:
      "Order any large classic pepperoni pizza and get a second medium margherita free.",
    originalPrice: 28.0,
    dealPrice: 16.99,
    validUntil: "Today Only",
    promoCode: "BOGOPIZZA",
    image:
      "https://images.unsplash.com/photo-1602658014714-26b99d5a45cf?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    featured: false,
  },
  {
    id: 3,
    badge: "30% OFF",
    tag: "Lunch Box",
    title: "Spicy Crispy Chicken Bucket",
    description:
      "8 pieces of golden spicy fried chicken served with garlic dip and coleslaw.",
    originalPrice: 22.0,
    dealPrice: 15.4,
    validUntil: "12 PM – 4 PM",
    promoCode: "CRISPY30",
    image:
      "https://plus.unsplash.com/premium_photo-1683657860968-7474e7ea2d80?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    featured: false,
  },
  {
    id: 4,
    badge: "SAVE $8",
    tag: "Family Platter",
    title: "Grilled Kebab & Platter Box",
    description:
      "Assorted seekh kebabs, grilled chicken tikka, warm naan bread, and mint chutney.",
    originalPrice: 32.0,
    dealPrice: 24.0,
    validUntil: "Limited Stock",
    promoCode: "FEAST8",
    image:
      "https://images.unsplash.com/photo-1696950170288-175d13abb0a6?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    featured: false,
  },
];

const FoodDeal = () => {
  const [copiedCode, setCopiedCode] = useState(null);
  const [claimedIds, setClaimedIds] = useState([]);

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleClaimDeal = (id) => {
    if (!claimedIds.includes(id)) {
      setClaimedIds([...claimedIds, id]);
    }
  };

  return (
    <section className="bg-cloud-tint py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-autumn-gold/20 text-deep-navy text-badge uppercase tracking-wider mb-3">
              <Flame className="w-3.5 h-3.5 text-alpine-blue fill-alpine-blue" />
              Limited Time Offers
            </span>
            <h2 className="text-section-h2">Today&apos;s Hot Food Deals</h2>
            <p className="text-body text-mountain-slate mt-2 max-w-xl">
              Grab exclusive combo discounts and freshly prepared favorites
              before the timer runs out.
            </p>
          </div>

          <a
            href="/all-food"
            className="inline-flex items-center gap-2 text-btn text-alpine-blue hover:text-royal-sky transition-colors self-start md:self-auto"
          >
            View All Menu
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        {/* Featured Deal Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-royal-sky via-alpine-blue to-deep-navy text-snow-white p-6 sm:p-8 lg:p-10 mb-10 shadow-lg">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 bg-autumn-gold text-deep-navy px-3 py-1 rounded-full text-badge font-bold uppercase">
                <Flame className="w-3.5 h-3.5" />
                Deal of the Day • 40% OFF
              </div>
              <h3 className="font-heading text-2xl sm:text-4xl font-bold text-snow-white leading-tight">
                Double Smash Burger + Fries &amp; Drink
              </h3>
              <p className="text-body text-horizon-mist max-w-lg">
                Seared to perfection with house special sauce. Use code{" "}
                <span className="font-bold text-autumn-gold">SMASH40</span> at
                checkout for instant savings.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-card-price text-autumn-gold">
                    $11.10
                  </span>
                  <span className="text-sm line-through text-horizon-mist">
                    $18.50
                  </span>
                </div>

                <button
                  onClick={() => handleClaimDeal(1)}
                  className="inline-flex items-center gap-2 bg-snow-white text-deep-navy hover:bg-autumn-gold hover:text-deep-navy px-6 py-3.5 rounded-full text-btn transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4 text-alpine-blue" />
                  {claimedIds.includes(1) ? "Added to Order" : "Claim Deal Now"}
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-xl overflow-hidden border-2 border-snow-white/20 shadow-md aspect-[16/10]">
                <img
                  src={FOOD_DEALS[0].image}
                  alt={FOOD_DEALS[0].title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 right-3 bg-deep-navy/85 backdrop-blur-xs text-snow-white px-3 py-1.5 rounded-lg text-badge flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-autumn-gold" />
                  Ends in 4h 30m
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Deal Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FOOD_DEALS.map((deal) => {
            const isClaimed = claimedIds.includes(deal.id);
            const isCopied = copiedCode === deal.promoCode;

            return (
              <div
                key={deal.id}
                className="group bg-snow-white rounded-2xl border border-horizon-mist/70 overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 flex flex-col"
              >
                {/* Card Image & Badges */}
                <div className="relative h-48 overflow-hidden bg-deep-navy">
                  <img
                    src={deal.image}
                    alt={deal.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-3 left-3 bg-alpine-blue text-snow-white px-3 py-1.5 rounded-lg text-badge font-bold shadow-xs">
                    {deal.badge}
                  </span>
                  <span className="absolute top-3 right-3 bg-autumn-gold text-deep-navy px-2.5 py-1 rounded-lg text-badge font-semibold">
                    {deal.tag}
                  </span>
                </div>

                {/* Card Content */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 text-caption text-mountain-slate mb-1.5">
                      <Clock className="w-3.5 h-3.5 text-lake-teal" />
                      <span>{deal.validUntil}</span>
                    </div>

                    <h3 className="text-card-h3 mb-2 line-clamp-1">
                      {deal.title}
                    </h3>

                    <p className="text-caption text-mountain-slate line-clamp-2 mb-4">
                      {deal.description}
                    </p>
                  </div>

                  <div className="space-y-4 pt-3 border-t border-horizon-mist/50">
                    {/* Price & Promo Pill */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-baseline gap-2">
                        <span className="text-card-price text-alpine-blue">
                          ${deal.dealPrice.toFixed(2)}
                        </span>
                        <span className="text-caption line-through text-mountain-slate">
                          ${deal.originalPrice.toFixed(2)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopyCode(deal.promoCode)}
                        title="Click to copy promo code"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-dashed border-alpine-blue/60 bg-cloud-tint text-deep-navy text-badge hover:bg-alpine-blue/10 transition-colors cursor-pointer"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3 h-3 text-meadow-green" />
                            <span className="text-meadow-green">Copied</span>
                          </>
                        ) : (
                          <>
                            <Tag className="w-3 h-3 text-alpine-blue" />
                            <span>{deal.promoCode}</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Action Button */}
                    <button
                      type="button"
                      onClick={() => handleClaimDeal(deal.id)}
                      className={`w-full py-3 px-4 rounded-xl text-btn flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                        isClaimed
                          ? "bg-meadow-green text-snow-white"
                          : "bg-alpine-blue hover:bg-royal-sky text-snow-white"
                      }`}
                    >
                      {isClaimed ? (
                        <>
                          <Check className="w-4 h-4" />
                          Deal Claimed
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-4 h-4" />
                          Order Deal
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FoodDeal;
