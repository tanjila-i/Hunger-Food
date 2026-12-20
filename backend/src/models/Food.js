import mongoose from "mongoose";

const foodSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Food name is required"],
      trim: true,
      maxlength: [100, "Food name cannot exceed 100 characters"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: {
        values: ["Fast Food", "Soup", "Coffee", "Soft Drink", "Deals"],
        message: "{VALUE} is not a valid category",
      },
      index: true,
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    rating: {
      type: Number,
      default: 4.5,
      min: [0, "Rating must be at least 0"],
      max: [5, "Rating cannot exceed 5"],
    },
    prepTime: {
      type: String,
      required: [true, "Preparation time is required"],
      trim: true,
      default: "15 min",
    },
    badge: {
      type: String,
      trim: true,
      default: "", // e.g., "Hot Deal", "Chef's Special", "Best Seller"
    },
    badgeColor: {
      type: String,
      trim: true,
      default: "bg-autumn-gold text-deep-navy",
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    image: {
      url: {
        type: String,
        required: [true, "Food image URL is required"],
      },
      public_id: {
        type: String,
        default: "", // Useful for deleting/updating images in Cloudinary
      },
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

// Text index for fast search across name and description
foodSchema.index({ name: "text", description: "text" });

const Food = mongoose.model("Food", foodSchema);

export default Food;

// {
//   "name": "Smoky Double Smash Burger",
//   "category": "Fast Food",
//   "price": 12.99,
//   "rating": 4.9,
//   "prepTime": "15 min",
//   "badge": "Hot Deal",
//   "badgeColor": "bg-autumn-gold text-deep-navy",
//   "description": "Two seared beef patties, aged cheddar, caramelized onions, and house smoky sauce on a toasted brioche bun.",
//   "image": {
//     "url": "https://cloudinary.com",
//     "public_id": "hunger_food/menu/burger"
//   },
//   "isAvailable": true
// }
