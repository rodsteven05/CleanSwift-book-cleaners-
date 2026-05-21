import { useEffect, useMemo, useState } from "react";
import { Link, Navigate } from "react-router";
import { arrayUnion, collection, doc, getDoc, getDocs, getFirestore, onSnapshot, query, updateDoc, where, type Unsubscribe } from "firebase/firestore";
import {
  CalendarCheck,
  Copy,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  Gift,
  MapPin,
  Moon,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Sparkles,
  Star,
  Sun,
  TrendingUp,
  X,
} from "lucide-react";
import { NotificationBell } from "../NotificationBell";
import { useAuth } from "../AuthContext";
import { app } from "../../../firebase";
import { useCustomerNotifications } from "../../services/notificationService";
import { submitCleanerRating } from "../../services/bookingLifecycleService";

const db = getFirestore(app);

type BookingStatus = "pending" | "assigned" | "accepted" | "en_route" | "rejected" | "cancelled" | "completed";

type BookingRecord = {
  id: string;
  customerId?: string | null;
  customerName?: string;
  customerEmail?: string;
  serviceType?: string;
  dateTime?: unknown;
  locationAddress?: string;
  location?: string;
  coordinates?: { lat: number; lng: number };
  status?: BookingStatus;
  totalAmount?: number;
  cleanerId?: string | null;
  assignedCleanerId?: string | null;
  assignedCleanerName?: string | null;
  assignedCleanerEmail?: string | null;
  selectedCleanerId?: string | null;
  selectedCleanerName?: string | null;
  selectedCleanerEmail?: string | null;
  createdAt?: unknown;
  acceptedAt?: unknown;
};

type CleanerRecord = {
  id: string;
  name?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  status?: string;
  isAvailable?: boolean;
  rating?: number;
  completedJobs?: number;
  totalCompletedJobs?: number;
  profileImage?: string;
  avatarUrl?: string;
  photoURL?: string;
  imageUrl?: string;
  createdAt?: unknown;
};

const statusStyles: Record<BookingStatus, string> = {
  pending: "bg-amber-100 text-amber-700",
  assigned: "bg-sky-100 text-sky-700",
  accepted: "bg-green-100 text-green-700",
  en_route: "bg-blue-100 text-blue-700",
  rejected: "bg-rose-100 text-rose-700",
  cancelled: "bg-gray-100 text-gray-500",
  completed: "bg-violet-100 text-violet-700",
};

const statusLabels: Record<BookingStatus, string> = {
  pending: "Pending",
  assigned: "Assigned",
  accepted: "In Progress",
  en_route: "Cleaner En Route",
  rejected: "Rejected",
  cancelled: "Cancelled",
  completed: "Completed",
};

const recentActivity = [
  { icon: "✅", text: "Cleaner confirmed and ready to go", time: "2 days ago", color: "bg-green-100" },
  { icon: "💳", text: "Secure payment processed", time: "2 days ago", color: "bg-sky-100" },
  { icon: "⭐", text: "You earned loyalty points", time: "3 days ago", color: "bg-yellow-100" },
  { icon: "📍", text: "Location updated for your next visit", time: "5 days ago", color: "bg-violet-100" },
];

function valueToDate(value: unknown): Date | null {
  if (!value) {
    return null;
  }

  if (value instanceof Date) {
    return value;
  }

  if (typeof value === "string") {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  if (typeof value === "object" && value !== null && "toDate" in value && typeof (value as { toDate?: () => Date }).toDate === "function") {
    return (value as { toDate: () => Date }).toDate();
  }

  return null;
}

function formatDateTime(value: unknown) {
  const date = valueToDate(value);
  if (!date) {
    return "Date not set";
  }

  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function getMapsLink(coords?: { lat: number; lng: number }) {
  if (!coords || typeof coords.lat !== "number" || typeof coords.lng !== "number") {
    return "";
  }

  return `https://www.google.com/maps?q=${coords.lat},${coords.lng}`;
}

function bookingSortValue(booking: BookingRecord) {
  const created = valueToDate(booking.createdAt);
  if (created) {
    return created.getTime();
  }

  const dateTime = valueToDate(booking.dateTime);
  return dateTime?.getTime() ?? 0;
}

export function DashboardPage() {
  const { user } = useAuth();
  const { unreadCount } = useCustomerNotifications(user?.uid ?? null);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("cleanswift_dark") === "true");
  const [showWelcomeCoupon, setShowWelcomeCoupon] = useState(false);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [availableCleaners, setAvailableCleaners] = useState<CleanerRecord[]>([]);
  const [cleaners, setCleaners] = useState<CleanerRecord[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [bookingError, setBookingError] = useState("");
  const [ratingBookingId, setRatingBookingId] = useState<string | null>(null);
  const [hoverRating, setHoverRating] = useState(0);
  const [selectedRating, setSelectedRating] = useState(0);
  const [showRedeemModal, setShowRedeemModal] = useState(false);
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [redeemSuccess, setRedeemSuccess] = useState<string | null>(null);
  const [redeemedPointsTotal, setRedeemedPointsTotal] = useState(0);
  const maxPoints = 2000;

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("cleanswift_dark", String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    const hasSeenWelcome = localStorage.getItem("cleanswift_welcome_seen");
    if (!hasSeenWelcome) {
      setShowWelcomeCoupon(true);
    }
  }, []);

  useEffect(() => {
    let unsubscribe: Unsubscribe | undefined;

    try {
      const bookingsQuery = query(collection(db, "bookings"), where("customerId", "==", user?.uid ?? ""));
      unsubscribe = onSnapshot(
        bookingsQuery,
        (snapshot) => {
          const nextBookings = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...(docSnap.data() as Omit<BookingRecord, "id">),
          }));

          nextBookings.sort((a, b) => bookingSortValue(b) - bookingSortValue(a));
          setBookings(nextBookings);
          setBookingError("");
          setLoadingBookings(false);
        },
        (error) => {
          console.error("Failed to load bookings:", error);
          setBookingError("We could not load your bookings right now.");
          setLoadingBookings(false);
        },
      );
    } catch (error) {
      console.error("Failed to initialize booking listener:", error);
      setBookingError("We could not load your bookings right now.");
      setLoadingBookings(false);
    }

    return () => {
      unsubscribe?.();
    };
  }, []);

  useEffect(() => {
    let isActive = true;

    const loadAvailableCleaners = async () => {
      try {
        const snapshot = await getDocs(collection(db, "cleaners"));
        const nextCleaners = snapshot.docs
          .map((docSnap) => ({
            id: docSnap.id,
            ...(docSnap.data() as Omit<CleanerRecord, "id">),
          }))
          .filter((cleaner) => cleaner.status === "approved" && cleaner.isAvailable === true);

        if (isActive) {
          setAvailableCleaners(nextCleaners);
        }
      } catch (error) {
        console.error("Failed to load cleaner availability:", error);
      }
    };

    void loadAvailableCleaners();
    const intervalId = window.setInterval(() => {
      void loadAvailableCleaners();
    }, 15000);

    return () => {
      isActive = false;
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    let isActive = true;

    const loadCleaners = async () => {
      try {
        const snapshot = await getDocs(collection(db, "cleaners"));
        const nextCleaners = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...(docSnap.data() as Omit<CleanerRecord, "id">),
        }));

        if (isActive) {
          setCleaners(nextCleaners);
        }
      } catch (error) {
        console.error("Failed to load cleaner records:", error);
      }
    };

    void loadCleaners();
    const intervalId = window.setInterval(() => {
      void loadCleaners();
    }, 15000);

    return () => {
      isActive = false;
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    if (!user?.uid) return;
    const userRef = doc(db, "users", user.uid);
    getDoc(userRef)
      .then((snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setRedeemedPointsTotal(typeof data.redeemedPointsTotal === "number" ? data.redeemedPointsTotal : 0);
        }
      })
      .catch(() => undefined);
  }, [user?.uid]);

  const closeWelcomeCoupon = () => {
    setShowWelcomeCoupon(false);
    localStorage.setItem("cleanswift_welcome_seen", "true");
  };

  const handleRateClick = (bookingId: string) => {
    setRatingBookingId(bookingId);
    setSelectedRating(0);
    setHoverRating(0);
  };

  const handleRatingSubmit = async (ratingOverride?: number) => {
    const ratingValue = ratingOverride ?? selectedRating;
    if (!ratingBookingId || ratingValue === 0) {
      return;
    }

    const booking = bookings.find((entry) => entry.id === ratingBookingId);
    const cleanerId = booking?.cleanerId || booking?.assignedCleanerId || booking?.selectedCleanerId || null;

    if (!cleanerId) {
      setBookingError("No cleaner is assigned to this booking yet.");
      return;
    }

    try {
      await submitCleanerRating({
        bookingId: ratingBookingId,
        cleanerId,
        rating: ratingValue,
        comment: "",
        customerId: booking?.customerId || user?.uid || null,
        customerName: user?.name || booking?.customerName || "Customer",
      });

      setRatingBookingId(null);
      setSelectedRating(0);
      setHoverRating(0);
    } catch (submitError) {
      console.error("Failed to submit rating:", submitError);
      setBookingError("Could not submit your rating right now.");
    }
  };

  const handleStarSelection = async (star: number) => {
    setSelectedRating(star);
    await handleRatingSubmit(star);
  };

  const handleRatingCancel = () => {
    setRatingBookingId(null);
    setSelectedRating(0);
    setHoverRating(0);
  };

  const visibleBookings = useMemo(() => bookings, [bookings]);

  const activeBookings = visibleBookings.filter((booking) => {
    const status = booking.status ?? "pending";
    return status === "pending" || status === "assigned" || status === "accepted" || status === "en_route";
  });

  const completedBookings = visibleBookings.filter((booking) => (booking.status ?? "pending") === "completed");
  const earnedPoints = completedBookings.length * 250;
  const loyaltyPoints = Math.max(0, earnedPoints - redeemedPointsTotal);
  const totalBookings = visibleBookings.length;
  const pendingBookings = visibleBookings.filter((booking) => (booking.status ?? "pending") === "pending").length;
  const acceptedBookings = visibleBookings.filter((booking) => (booking.status ?? "pending") === "accepted" || (booking.status ?? "pending") === "assigned").length;
  const completedCount = completedBookings.length;
  const latestBooking = visibleBookings[0];
  const activeCleanerId =
    latestBooking?.cleanerId || latestBooking?.assignedCleanerId || latestBooking?.selectedCleanerId || null;
  const activeCleaner = activeCleanerId ? cleaners.find((cleaner) => cleaner.id === activeCleanerId) ?? null : null;
  const activeCleanerName =
    latestBooking?.assignedCleanerName ||
    latestBooking?.selectedCleanerName ||
    activeCleaner?.fullName ||
    activeCleaner?.name ||
    "Waiting for available cleaner...";
  const activeCleanerStatus =
    latestBooking?.status === "accepted" && activeCleanerName !== "Waiting for available cleaner..."
      ? `Confirmed – Assigned Cleaner: ${activeCleanerName}`
      : activeCleaner
        ? activeCleaner.isAvailable === false
          ? "On the way"
          : activeCleaner.status || "Available"
        : "Waiting for available cleaner...";
  const activeCleanerRating = typeof activeCleaner?.rating === "number" ? activeCleaner.rating.toFixed(1) : null;
  const activeCleanerCompletedJobs =
    typeof activeCleaner?.completedJobs === "number"
      ? activeCleaner.completedJobs
      : typeof activeCleaner?.totalCompletedJobs === "number"
        ? activeCleaner.totalCompletedJobs
        : null;
  const activeCleanerImage =
    activeCleaner?.profileImage || activeCleaner?.avatarUrl || activeCleaner?.photoURL || activeCleaner?.imageUrl || "";

  const handleRedeemPoints = async () => {
    if (!user?.uid || loyaltyPoints < maxPoints) return;
    setIsRedeeming(true);
    try {
      const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
      const code = Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
      const couponCode = `CS${code}`;
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, {
        redeemedPointsTotal: redeemedPointsTotal + maxPoints,
        coupons: arrayUnion({ code: couponCode, discount: 500, used: false, createdAt: new Date().toISOString() }),
      });
      setRedeemedPointsTotal((prev) => prev + maxPoints);
      setRedeemSuccess(couponCode);
    } catch {
      // silent
    } finally {
      setIsRedeeming(false);
    }
  };

  if (user?.role === 'cleaner') {
    return <Navigate to="/cleaner-dashboard" replace />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {showWelcomeCoupon && (
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-6 mb-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -ml-12 -mb-12" />
          <button onClick={closeWelcomeCoupon} className="absolute top-4 right-4 text-white/80 hover:text-white">
            <X className="w-5 h-5" />
          </button>
          <div className="relative flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-8 h-8 text-yellow-300" />
            </div>
            <div className="flex-1">
              <h3 className="text-white mb-1" style={{ fontSize: "1.25rem", fontWeight: 700 }}>Welcome back{user?.name ? `, ${user.name}` : ""}! 🎉</h3>
              <p className="text-green-100 mb-3" style={{ fontSize: "0.9rem" }}>Your upcoming cleaning appointments are organized in one place.</p>
              <div className="flex gap-3">
                <Link to="/book" className="bg-white text-green-600 px-5 py-2 rounded-xl hover:bg-green-50 transition-colors" style={{ fontSize: "0.875rem", fontWeight: 600 }}>
                  Book Now
                </Link>
                <button className="border-2 border-white/30 text-white px-5 py-2 rounded-xl hover:bg-white/10 transition-colors" style={{ fontSize: "0.875rem", fontWeight: 600 }}>
                  Code: WELCOME20
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-gray-500 dark:text-gray-400" style={{ fontSize: "0.875rem" }}>Good morning,</p>
          <h1 className="text-gray-800 dark:text-gray-100" style={{ fontSize: "1.75rem", fontWeight: 700 }}>{user?.name || "Guest"} 👋</h1>
          <p className="text-gray-400 mt-1" style={{ fontSize: "0.875rem" }}>
            {latestBooking ? `Next booking: ${latestBooking.serviceType || "Cleaning"} • ${formatDateTime(latestBooking.dateTime)}` : "No bookings yet — ready to schedule your first cleaning?"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setDarkMode((d) => !d)}
            className="p-2 rounded-xl bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            aria-label="Toggle dark mode"
          >
            {darkMode ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-gray-500 dark:text-gray-400" />}
          </button>
          <div className="relative">
            <NotificationBell userId={user?.uid ?? null} />
            {unreadCount > 0 && (
              <span className="absolute -top-2 -right-2 rounded-full bg-red-500 px-2 py-0.5 text-[11px] font-bold text-white shadow">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </div>
          <Link to="/book" className="flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white px-5 py-3 rounded-xl transition-colors shadow-sm">
            <Plus className="w-4 h-4" />
            <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>Book Now</span>
          </Link>
        </div>
      </div>

      {bookingError && (
        <div className="mb-6 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-red-600" style={{ fontSize: "0.875rem", fontWeight: 500 }}>
          {bookingError}
        </div>
      )}

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Bookings", value: totalBookings.toString(), icon: CalendarCheck, color: "text-sky-500 bg-sky-50", change: `${pendingBookings} pending` },
          { label: "Active Bookings", value: activeBookings.length.toString(), icon: Clock, color: "text-green-500 bg-green-50", change: `${acceptedBookings} assigned` },
          { label: "Completed", value: completedCount.toString(), icon: Star, color: "text-yellow-500 bg-yellow-50", change: "Services finished" },
          { label: "Loyalty Points", value: loyaltyPoints.toLocaleString(), icon: TrendingUp, color: "text-violet-500 bg-violet-50", change: `${maxPoints - loyaltyPoints} to next reward` },
        ].map(({ label, value, icon: Icon, color, change }) => (
          <div key={label} className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
            <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center mb-3`}>
              <Icon className="w-5 h-5" />
            </div>
            <p className="text-gray-800 dark:text-gray-100" style={{ fontSize: "1.5rem", fontWeight: 700 }}>{value}</p>
            <p className="text-gray-500 dark:text-gray-400 mt-0.5" style={{ fontSize: "0.75rem" }}>{label}</p>
            <p className="text-green-500 mt-1" style={{ fontSize: "0.7rem", fontWeight: 500 }}>{change}</p>
          </div>
        ))}
      </div>

      <div className="mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-gray-800 dark:text-gray-100" style={{ fontWeight: 700, fontSize: "1.1rem" }}>Your Available Cleaner(s)</h2>
              <p className="text-gray-500 dark:text-gray-400 mt-1" style={{ fontSize: "0.875rem" }}>
                Real-time approved cleaners who are currently available for bookings.
              </p>
            </div>
            <div className="flex items-center gap-2 text-emerald-600" style={{ fontSize: "0.8rem", fontWeight: 600 }}>
              <RefreshCw className="w-4 h-4" />
              Live
            </div>
          </div>

          {availableCleaners.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-200 dark:border-gray-700 bg-gray-50 px-4 py-6 text-center text-gray-500 dark:text-gray-400" style={{ fontSize: "0.875rem" }}>
              No available cleaners right now. New cleaner availability will appear automatically.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {availableCleaners.map((cleaner) => (
                <div key={cleaner.id} className="rounded-2xl border border-gray-100 dark:border-gray-700 bg-slate-50 dark:bg-gray-700 p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-gray-800 dark:text-gray-100" style={{ fontWeight: 700, fontSize: "1rem" }}>
                        {cleaner.fullName || cleaner.name || "Unnamed cleaner"}
                      </h3>
                      <p className="text-gray-500 dark:text-gray-400 mt-1" style={{ fontSize: "0.8rem" }}>{cleaner.email || "No email provided"}</p>
                    </div>
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                      Available
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-sm text-gray-600 dark:text-gray-300">
                    <span>Rating</span>
                    <span className="font-semibold text-gray-800 dark:text-gray-100">{typeof cleaner.rating === "number" ? cleaner.rating.toFixed(1) : "—"}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-gray-800 dark:text-gray-100" style={{ fontWeight: 700, fontSize: "1.1rem" }}>Upcoming Bookings</h2>
            <Link to="/book" className="text-sky-500 hover:text-sky-600 flex items-center gap-1" style={{ fontSize: "0.875rem", fontWeight: 500 }}>
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {loadingBookings ? (
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm text-gray-500 dark:text-gray-400">Loading your bookings...</div>
          ) : activeBookings.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm text-center">
              <div className="w-14 h-14 mx-auto bg-sky-50 rounded-2xl flex items-center justify-center mb-3">
                <CalendarCheck className="w-7 h-7 text-sky-500" />
              </div>
              <h3 className="text-gray-800 dark:text-gray-100 mb-1" style={{ fontWeight: 700, fontSize: "1rem" }}>No upcoming bookings yet</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-4" style={{ fontSize: "0.875rem" }}>Create a new cleaning booking and it will appear here in real time.</p>
              <Link to="/book" className="inline-flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white px-5 py-3 rounded-xl transition-colors" style={{ fontWeight: 600 }}>
                <Plus className="w-4 h-4" />
                Book a Cleaning
              </Link>
            </div>
          ) : (
            activeBookings.map((booking) => {
              const status = (booking.status ?? "pending") as BookingStatus;
              const mapsLink = getMapsLink(booking.coordinates);
              const cleanerName = booking.assignedCleanerName || booking.selectedCleanerName || "Awaiting assignment";

              return (
                <div key={booking.id} className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-gray-800 dark:text-gray-100" style={{ fontWeight: 600, fontSize: "1rem" }}>{booking.serviceType || "Cleaning Service"}</h3>
                      <div className="flex items-center gap-1.5 text-gray-400 mt-1">
                        <MapPin className="w-3.5 h-3.5" />
                        <span style={{ fontSize: "0.8rem" }}>{booking.locationAddress || booking.location || "Location pending"}</span>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusStyles[status]}`}>
                      {statusLabels[status]}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="bg-sky-50 rounded-xl p-3">
                      <p className="text-gray-400" style={{ fontSize: "0.7rem" }}>DATE</p>
                      <p className="text-gray-700 dark:text-gray-200 mt-0.5" style={{ fontSize: "0.8rem", fontWeight: 600 }}>{formatDateTime(booking.dateTime)}</p>
                    </div>
                    <div className="bg-green-50 rounded-xl p-3">
                      <p className="text-gray-400" style={{ fontSize: "0.7rem" }}>CUSTOMER</p>
                      <p className="text-gray-700 dark:text-gray-200 mt-0.5" style={{ fontSize: "0.8rem", fontWeight: 600 }}>{booking.customerName || user?.name || "Guest"}</p>
                    </div>
                    <div className="bg-violet-50 rounded-xl p-3">
                      <p className="text-gray-400" style={{ fontSize: "0.7rem" }}>CLEANER</p>
                      {latestBooking?.status === "accepted" ? (
                        <div className="mt-1">
                          <div className="flex items-center gap-3">
                            {activeCleanerImage ? (
                              <img
                                src={activeCleanerImage}
                                alt={activeCleanerName}
                                className="w-10 h-10 rounded-full object-cover border border-violet-200 bg-white"
                              />
                            ) : null}
                            <div className="min-w-0">
                              <p className="text-gray-700 dark:text-gray-200 truncate" style={{ fontSize: "0.8rem", fontWeight: 600 }}>
                                Confirmed – Assigned Cleaner: {activeCleanerName}
                              </p>
                              <p className="text-gray-400 mt-0.5" style={{ fontSize: "0.7rem" }}>
                                Accepted at {formatDateTime(latestBooking.acceptedAt)}
                              </p>
                            </div>
                          </div>
                          <div className="mt-2 grid grid-cols-2 gap-2 text-gray-500 dark:text-gray-400" style={{ fontSize: "0.7rem" }}>
                            <p>Rating: {activeCleanerRating ?? "—"}</p>
                            <p>Jobs: {activeCleanerCompletedJobs ?? "—"}</p>
                          </div>
                        </div>
                      ) : (
                        <p className="text-gray-500 dark:text-gray-400 mt-1" style={{ fontSize: "0.8rem", fontWeight: 600 }}>
                          Waiting for available cleaner...
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sky-600" style={{ fontWeight: 700, fontSize: "1.1rem" }}>₱{booking.totalAmount?.toLocaleString?.() ?? "0"}</span>
                    <div className="flex gap-2">
                      {mapsLink ? (
                        <a
                          href={mapsLink}
                          target="_blank"
                          rel="noreferrer"
                          className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm transition-colors inline-flex items-center gap-2"
                          style={{ fontWeight: 500 }}
                        >
                          <ExternalLink className="w-4 h-4" />
                          Open in Maps
                        </a>
                      ) : null}
                      <Link
                        to={status === "accepted" || status === "assigned" ? "/tracking" : "/book"}
                        className="bg-sky-500 hover:bg-sky-600 text-white px-4 py-2 rounded-xl text-sm transition-colors"
                        style={{ fontWeight: 500 }}
                      >
                        {status === "accepted" || status === "assigned" ? "Track" : "Review"}
                      </Link>
                      <button className="border border-gray-200 dark:border-gray-700 hover:bg-gray-50 px-3 py-2 rounded-xl transition-colors">
                        <MoreHorizontal className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}

          <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
            <h2 className="text-gray-800 dark:text-gray-100 mb-4" style={{ fontWeight: 700, fontSize: "1.1rem" }}>Completed Services</h2>
            {completedBookings.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400" style={{ fontSize: "0.875rem" }}>No completed services yet.</p>
            ) : (
              <div className="space-y-4">
                {completedBookings.map((booking) => {
                  const status = (booking.status ?? "completed") as BookingStatus;
                  return (
                    <div key={booking.id} className="border border-gray-200 dark:border-gray-700 rounded-xl p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="text-gray-800 dark:text-gray-100 font-semibold">{booking.serviceType || "Cleaning Service"}</h3>
                          <p className="text-gray-500 dark:text-gray-400 text-sm">{formatDateTime(booking.dateTime)} • {booking.assignedCleanerName || booking.selectedCleanerName || "Cleaner assigned"}</p>
                          <p className="text-gray-400 text-xs mt-1">{booking.locationAddress || booking.location || "Location not available"}</p>
                        </div>
                        <span className="text-green-600 font-bold">₱{booking.totalAmount?.toLocaleString?.() ?? "0"}</span>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusStyles[status]}`}>{statusLabels[status]}</span>
                        <button
                          onClick={() => handleRateClick(booking.id)}
                          className="bg-gradient-to-r from-yellow-400 to-orange-400 hover:from-yellow-500 hover:to-orange-500 text-white py-2.5 px-4 rounded-lg font-semibold text-sm transition-all flex items-center justify-center gap-2"
                        >
                          <Star className="w-4 h-4" />
                          Rate Your Cleaner
                        </button>
                      </div>

                      {ratingBookingId === booking.id && (
                        <div className="mt-4 bg-sky-50 border border-sky-100 rounded-lg p-4">
                          <p className="text-gray-700 dark:text-gray-200 font-semibold mb-3 text-sm">How was your experience?</p>
                          <div className="flex items-center gap-2 mb-4">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  onClick={() => void handleStarSelection(star)}
                                  onMouseEnter={() => setHoverRating(star)}
                                  onMouseLeave={() => setHoverRating(0)}
                                  className="transition-transform hover:scale-110"
                                >
                                <Star
                                  className={`w-8 h-8 ${star <= (hoverRating || selectedRating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
                                />
                              </button>
                            ))}
                            {selectedRating > 0 && (
                              <span className="ml-2 text-gray-600 dark:text-gray-300 font-semibold">
                                {selectedRating} star{selectedRating > 1 ? "s" : ""}
                              </span>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => void handleRatingSubmit()}
                              disabled={selectedRating === 0}
                              className={`flex-1 py-2 rounded-lg font-semibold text-sm transition-colors ${
                                selectedRating > 0 ? "bg-sky-500 hover:bg-sky-600 text-white" : "bg-gray-200 text-gray-400 cursor-not-allowed"
                              }`}
                            >
                              Submit Rating
                            </button>
                            <button
                              onClick={handleRatingCancel}
                              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 font-semibold text-sm transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-gradient-to-br from-sky-500 to-sky-600 rounded-2xl p-5 text-white">
            <div className="flex items-center gap-2 mb-3">
              <Gift className="w-5 h-5 text-yellow-300" />
              <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>Loyalty Rewards</span>
            </div>
            <p style={{ fontSize: "2rem", fontWeight: 800, lineHeight: 1 }}>{loyaltyPoints.toLocaleString()}</p>
            <p className="text-sky-200 mb-4" style={{ fontSize: "0.8rem" }}>points earned</p>
            <div className="bg-white/20 rounded-full h-2 mb-1">
              <div className="bg-yellow-300 h-2 rounded-full" style={{ width: `${(loyaltyPoints / maxPoints) * 100}%` }} />
            </div>
            <div className="flex justify-between">
              <span className="text-sky-200" style={{ fontSize: "0.7rem" }}>{loyaltyPoints} pts</span>
              <span className="text-sky-200" style={{ fontSize: "0.7rem" }}>{maxPoints} pts = ₱500 off</span>
            </div>
            <button
              onClick={() => { setRedeemSuccess(null); setShowRedeemModal(true); }}
              className="w-full mt-4 bg-white/20 hover:bg-white/30 text-white py-2.5 rounded-xl transition-colors"
              style={{ fontSize: "0.8rem", fontWeight: 600 }}
            >
              Redeem Points
            </button>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-800 dark:text-gray-100" style={{ fontWeight: 700, fontSize: "1rem" }}>Quick Actions</h3>
              <button className="text-sky-500" style={{ fontSize: "0.8rem" }}>
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Book Again", icon: "🔄", path: "/book", color: "bg-sky-50 text-sky-600" },
                { label: "Track Service", icon: "📍", path: "/tracking", color: "bg-green-50 text-green-600" },
                { label: "View Profile", icon: "👤", path: "/profile", color: "bg-violet-50 text-violet-600" },
                { label: "Subscribe", icon: "⭐", path: "/subscription", color: "bg-yellow-50 text-yellow-600" },
              ].map(({ label, icon, path, color }) => (
                <Link key={label} to={path} className={`${color} rounded-xl p-3 flex flex-col items-center gap-1 hover:opacity-80 transition-opacity`}>
                  <span className="text-xl">{icon}</span>
                  <span style={{ fontSize: "0.75rem", fontWeight: 600 }}>{label}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
            <h3 className="text-gray-800 dark:text-gray-100 mb-4" style={{ fontWeight: 700, fontSize: "1rem" }}>Recent Activity</h3>
            <div className="space-y-3">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className={`w-9 h-9 ${activity.color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                    <span>{activity.icon}</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-700 dark:text-gray-200" style={{ fontSize: "0.875rem" }}>{activity.text}</p>
                    <p className="text-gray-400" style={{ fontSize: "0.75rem" }}>{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
            <h3 className="text-gray-800 dark:text-gray-100 mb-3" style={{ fontWeight: 700, fontSize: "1rem" }}>Cleaning Checklist</h3>
            {["Sweeping & mopping", "Dusting surfaces", "Bathroom sanitizing", "Kitchen cleaning", "Trash removal"].map((item, index) => (
              <div key={item} className="flex items-center gap-2 mb-2">
                <CheckCircle2 className={`w-4 h-4 ${index < 3 ? "text-green-500" : "text-gray-300"}`} />
                <span className={`${index < 3 ? "text-gray-700 dark:text-gray-200 line-through" : "text-gray-600 dark:text-gray-300"}`} style={{ fontSize: "0.8rem" }}>
                  {item}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {showRedeemModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-sm p-6 relative">
            <button
              onClick={() => setShowRedeemModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
            {redeemSuccess ? (
              <>
                <div className="text-center mb-4">
                  <div className="w-14 h-14 mx-auto bg-green-100 rounded-2xl flex items-center justify-center mb-3">
                    <Gift className="w-7 h-7 text-green-600" />
                  </div>
                  <h3 className="text-gray-800 dark:text-gray-100 font-bold text-lg">Points Redeemed!</h3>
                  <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Your ₱500 discount coupon is ready.</p>
                </div>
                <div className="bg-sky-50 border border-sky-200 rounded-xl p-4 flex items-center justify-between gap-3 mb-4">
                  <span className="text-sky-700 font-bold tracking-widest text-lg">{redeemSuccess}</span>
                  <button
                    onClick={() => { void navigator.clipboard.writeText(redeemSuccess ?? ""); }}
                    className="text-sky-500 hover:text-sky-700 flex-shrink-0"
                    title="Copy code"
                  >
                    <Copy className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-gray-400 text-xs text-center mb-4">Use this code at checkout to get ₱500 off your next booking.</p>
                <button
                  onClick={() => setShowRedeemModal(false)}
                  className="w-full bg-sky-500 hover:bg-sky-600 text-white py-3 rounded-xl font-semibold transition-colors"
                >
                  Done
                </button>
              </>
            ) : (
              <>
                <div className="text-center mb-4">
                  <div className="w-14 h-14 mx-auto bg-sky-100 rounded-2xl flex items-center justify-center mb-3">
                    <Gift className="w-7 h-7 text-sky-600" />
                  </div>
                  <h3 className="text-gray-800 dark:text-gray-100 font-bold text-lg">Loyalty Rewards</h3>
                  <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
                    You have <span className="text-sky-600 font-bold">{loyaltyPoints.toLocaleString()} pts</span>
                  </p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4 mb-4">
                  <div className="flex justify-between text-sm text-gray-600 dark:text-gray-300 mb-2">
                    <span>Progress to reward</span>
                    <span className="font-semibold">{Math.min(loyaltyPoints, maxPoints).toLocaleString()} / {maxPoints.toLocaleString()}</span>
                  </div>
                  <div className="bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-gradient-to-r from-sky-400 to-yellow-400 h-3 rounded-full transition-all"
                      style={{ width: `${Math.min((loyaltyPoints / maxPoints) * 100, 100)}%` }}
                    />
                  </div>
                  <p className="text-gray-400 text-xs mt-2 text-center">
                    {loyaltyPoints >= maxPoints
                      ? "You have enough points to redeem ₱500 off!"
                      : `${(maxPoints - loyaltyPoints).toLocaleString()} more points needed for ₱500 off`}
                  </p>
                </div>
                <div className="border border-gray-100 dark:border-gray-700 rounded-xl p-4 mb-4 flex items-center gap-3">
                  <div className="w-10 h-10 bg-yellow-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Gift className="w-5 h-5 text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-gray-700 dark:text-gray-200 font-semibold text-sm">₱500 off your next booking</p>
                    <p className="text-gray-400 text-xs">Requires {maxPoints.toLocaleString()} points</p>
                  </div>
                  <span className="ml-auto text-xs font-bold text-gray-500 dark:text-gray-400">{maxPoints.toLocaleString()} pts</span>
                </div>
                <button
                  onClick={() => void handleRedeemPoints()}
                  disabled={loyaltyPoints < maxPoints || isRedeeming}
                  className={`w-full py-3 rounded-xl font-semibold transition-colors ${
                    loyaltyPoints >= maxPoints && !isRedeeming
                      ? "bg-sky-500 hover:bg-sky-600 text-white"
                      : "bg-gray-200 text-gray-400 cursor-not-allowed"
                  }`}
                >
                  {isRedeeming
                    ? "Redeeming..."
                    : loyaltyPoints >= maxPoints
                    ? "Redeem 2,000 pts for ₱500 off"
                    : `Need ${(maxPoints - loyaltyPoints).toLocaleString()} more pts`}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
