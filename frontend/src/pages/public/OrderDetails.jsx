import React, { useEffect, useState } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Phone,
  User,
  CreditCard,
  Banknote,
  CheckCircle2,
  Plus,
  Minus,
  Loader2,
  AlertCircle,
  Building2,
} from "lucide-react";
import toast from "react-hot-toast";
import { useFoodStore } from "../../store/useFoodStore";
import { useAuthStore } from "../../store/useAuthStore";
import { useOrderStore } from "../../store/useOrderStore";

const API_BASE_URL = import.meta.env.VITE_API_URL || "https://hunger-food-au2j.onrender.com";
const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80";

const PAYMENT_METHODS = [
  {
    value: "Cash on Delivery",
    label: "Cash on Delivery",
    description: "Pay with cash when your order arrives.",
    icon: Banknote,
  },
  {
    value: "Card",
    label: "Card Payment",
    description: "Pay securely with debit or credit card.",
    icon: CreditCard,
  },
];

const resolveFoodImage = (imageField) => {
  if (!imageField) return FALLBACK_IMAGE;
  const rawPath =
    typeof imageField === "string"
      ? imageField
      : imageField?.url || imageField?.secure_url || "";
  if (!rawPath) return FALLBACK_IMAGE;
  if (
    rawPath.startsWith("http://") ||
    rawPath.startsWith("https://") ||
    rawPath.startsWith("data:")
  ) {
    return rawPath;
  }
  const normalizedPath = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
  return `${API_BASE_URL}${normalizedPath}`;
};

const OrderDetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const { selectedFood, isLoading, error, getSingleFood } = useFoodStore();
  const { user } = useAuthStore();
  const { createOrder, isSubmitting } = useOrderStore();

  // Prefer state passed from FoodInfo; fallback to store if page was refreshed
  const foodItem = location.state?.food || selectedFood;

  const [quantity, setQuantity] = useState(
    Math.max(1, Number(location.state?.quantity) || 1),
  );
  const [fullName, setFullName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [city, setCity] = useState(
    typeof user?.address === "object" ? user.address?.city || "" : "",
  );
  const [address, setAddress] = useState(
    typeof user?.address === "string"
      ? user.address
      : user?.address?.street || "",
  );
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");

  useEffect(() => {
    if (!location.state?.food && id) {
      getSingleFood(id).catch(() => {});
    }
  }, [id, location.state, getSingleFood]);

  useEffect(() => {
    if (user) {
      setFullName((prev) => prev || user.name || "");
      setPhone((prev) => prev || user.phone || "");
      setCity(
        (prev) =>
          prev ||
          (typeof user.address === "object" ? user.address?.city || "" : ""),
      );
      setAddress(
        (prev) =>
          prev ||
          (typeof user.address === "string"
            ? user.address
            : user.address?.street || ""),
      );
    }
  }, [user]);

  if (isLoading && !foodItem) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-alpine-blue" />
      </div>
    );
  }

  if ((error && !foodItem) || !foodItem) {
    return (
      <div className="mx-auto my-16 flex max-w-md flex-col items-center rounded-2xl border border-horizon-mist bg-cloud-tint p-8 text-center">
        <AlertCircle className="mb-3 h-10 w-10 text-alpine-blue" />
        <h2 className="text-card-h3 mb-2">Order Item Not Found</h2>
        <p className="text-body mb-6 text-mountain-slate">
          {error || "We couldn't find the dish for this order."}
        </p>
        <button
          type="button"
          onClick={() => navigate("/all-food")}
          className="text-btn cursor-pointer rounded-xl bg-alpine-blue px-5 py-2.5 text-snow-white hover:bg-royal-sky"
        >
          Browse Menu
        </button>
      </div>
    );
  }

  const isUnavailable = foodItem.isAvailable === false;
  const maxStock =
    typeof foodItem.stock === "number" && foodItem.stock > 0
      ? foodItem.stock
      : 20;
  const unitPrice = Number(foodItem.price || 0);
  const subtotal = unitPrice * quantity;
  const deliveryFee = subtotal > 0 ? 2.5 : 0;
  const totalAmount = subtotal + deliveryFee;
  const foodImage = resolveFoodImage(foodItem.image || foodItem.images?.[0]);

  const handleDecrement = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const handleIncrement = () => {
    setQuantity((prev) => Math.min(maxStock, prev + 1));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (isUnavailable) {
      toast.error("This dish is currently unavailable.");
      return;
    }
    if (!fullName.trim() || !phone.trim() || !address.trim()) {
      toast.error("Please fill in your name, phone, and delivery address.");
      return;
    }

    try {
      const payload = {
        items: [
          {
            food: foodItem._id || id,
            name: foodItem.name,
            price: unitPrice,
            quantity,
            image: foodImage,
          },
        ],
        shippingAddress: {
          fullName: fullName.trim(),
          phone: phone.trim(),
          street: address.trim(),
          ...(city.trim() ? { city: city.trim() } : {}),
        },
        paymentMethod,
        notes: notes.trim(),
        itemsPrice: Number(subtotal.toFixed(2)),
        deliveryFee: Number(deliveryFee.toFixed(2)),
        totalPrice: Number(totalAmount.toFixed(2)),
      };

      const response = await createOrder(payload);
      toast.success(response?.message || "Order placed successfully!");
      navigate("/my-orders", { state: { newOrder: response?.order } });
    } catch (err) {
      toast.error(err.message || "Failed to place order. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-snow-white px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="text-btn mb-6 inline-flex cursor-pointer items-center gap-2 text-mountain-slate transition hover:text-alpine-blue"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dish
        </button>

        <h1 className="text-section-h2 mb-2 text-deep-navy">Order Details</h1>
        <p className="text-body mb-8 text-mountain-slate">
          Review your item and enter your delivery information to complete your
          order.
        </p>

        <form
          onSubmit={handlePlaceOrder}
          className="grid grid-cols-1 gap-8 lg:grid-cols-3"
        >
          {/* Left: Delivery & Payment Form */}
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-2xl border border-horizon-mist/70 bg-snow-white p-6 shadow-sm">
              <h2 className="text-card-h3 mb-5 text-deep-navy">
                Delivery Information
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="fullName"
                    className="text-form-label mb-1.5 block font-semibold text-deep-navy"
                  >
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-mountain-slate" />
                    <input
                      id="fullName"
                      type="text"
                      required
                      disabled={isSubmitting}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="text-form-input w-full rounded-xl border border-horizon-mist bg-snow-white py-2.5 pr-4 pl-10 text-ink outline-none focus:border-alpine-blue disabled:opacity-60"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="text-form-label mb-1.5 block font-semibold text-deep-navy"
                  >
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-mountain-slate" />
                    <input
                      id="phone"
                      type="tel"
                      required
                      disabled={isSubmitting}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+880 1XXX-XXXXXX"
                      className="text-form-input w-full rounded-xl border border-horizon-mist bg-snow-white py-2.5 pr-4 pl-10 text-ink outline-none focus:border-alpine-blue disabled:opacity-60"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="city"
                    className="text-form-label mb-1.5 block font-semibold text-deep-navy"
                  >
                    City / Area
                  </label>
                  <div className="relative">
                    <Building2 className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-mountain-slate" />
                    <input
                      id="city"
                      type="text"
                      disabled={isSubmitting}
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g., Dhaka"
                      className="text-form-input w-full rounded-xl border border-horizon-mist bg-snow-white py-2.5 pr-4 pl-10 text-ink outline-none focus:border-alpine-blue disabled:opacity-60"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="address"
                    className="text-form-label mb-1.5 block font-semibold text-deep-navy"
                  >
                    Delivery Address
                  </label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-mountain-slate" />
                    <textarea
                      id="address"
                      rows={3}
                      required
                      disabled={isSubmitting}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House/flat number, road, landmark..."
                      className="text-form-input w-full rounded-xl border border-horizon-mist bg-snow-white py-2.5 pr-4 pl-10 text-ink outline-none focus:border-alpine-blue disabled:opacity-60"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="notes"
                    className="text-form-label mb-1.5 block font-semibold text-deep-navy"
                  >
                    Delivery Notes (Optional)
                  </label>
                  <textarea
                    id="notes"
                    rows={2}
                    disabled={isSubmitting}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Spice preference, gate instructions, etc."
                    className="text-form-input w-full rounded-xl border border-horizon-mist bg-snow-white px-4 py-2.5 text-ink outline-none focus:border-alpine-blue disabled:opacity-60"
                  />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="rounded-2xl border border-horizon-mist/70 bg-snow-white p-6 shadow-sm">
              <h2 className="text-card-h3 mb-4 text-deep-navy">
                Payment Method
              </h2>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {PAYMENT_METHODS.map((method) => {
                  const Icon = method.icon;
                  const isSelected = paymentMethod === method.value;

                  return (
                    <button
                      key={method.value}
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setPaymentMethod(method.value)}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-left transition ${
                        isSelected
                          ? "border-alpine-blue bg-cloud-tint/70"
                          : "border-horizon-mist hover:border-alpine-blue/50"
                      }`}
                    >
                      <Icon
                        className={`mt-0.5 h-5 w-5 shrink-0 ${
                          isSelected
                            ? "text-alpine-blue"
                            : "text-mountain-slate"
                        }`}
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-btn font-semibold text-deep-navy">
                            {method.label}
                          </span>
                          {isSelected && (
                            <CheckCircle2 className="h-4 w-4 text-alpine-blue" />
                          )}
                        </div>
                        <p className="mt-1 text-xs text-mountain-slate">
                          {method.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Order Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-6 rounded-2xl border border-horizon-mist/70 bg-cloud-tint/50 p-6 shadow-sm">
              <h2 className="text-card-h3 mb-4 text-deep-navy">
                Order Summary
              </h2>

              <div className="mb-5 flex gap-4 border-b border-horizon-mist pb-5">
                <img
                  src={foodImage}
                  alt={foodItem.name}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_IMAGE;
                  }}
                  className="h-20 w-20 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-semibold text-deep-navy">
                    {foodItem.name}
                  </h3>
                  <p className="text-sm text-mountain-slate">
                    ${unitPrice.toFixed(2)} each
                  </p>
                  {isUnavailable ? (
                    <span className="mt-1.5 inline-block rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">
                      Unavailable
                    </span>
                  ) : (
                    <div className="mt-2.5 inline-flex items-center rounded-lg border border-horizon-mist bg-snow-white">
                      <button
                        type="button"
                        disabled={isSubmitting || quantity <= 1}
                        onClick={handleDecrement}
                        aria-label="Decrease quantity"
                        className="cursor-pointer p-1.5 text-deep-navy transition hover:text-alpine-blue disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-8 text-center text-sm font-semibold text-deep-navy">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        disabled={isSubmitting || quantity >= maxStock}
                        onClick={handleIncrement}
                        aria-label="Increase quantity"
                        className="cursor-pointer p-1.5 text-deep-navy transition hover:text-alpine-blue disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-mountain-slate">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-mountain-slate">
                  <span>Delivery Fee</span>
                  <span>${deliveryFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t border-horizon-mist pt-3 text-base font-bold text-deep-navy">
                  <span>Total</span>
                  <span>${totalAmount.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || isUnavailable}
                className="text-btn mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-alpine-blue px-5 py-3 font-semibold text-snow-white transition hover:bg-royal-sky disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Placing Order...
                  </>
                ) : isUnavailable ? (
                  "Currently Unavailable"
                ) : (
                  `Place Order · $${totalAmount.toFixed(2)}`
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OrderDetails;
