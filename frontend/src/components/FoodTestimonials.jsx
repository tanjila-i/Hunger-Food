import React, { useState } from "react";
import {
  Star,
  Quote,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const testimonials = [
  {
    id: 1,
    name: "Nusrat Jahan",
    role: "Food Blogger",
    avatar:
      "https://images.unsplash.com/photo-1786285848556-5c439a7ca6fd?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    rating: 5,
    orderedItem: "Smoky BBQ Beef Burger",
    review:
      "The burger arrived piping hot with the cheese still melted. Easily one of the juiciest patties I have had in town, and the packaging kept the fries super crispy.",
    date: "2 days ago",
    verified: true,
  },
  {
    id: 2,
    name: "Tanvir Ahmed",
    role: "Regular Customer",
    avatar:
      "https://images.unsplash.com/photo-1557862921-37829c790f19?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    rating: 5,
    orderedItem: "Spicy Thai Thick Soup",
    review:
      "Perfect comfort food for rainy evenings. Rich flavor, generous prawns and chicken, and delivered 10 minutes faster than the estimated time.",
    date: "5 days ago",
    verified: true,
  },
  {
    id: 3,
    name: "Sadia Rahman",
    role: "Coffee Enthusiast",
    avatar:
      "https://plus.unsplash.com/premium_photo-1689977927774-401b12d137d6?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    rating: 5,
    orderedItem: "Iced Caramel Macchiato",
    review:
      "Smooth espresso with just the right amount of sweetness. Their cold drinks stay chilled without getting watered down on the ride over.",
    date: "1 week ago",
    verified: true,
  },
  {
    id: 4,
    name: "Mahmudul Hasan",
    role: "Weekend Foodie",
    avatar:
      "https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    rating: 4,
    orderedItem: "Loaded Chicken Shawarma",
    review:
      "Packed with tender grilled chicken and garlic sauce. The portion size is huge for the price—definitely my go-to lunch order.",
    date: "2 weeks ago",
    verified: true,
  },
];

const FoodTestimonials = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
  };

  return (
    <section className="bg-cloud-tint py-16 md:py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="max-w-2xl">
            <span className="inline-block text-badge uppercase tracking-wider px-3 py-1.5 rounded-full bg-alpine-blue/10 text-alpine-blue mb-3">
              Customer Love
            </span>
            <h2 className="text-section-h2">What Hungry Foodies Are Saying</h2>
            <p className="text-body text-mountain-slate mt-3">
              Real reviews from customers enjoying fresh meals, hot soups, and
              handcrafted drinks delivered straight to their door.
            </p>
          </div>

          {/* Rating Summary Pill + Mobile Controls */}
          <div className="flex items-center justify-between md:justify-end gap-4">
            <div className="flex items-center gap-3 bg-snow-white border border-horizon-mist/70 px-4 py-2.5 rounded-2xl shadow-xs">
              <div className="flex items-center gap-1 text-autumn-gold">
                <Star className="w-5 h-5 fill-autumn-gold text-autumn-gold" />
                <span className="font-heading font-bold text-deep-navy text-lg">
                  4.9
                </span>
              </div>
              <div className="h-6 w-px bg-horizon-mist" />
              <span className="text-caption text-mountain-slate">
                Based on <strong className="text-ink">2,400+</strong> orders
              </span>
            </div>

            {/* Mobile Carousel Arrows */}
            <div className="flex md:hidden items-center gap-2">
              <button
                onClick={handlePrev}
                aria-label="Previous testimonial"
                className="p-2.5 rounded-full bg-snow-white border border-horizon-mist text-deep-navy hover:bg-alpine-blue hover:text-snow-white transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={handleNext}
                aria-label="Next testimonial"
                className="p-2.5 rounded-full bg-snow-white border border-horizon-mist text-deep-navy hover:bg-alpine-blue hover:text-snow-white transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Grid / Mobile Single Active Card */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {testimonials.map((item, idx) => (
            <article
              key={item.id}
              className={`${
                idx === activeIndex ? "flex" : "hidden md:flex"
              } flex-col justify-between bg-snow-white rounded-2xl p-6 border border-horizon-mist/70 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 relative`}
            >
              {/* Decorative Quote Icon */}
              <Quote className="w-8 h-8 text-alpine-blue/15 absolute top-5 right-5" />

              <div>
                {/* Star Rating */}
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, starIdx) => (
                    <Star
                      key={starIdx}
                      className={`w-4 h-4 ${
                        starIdx < item.rating
                          ? "fill-autumn-gold text-autumn-gold"
                          : "text-horizon-mist"
                      }`}
                    />
                  ))}
                </div>

                {/* Ordered Dish Tag */}
                <div className="mb-3">
                  <span className="inline-block text-badge px-2.5 py-1 rounded-md bg-cloud-tint text-lake-teal border border-lake-teal/20">
                    Ordered: {item.orderedItem}
                  </span>
                </div>

                {/* Review Text */}
                <p className="text-body text-ink/90 mb-6">"{item.review}"</p>
              </div>

              {/* Reviewer Footer */}
              <div className="pt-4 border-t border-horizon-mist/50 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={item.avatar}
                    alt={item.name}
                    className="w-11 h-11 rounded-full object-cover border-2 border-alpine-blue/20"
                  />
                  <div>
                    <h3 className="font-heading font-semibold text-sm text-deep-navy flex items-center gap-1.5">
                      {item.name}
                      {item.verified && (
                        <CheckCircle2
                          className="w-4 h-4 text-meadow-green shrink-0"
                          title="Verified Buyer"
                        />
                      )}
                    </h3>
                    <p className="text-caption text-mountain-slate">
                      {item.role}
                    </p>
                  </div>
                </div>

                <span className="text-caption text-mountain-slate shrink-0">
                  {item.date}
                </span>
              </div>
            </article>
          ))}
        </div>

        {/* Mobile Pagination Dots */}
        <div className="flex md:hidden justify-center items-center gap-2 mt-6">
          {testimonials.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => setActiveIndex(idx)}
              aria-label={`Go to review ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${
                idx === activeIndex
                  ? "w-6 bg-alpine-blue"
                  : "w-2 bg-horizon-mist"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FoodTestimonials;
