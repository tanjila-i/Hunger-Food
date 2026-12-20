import React, { useEffect, useState, useRef } from "react";
import {
  Camera,
  CheckCircle2,
  Mail,
  Phone,
  MapPin,
  User as UserIcon,
  Calendar,
  ShieldCheck,
  Loader2,
  Save,
  AlertCircle,
  X,
  UtensilsCrossed,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuthStore } from "../../store/useAuthStore";

const DEFAULT_AVATAR =
  "https://static.vecteezy.com/system/resources/thumbnails/009/292/244/small/default-avatar-icon-of-social-media-user-vector.jpg";

const Profile = () => {
  const { user, getMyProfile, updateMyProfile, isLoading } = useAuthStore();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(DEFAULT_AVATAR);
  const [isFetching, setIsFetching] = useState(true);

  const fileInputRef = useRef(null);

  // 1. Load latest user profile on mount
  useEffect(() => {
    const loadProfile = async () => {
      try {
        await getMyProfile();
      } catch (err) {
        toast.error(err.message || "Could not load profile");
      } finally {
        setIsFetching(false);
      }
    };
    loadProfile();
  }, [getMyProfile]);

  // 2. Populate form fields whenever `user` updates
  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setPhone(user.phone || "");
      setAddress(
        typeof user.address === "string"
          ? user.address
          : user.address?.street || "",
      );
      setImagePreview(user.image || DEFAULT_AVATAR);
    }
  }, [user]);

  // 3. Clean up temporary blob URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be under 5MB");
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleDiscardPhoto = () => {
    setImageFile(null);
    setImagePreview(user?.image || DEFAULT_AVATAR);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Full name is required");
      return;
    }

    try {
      // Pass a plain object; your Zustand `updateMyProfile` builds FormData automatically
      await updateMyProfile({
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        ...(imageFile && { image: imageFile }),
      });

      setImageFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(err.message || "Failed to update profile");
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (isFetching && !user) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center bg-snow-white">
        <Loader2 className="h-9 w-9 animate-spin text-alpine-blue" />
      </div>
    );
  }

  return (
    <section className="min-h-screen bg-snow-white py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Page Header */}
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-badge inline-flex items-center gap-1.5 rounded-full bg-cloud-tint px-3 py-1.5 uppercase tracking-wider text-alpine-blue mb-2">
              <UtensilsCrossed className="h-3.5 w-3.5" /> Hunger Food Account
            </span>
            <h1 className="text-section-h2 text-deep-navy">My Profile</h1>
            <p className="text-body mt-1 text-mountain-slate">
              Manage your personal information, delivery address, and profile
              photo.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Left Column: Profile Overview Card */}
          <div className="lg:col-span-1">
            <div className="overflow-hidden rounded-2xl border border-horizon-mist/70 bg-white shadow-sm">
              {/* Hunger Food Crimson Gradient Banner */}
              <div className="h-28 bg-gradient-to-r from-royal-sky via-alpine-blue to-lake-teal" />

              <div className="px-6 pb-6">
                {/* Profile Photo with Upload Trigger */}
                <div className="relative -mt-14 mb-4 inline-block">
                  <img
                    src={imagePreview || DEFAULT_AVATAR}
                    onError={(e) => {
                      e.currentTarget.src = DEFAULT_AVATAR;
                    }}
                    alt={user?.name || "Profile Avatar"}
                    className="h-28 w-28 rounded-full border-4 border-white bg-cloud-tint object-cover shadow-md"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    title="Upload new photo"
                    className="absolute bottom-1 right-1 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-alpine-blue text-white shadow-md transition hover:bg-royal-sky"
                  >
                    <Camera className="h-4 w-4" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </div>

                {/* User Name & Email */}
                <h2 className="text-card-h3 text-deep-navy">
                  {user?.name || "Guest User"}
                </h2>
                <p className="text-caption mt-0.5 text-mountain-slate break-all">
                  {user?.email}
                </p>

                {/* Status & Role Badges */}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="text-badge inline-flex items-center gap-1 rounded-full bg-cloud-tint px-3 py-1.5 uppercase text-alpine-blue">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {user?.role || "user"}
                  </span>

                  {user?.isVerified ? (
                    <span className="text-badge inline-flex items-center gap-1 rounded-full bg-meadow-green/10 px-3 py-1.5 text-meadow-green">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Verified
                    </span>
                  ) : (
                    <span className="text-badge inline-flex items-center gap-1 rounded-full bg-autumn-gold/15 px-3 py-1.5 text-deep-navy">
                      <AlertCircle className="h-3.5 w-3.5 text-autumn-gold" />
                      Unverified
                    </span>
                  )}
                </div>

                {/* Account Metadata */}
                <div className="mt-6 space-y-3 border-t border-horizon-mist/50 pt-4 text-caption text-mountain-slate">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-mountain-slate" />
                      Member Since
                    </span>
                    <span className="font-semibold text-ink">
                      {formatDate(user?.createdAt)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-mountain-slate" />
                      Last Updated
                    </span>
                    <span className="font-semibold text-ink">
                      {formatDate(user?.updatedAt)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Edit Details Form */}
          <div className="lg:col-span-2">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-horizon-mist/70 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="mb-6 border-b border-horizon-mist/50 pb-4">
                <h3 className="text-card-h3 text-deep-navy">
                  Personal & Delivery Details
                </h3>
                <p className="text-caption mt-1 text-mountain-slate">
                  Keep your contact number and address updated for smooth order
                  deliveries.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                {/* Full Name */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="name"
                    className="text-form-label mb-1.5 block font-semibold text-deep-navy"
                  >
                    Full Name <span className="text-alpine-blue">*</span>
                  </label>
                  <div className="relative">
                    <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mountain-slate" />
                    <input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      required
                      className="text-form-input w-full rounded-xl border border-horizon-mist bg-snow-white py-2.5 pl-10 pr-4 text-ink outline-none transition focus:border-alpine-blue focus:ring-2 focus:ring-alpine-blue/20"
                    />
                  </div>
                </div>

                {/* Email Address (Read-only) */}
                <div>
                  <label
                    htmlFor="email"
                    className="text-form-label mb-1.5 block font-semibold text-deep-navy"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mountain-slate" />
                    <input
                      id="email"
                      type="email"
                      value={user?.email || ""}
                      disabled
                      className="text-form-input w-full cursor-not-allowed rounded-xl border border-horizon-mist/60 bg-cloud-tint py-2.5 pl-10 pr-4 text-mountain-slate"
                    />
                  </div>
                  <p className="text-caption mt-1 text-mountain-slate">
                    Email address cannot be changed.
                  </p>
                </div>

                {/* Phone Number */}
                <div>
                  <label
                    htmlFor="phone"
                    className="text-form-label mb-1.5 block font-semibold text-deep-navy"
                  >
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mountain-slate" />
                    <input
                      id="phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+880 1XXX-XXXXXX"
                      className="text-form-input w-full rounded-xl border border-horizon-mist bg-snow-white py-2.5 pl-10 pr-4 text-ink outline-none transition focus:border-alpine-blue focus:ring-2 focus:ring-alpine-blue/20"
                    />
                  </div>
                </div>

                {/* Delivery Address */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="address"
                    className="text-form-label mb-1.5 block font-semibold text-deep-navy"
                  >
                    Delivery Address
                  </label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-mountain-slate" />
                    <textarea
                      id="address"
                      rows={3}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House/Flat no., Road, Area, City..."
                      className="text-form-input w-full rounded-xl border border-horizon-mist bg-snow-white py-2.5 pl-10 pr-4 text-ink outline-none transition focus:border-alpine-blue focus:ring-2 focus:ring-alpine-blue/20"
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-horizon-mist/50 pt-6">
                {imageFile && (
                  <button
                    type="button"
                    onClick={handleDiscardPhoto}
                    disabled={isLoading}
                    className="text-btn inline-flex cursor-pointer items-center gap-2 rounded-xl border border-horizon-mist bg-white px-4 py-2.5 text-mountain-slate transition hover:bg-cloud-tint hover:text-deep-navy disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <X className="h-4 w-4" />
                    Discard Photo
                  </button>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="text-btn inline-flex cursor-pointer items-center gap-2 rounded-xl bg-alpine-blue px-6 py-2.5 text-white shadow-sm transition hover:bg-royal-sky disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Profile;
