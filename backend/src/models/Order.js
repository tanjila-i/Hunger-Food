import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    food: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Food",
      required: [true, "Food reference is required"],
    },
    // Snapshot fields so historical orders stay accurate even if menu prices/images change later
    name: {
      type: String,
      required: [true, "Food name is required"],
      trim: true,
    },
    image: {
      type: String,
      required: [true, "Food image URL is required"],
    },
    category: {
      type: String,
      default: "",
    },
    price: {
      type: Number,
      required: [true, "Item price is required"],
      min: [0, "Price cannot be negative"],
    },
    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [1, "Quantity must be at least 1"],
    },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      unique: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Customer user ID is required"],
      index: true,
    },
    // Matches the "delivery" role in your User model
    deliveryBoy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "Order must contain at least one food item",
      },
    },
    shippingAddress: {
      fullName: {
        type: String,
        required: [true, "Recipient name is required"],
        trim: true,
      },
      phone: {
        type: String,
        required: [true, "Contact phone number is required"],
        trim: true,
      },
      street: {
        type: String,
        required: [true, "Street address is required"],
        trim: true,
      },
      city: {
        type: String,
        required: [true, "City is required"],
        trim: true,
      },
      postalCode: {
        type: String,
        trim: true,
        default: "",
      },
      instructions: {
        type: String,
        trim: true,
        maxlength: [250, "Delivery instructions cannot exceed 250 characters"],
        default: "",
      },
    },
    itemsPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    deliveryFee: {
      type: Number,
      default: 0,
      min: 0,
    },
    taxPrice: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentMethod: {
      type: String,
      enum: ["COD", "Cash on Delivery", "Card", "Online"],
      default: "COD",
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },
    paymentInfo: {
      transactionId: { type: String, default: "" },
      paidAt: { type: Date, default: null },
    },
    orderStatus: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "preparing",
        "out_for_delivery",
        "delivered",
        "cancelled",
      ],
      default: "pending",
      index: true,
    },
    deliveredAt: {
      type: Date,
      default: null,
    },
    cancelledAt: {
      type: Date,
      default: null,
    },
    cancellationReason: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

// Auto-generate a readable order number (e.g., HF-20261219-4821) before saving
orderSchema.pre("validate", function () {
  if (!this.orderNumber) {
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const randomPart = Math.floor(1000 + Math.random() * 9000);
    this.orderNumber = `HF-${datePart}-${randomPart}`;
  }
});

const Order = mongoose.model("Order", orderSchema);

export default Order;
