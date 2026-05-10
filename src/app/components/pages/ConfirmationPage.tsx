import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router";
import {
  CheckCircle2,
  Star,
  MapPin,
  Clock,
  Calendar,
  Share2,
  Download,
  Crown,
  Zap,
  User,
} from "lucide-react";
import { doc, getFirestore, onSnapshot } from "firebase/firestore";
import { app } from "../../../firebase";

const db = getFirestore(app);

type ConfirmationLocationState = {
  type?: "booking" | "payment" | string;
  amount?: number;
  method?: string;
  description?: string;
  bookingId?: string;
  booking?: {
    id?: string;
    cleanerId?: string | null;
    assignedCleanerId?: string | null;
    selectedCleanerId?: string | null;
    cleanerName?: string | null;
    serviceType?: string;
    totalAmount?: number;
    dateTime?: unknown;
    locationAddress?: string;
    location?: string;
  };
  cleanerId?: string | null;
};

type BookingRecord = {
  id: string;
  cleanerId?: string | null;
  assignedCleanerId?: string | null;
  selectedCleanerId?: string | null;
  cleanerName?: string | null;
  assignedCleanerName?: string | null;
  selectedCleanerName?: string | null;
  serviceType?: string;
  totalAmount?: number;
  dateTime?: unknown;
  locationAddress?: string;
  location?: string;
};

type CleanerRecord = {
  id: string;
  name?: string;
  fullName?: string;
  email?: string;
  rating?: number;
  completedJobs?: number;
  totalCompletedJobs?: number;
  status?: string;
  isAvailable?: boolean;
  profileImage?: string;
  avatarUrl?: string;
  photoURL?: string;
  imageUrl?: string;
};

function toDateTimeString(value: unknown) {
  if (!value) return "";
  if (value instanceof Date) return value.toLocaleString();

  if (typeof value === "string") {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleString();
    }
  }

  if (typeof value === "object" && value !== null && "toDate" in value && typeof (value as { toDate?: () => Date }).toDate === "function") {
    return (value as { toDate: () => Date }).toDate().toLocaleString();
  }

  return "";
}

function formatBookingDate(value: unknown) {
  const text = toDateTimeString(value);
  if (!text) return "Date not available";
  const [datePart] = text.split(", ");
  return datePart || text;
}

function formatBookingTime(value: unknown) {
  const text = toDateTimeString(value);
  if (!text) return "Time not available";
  const parts = text.split(", ");
  return parts[parts.length - 1] || text;
}

export function ConfirmationPage() {
  const confettiTriggered = useState(false)[0];
  const location = useLocation();
  const state = (location.state || { type: "booking" }) as ConfirmationLocationState;

  const isSubscription = state.type === "payment" && state.description?.includes("Subscription");

  const bookingId = state.bookingId || state.booking?.id || "";
  const initialBooking = state.booking ?? null;

  const [liveBooking, setLiveBooking] = useState<BookingRecord | null>(
    initialBooking
      ? {
          id: initialBooking.id || bookingId || "booking",
          cleanerId: initialBooking.cleanerId ?? initialBooking.assignedCleanerId ?? initialBooking.selectedCleanerId ?? null,
          assignedCleanerId: initialBooking.assignedCleanerId ?? null,
          selectedCleanerId: initialBooking.selectedCleanerId ?? null,
          cleanerName: initialBooking.cleanerName ?? null,
          serviceType: initialBooking.serviceType,
          totalAmount: initialBooking.totalAmount,
          dateTime: initialBooking.dateTime,
          locationAddress: initialBooking.locationAddress,
          location: initialBooking.location,
        }
      : null,
  );
  const [cleaner, setCleaner] = useState<CleanerRecord | null>(null);

  useEffect(() => {
    if (!bookingId) {
      return;
    }

      const unsubscribe = onSnapshot(
      doc(db, "bookings", bookingId),
      (snapshot) => {
        if (!snapshot.exists()) {
          setLiveBooking(initialBooking ? null : null);
          return;
        }

        const bookingData = snapshot.data() as BookingRecord;
        const { id: _bookingId, ...bookingRest } = bookingData;
        setLiveBooking({
          id: snapshot.id,
          ...bookingRest,
        });
      },
      (error) => {
        console.error("Failed to load booking confirmation data:", error);
      },
    );

    return unsubscribe;
  }, [bookingId, initialBooking]);

  const cleanerId =
    liveBooking?.cleanerId ||
    liveBooking?.assignedCleanerId ||
    liveBooking?.selectedCleanerId ||
    state.cleanerId ||
    state.booking?.cleanerId ||
    state.booking?.assignedCleanerId ||
    state.booking?.selectedCleanerId ||
    null;

  useEffect(() => {
    if (!cleanerId) {
      setCleaner(null);
      return;
    }

    const unsubscribe = onSnapshot(
      doc(db, "cleaners", cleanerId),
      (snapshot) => {
        if (!snapshot.exists()) {
          setCleaner(null);
          return;
        }

        setCleaner({
          id: snapshot.id,
          ...(snapshot.data() as Omit<CleanerRecord, "id">),
        });
      },
      (error) => {
        console.error("Failed to load cleaner confirmation data:", error);
      },
    );

    return unsubscribe;
  }, [cleanerId]);

  const bookingService = liveBooking?.serviceType || state.description?.split(" - ")[0] || "Basic Cleaning";
  const bookingAmount = liveBooking?.totalAmount ?? state.amount ?? 849;
  const bookingDate = liveBooking?.dateTime || state.booking?.dateTime;
  const bookingAddress = liveBooking?.locationAddress || liveBooking?.location || state.booking?.locationAddress || state.booking?.location || "Waiting for address";

  const cleanerName = cleaner?.fullName || cleaner?.name || liveBooking?.cleanerName || "Waiting for available cleaner...";
  const cleanerRating = typeof cleaner?.rating === "number" ? cleaner.rating.toFixed(1) : null;
  const completedJobs =
    typeof cleaner?.completedJobs === "number"
      ? cleaner.completedJobs
      : typeof cleaner?.totalCompletedJobs === "number"
        ? cleaner.totalCompletedJobs
        : null;
  const cleanerImage = cleaner?.profileImage || cleaner?.avatarUrl || cleaner?.photoURL || cleaner?.imageUrl || "";
  const cleanerStatus = cleaner
    ? cleaner.isAvailable === false
      ? "On the way"
      : cleaner.status || "Available"
    : "Waiting for available cleaner...";

  useEffect(() => {
    if (!confettiTriggered) {
      // no-op placeholder to preserve the original one-time trigger intent without altering layout
    }
  }, [confettiTriggered]);

  useEffect(() => {
    let cancelled = false;

    if (!cancelled) {
      import("canvas-confetti").then((module) => {
        const confetti = module.default;
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.3 },
          colors: ["#0EA5E9", "#22C55E", "#F59E0B", "#8B5CF6"],
        });
      });
    }

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-12">
      <div className="text-center mb-8">
        <div className="relative inline-flex items-center justify-center mb-5">
          <div className="w-28 h-28 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-16 h-16 text-green-500" />
          </div>
          <div className="absolute -top-2 -right-2 text-3xl animate-bounce">🎉</div>
        </div>
        <h1 className="text-gray-800 mb-2" style={{ fontSize: "2rem", fontWeight: 800 }}>
          {isSubscription ? "Subscription Activated!" : "Booking Confirmed!"}
        </h1>
        <p className="text-gray-500" style={{ lineHeight: 1.7 }}>
          {isSubscription
            ? "Your subscription is now active! Enjoy all premium benefits and exclusive features."
            : cleaner
              ? `${cleanerName} will be there on time.`
              : "Your cleaning is booked! We've sent a confirmation to your email. We're matching you with an available cleaner now."}
        </p>
      </div>

      <div className={`${isSubscription ? "bg-violet-50 border-violet-100" : "bg-sky-50 border-sky-100"} border rounded-2xl p-4 mb-6 flex items-center justify-between`}>
        <div>
          <p className="text-gray-400" style={{ fontSize: "0.75rem" }}>
            {isSubscription ? "Subscription ID" : "Booking ID"}
          </p>
          <p className={`${isSubscription ? "text-violet-600" : "text-sky-600"}`} style={{ fontWeight: 700, fontSize: "1.1rem" }}>
            #{isSubscription ? "SUB" : "CSW"}-2026-{Math.floor(Math.random() * 90000) + 10000}
          </p>
        </div>
        <button className={`${isSubscription ? "text-violet-500 hover:text-violet-600" : "text-sky-500 hover:text-sky-600"} flex items-center gap-1.5`} style={{ fontSize: "0.8rem" }}>
          <Share2 className="w-4 h-4" /> Share
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
        <h2 className="text-gray-800 mb-4" style={{ fontWeight: 700, fontSize: "1rem" }}>
          {isSubscription ? "Subscription Details" : "Booking Summary"}
        </h2>

        {isSubscription ? (
          <div className="space-y-4 mb-4">
            <div className="bg-gradient-to-r from-violet-50 to-purple-50 rounded-xl p-4 border border-violet-100">
              <div className="flex items-center gap-3 mb-3">
                {state.description?.includes("Pro") ? <Crown className="w-6 h-6 text-violet-600" /> : <Zap className="w-6 h-6 text-sky-600" />}
                <div>
                  <p className="text-gray-800 font-bold text-lg">{state.description?.split(" - ")[0] || "Premium"} Plan</p>
                  <p className="text-gray-500 text-sm">{state.description?.split(" - ")[1] || "Monthly Subscription"}</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600 text-sm">Amount Paid</span>
                <span className="text-violet-600 font-bold text-xl">₱{state.amount?.toLocaleString() || "499"}</span>
              </div>
            </div>
            <div className="bg-green-50 border border-green-100 rounded-xl p-4">
              <p className="text-green-700 font-semibold mb-2">✨ Your Benefits</p>
              <ul className="space-y-1.5 text-sm text-green-700">
                <li className="flex items-center gap-2">✓ Priority booking access</li>
                <li className="flex items-center gap-2">✓ Exclusive discounts on all services</li>
                <li className="flex items-center gap-2">✓ 24/7 premium support</li>
                <li className="flex items-center gap-2">✓ Free rescheduling anytime</li>
              </ul>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 mb-4">
            {[
              { icon: "🧹", label: "Service", value: bookingService },
              { icon: "💰", label: "Total Paid", value: `₱${bookingAmount.toLocaleString()}` },
            ].map(({ icon, label, value }) => (
              <div key={label} className="bg-gray-50 rounded-xl p-3">
                <span className="text-xl">{icon}</span>
                <p className="text-gray-400 mt-1" style={{ fontSize: "0.7rem" }}>
                  {label}
                </p>
                <p className="text-gray-800" style={{ fontSize: "0.9rem", fontWeight: 700 }}>
                  {value}
                </p>
              </div>
            ))}
          </div>
        )}

        {!isSubscription && (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-sky-50 rounded-xl flex items-center justify-center">
                <Calendar className="w-4 h-4 text-sky-500" />
              </div>
              <div>
                <p className="text-gray-400" style={{ fontSize: "0.75rem" }}>
                  Date
                </p>
                <p className="text-gray-700" style={{ fontSize: "0.875rem", fontWeight: 600 }}>
                  {formatBookingDate(bookingDate) || "Waiting for booking date"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-green-50 rounded-xl flex items-center justify-center">
                <Clock className="w-4 h-4 text-green-500" />
              </div>
              <div>
                <p className="text-gray-400" style={{ fontSize: "0.75rem" }}>
                  Time
                </p>
                <p className="text-gray-700" style={{ fontSize: "0.875rem", fontWeight: 600 }}>
                  {formatBookingTime(bookingDate) || "Waiting for booking time"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-violet-50 rounded-xl flex items-center justify-center">
                <MapPin className="w-4 h-4 text-violet-500" />
              </div>
              <div>
                <p className="text-gray-400" style={{ fontSize: "0.75rem" }}>
                  Address
                </p>
                <p className="text-gray-700" style={{ fontSize: "0.875rem", fontWeight: 600 }}>
                  {bookingAddress}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {!isSubscription && (
        <div className="bg-white rounded-2xl shadow-sm p-5 mb-6">
          <h2 className="text-gray-800 mb-4" style={{ fontWeight: 700, fontSize: "1rem" }}>
            Your Cleaner
          </h2>
          {cleaner ? (
            <div className="flex items-center gap-4">
              {cleanerImage ? (
                <img src={cleanerImage} alt={cleanerName} className="w-14 h-14 rounded-2xl object-cover" />
              ) : (
                <div className="w-14 h-14 rounded-2xl bg-sky-50 flex items-center justify-center">
                  <User className="w-7 h-7 text-sky-500" />
                </div>
              )}
              <div className="flex-1">
                <h3 className="text-gray-800" style={{ fontWeight: 700 }}>
                  {cleanerName}
                </h3>
                <div className="flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                  <span className="text-gray-600" style={{ fontSize: "0.8rem" }}>
                    {cleanerRating ? `${cleanerRating} • ` : ""}
                    {completedJobs !== null ? `${completedJobs} completed jobs` : "Cleaner data from database"}
                  </span>
                </div>
                <span className="inline-block mt-1 bg-green-100 text-green-600 px-2 py-0.5 rounded-full" style={{ fontSize: "0.7rem", fontWeight: 600 }}>
                  {cleanerStatus}
                </span>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 px-4 py-5 text-center">
              <p className="text-gray-500" style={{ fontSize: "0.875rem", fontWeight: 600 }}>
                Waiting for available cleaner...
              </p>
            </div>
          )}
        </div>
      )}

      <div className="bg-gradient-to-r from-yellow-400 to-orange-400 rounded-2xl p-5 mb-6 text-white text-center">
        <span className="text-3xl">🎁</span>
        <p className="mt-1" style={{ fontWeight: 700, fontSize: "1.1rem" }}>
          You earned 80 Loyalty Points!
        </p>
        <p className="text-yellow-100" style={{ fontSize: "0.8rem" }}>Keep booking to earn more rewards. Total: 1,330 pts</p>
      </div>

      <div className="bg-sky-50 border border-sky-100 rounded-2xl p-5 mb-6">
        <p className="text-sky-700 text-center" style={{ fontWeight: 700, fontSize: "0.9rem" }}>
          🔗 Refer a Friend & Earn ₱200!
        </p>
        <p className="text-sky-500 text-center mt-1 mb-3" style={{ fontSize: "0.8rem" }}>
          Share your referral code and get credits when they book.
        </p>
        <div className="flex gap-2">
          <div className="flex-1 bg-white rounded-xl px-4 py-2.5 border border-sky-200 text-center text-sky-600" style={{ fontWeight: 700, fontSize: "0.875rem", letterSpacing: "0.1em" }}>
            MARIA200
          </div>
          <button className="bg-sky-500 hover:bg-sky-600 text-white px-4 py-2.5 rounded-xl transition-colors" style={{ fontWeight: 600, fontSize: "0.875rem" }}>
            Copy
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {!isSubscription && (
          <Link to="/tracking" className="w-full flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-600 text-white py-4 rounded-2xl transition-colors" style={{ fontWeight: 700, fontSize: "1rem" }}>
            📍 Track Service
          </Link>
        )}
        <Link
          to="/dashboard"
          className={`w-full flex items-center justify-center gap-2 ${isSubscription ? "bg-violet-500 hover:bg-violet-600 text-white" : "border-2 border-sky-200 text-sky-600 hover:bg-sky-50"} py-4 rounded-2xl transition-colors`}
          style={{ fontWeight: 700, fontSize: "1rem" }}
        >
          {isSubscription ? "🎉 Explore Your Benefits" : "Go to Dashboard"}
        </Link>
        <button className="w-full flex items-center justify-center gap-2 text-gray-500 hover:text-gray-700 py-3 transition-colors" style={{ fontSize: "0.875rem" }}>
          <Download className="w-4 h-4" /> Download Receipt
        </button>
      </div>
    </div>
  );
}
