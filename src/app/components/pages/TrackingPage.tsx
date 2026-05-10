import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { collection, getFirestore, onSnapshot, query, type Unsubscribe, where } from "firebase/firestore";
import { CheckCircle2, Navigation, Phone, Star, Wifi } from "lucide-react";
import { useAuth } from "../AuthContext";
import { app } from "../../../firebase";
import { TrackingLiveMap } from "../tracking/TrackingLiveMap";
import { BookingChatPanel } from "../chat/BookingChatPanel";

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
  selectedCleanerId?: string | null;
  selectedCleanerName?: string | null;
  acceptedAt?: unknown;
};

type CleanerRecord = {
  id: string;
  name?: string;
  fullName?: string;
  profileImage?: string;
  avatarUrl?: string;
  photoURL?: string;
  imageUrl?: string;
  rating?: number;
  completedJobs?: number;
  totalCompletedJobs?: number;
  status?: string;
  isAvailable?: boolean;
};

type CleanerLocationRecord = {
  lat?: number;
  lng?: number;
  updatedAt?: unknown;
};

const statusSteps = [
  { label: "Booking Confirmed", time: "Now", done: true, icon: "✅" },
  { label: "Cleaner Assigned", time: "Live", done: true, icon: "👤" },
  { label: "On the Way", time: "Live", done: true, icon: "🚗" },
  { label: "Arrived", time: "Pending", done: false, icon: "📍" },
  { label: "Cleaning in Progress", time: "Pending", done: false, icon: "🧹" },
  { label: "Completed", time: "Pending", done: false, icon: "🎉" },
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

export function TrackingPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [cleaners, setCleaners] = useState<CleanerRecord[]>([]);
  const [cleanerLocation, setCleanerLocation] = useState<CleanerLocationRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribe: Unsubscribe | undefined;

    try {
      if (!user?.uid) {
        setBookings([]);
        setLoading(false);
        return;
      }

      const bookingQuery = query(collection(db, "bookings"), where("customerId", "==", user.uid));

      unsubscribe = onSnapshot(bookingQuery, (snapshot) => {
        const nextBookings = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...(docSnap.data() as Omit<BookingRecord, "id">),
        }));

        nextBookings.sort((a, b) => {
          const left = valueToDate(b.acceptedAt)?.getTime() ?? 0;
          const right = valueToDate(a.acceptedAt)?.getTime() ?? 0;
          return left - right;
        });

        setBookings(nextBookings);
        setLoading(false);
      });
    } catch (error) {
      console.error("Failed to load tracking bookings:", error);
      setLoading(false);
    }

    return () => {
      unsubscribe?.();
    };
  }, [user?.uid]);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "cleaners"), (snapshot) => {
      const nextCleaners = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...(docSnap.data() as Omit<CleanerRecord, "id">),
      }));

      setCleaners(nextCleaners);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const activeBooking = useMemo(() => {
    return bookings.find((booking) => {
      const status = booking.status ?? "pending";
      return status === "pending" || status === "assigned" || status === "accepted" || status === "en_route";
    }) ?? null;
  }, [bookings]);

  const cleanerId = activeBooking?.cleanerId || activeBooking?.assignedCleanerId || activeBooking?.selectedCleanerId || null;
  const cleaner = cleanerId ? cleaners.find((entry) => entry.id === cleanerId) ?? null : null;
  const cleanerName =
    activeBooking?.assignedCleanerName ||
    activeBooking?.selectedCleanerName ||
    cleaner?.fullName ||
    cleaner?.name ||
    "Cleaner";
  const cleanerImage = cleaner?.profileImage || cleaner?.avatarUrl || cleaner?.photoURL || cleaner?.imageUrl || "";
  const bookingStatusLabel =
    activeBooking?.status === "accepted"
      ? "Confirmed – Your cleaner is on the way"
      : activeBooking?.status === "en_route"
        ? "Cleaner is en route"
        : activeBooking?.status === "assigned"
          ? "Cleaner assigned"
          : activeBooking?.status === "completed"
            ? "Completed"
            : "Live tracking active";

  const customerLocation = activeBooking?.coordinates ?? null;
  const liveCleanerLocation =
    cleanerLocation && typeof cleanerLocation.lat === "number" && typeof cleanerLocation.lng === "number"
      ? { lat: cleanerLocation.lat, lng: cleanerLocation.lng }
      : null;
  const cleanerStatus = cleaner?.status || (activeBooking?.status === "accepted" ? "On the way" : "Tracking active");

  useEffect(() => {
    if (!cleanerId) {
      setCleanerLocation(null);
      return undefined;
    }

    const unsubscribe = onSnapshot(collection(db, "locations"), (snapshot) => {
      const locationDoc = snapshot.docs.find((docSnap) => docSnap.id === cleanerId);
      if (!locationDoc) {
        setCleanerLocation(null);
        return;
      }

      setCleanerLocation(locationDoc.data() as CleanerLocationRecord);
    });

    return () => {
      unsubscribe();
    };
  }, [cleanerId]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-gray-800" style={{ fontSize: "1.75rem", fontWeight: 700 }}>
          Live Tracking
        </h1>
        <div className="flex items-center gap-2 mt-1">
          <Wifi className="w-4 h-4 text-green-500" />
          <span className="text-green-500" style={{ fontSize: "0.875rem", fontWeight: 500 }}>
            Live updates active
          </span>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl p-6 shadow-sm text-gray-500">Loading tracking details...</div>
      ) : activeBooking ? (
        <>
          <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-2xl p-5 text-white mb-6 flex items-center justify-between">
            <div>
              <p className="text-green-100" style={{ fontSize: "0.875rem" }}>
                Estimated Arrival
              </p>
              <p className="text-white" style={{ fontSize: "2.5rem", fontWeight: 800, lineHeight: 1.1 }}>
                15 min
              </p>
              <p className="text-green-100" style={{ fontSize: "0.8rem" }}>
                {cleanerName} is on the way
              </p>
            </div>
            <div className="text-6xl opacity-30">🚗</div>
          </div>

          <TrackingLiveMap
            cleanerLocation={liveCleanerLocation}
            customerLocation={customerLocation}
            cleanerName={cleanerName}
            bookingStatusLabel={bookingStatusLabel}
            liveEnabled={activeBooking.status === "accepted" || activeBooking.status === "assigned" || activeBooking.status === "en_route"}
            cleanerStatus={cleanerStatus}
          />

          <div className="mt-6 bg-white rounded-2xl p-5 shadow-sm mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {cleanerImage ? (
                  <img src={cleanerImage} alt={cleanerName} className="w-14 h-14 rounded-2xl object-cover" />
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-sky-100 flex items-center justify-center">
                    <Navigation className="w-6 h-6 text-sky-600" />
                  </div>
                )}
                <div>
                  <h3 className="text-gray-800" style={{ fontWeight: 700, fontSize: "1rem" }}>
                    {cleanerName}
                  </h3>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                    <span className="text-gray-600" style={{ fontSize: "0.8rem" }}>
                      {typeof cleaner?.rating === "number" ? cleaner.rating.toFixed(1) : "4.9"} •{" "}
                      {typeof cleaner?.completedJobs === "number"
                        ? cleaner.completedJobs
                        : typeof cleaner?.totalCompletedJobs === "number"
                          ? cleaner.totalCompletedJobs
                          : 0}{" "}
                      jobs
                    </span>
                  </div>
                  <span
                    className="inline-block bg-green-100 text-green-600 px-2 py-0.5 rounded-full mt-1"
                    style={{ fontSize: "0.7rem", fontWeight: 600 }}
                  >
                    {cleanerStatus}
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="w-11 h-11 bg-sky-50 hover:bg-sky-100 rounded-xl flex items-center justify-center transition-colors">
                  <span className="text-sky-500 text-lg">💬</span>
                </button>
                <button className="w-11 h-11 bg-green-50 hover:bg-green-100 rounded-xl flex items-center justify-center transition-colors">
                  <Phone className="w-5 h-5 text-green-500" />
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm mb-6">
            <h3 className="text-gray-800 mb-4" style={{ fontWeight: 700, fontSize: "1rem" }}>
              Status Updates
            </h3>
            <div className="space-y-4">
              {statusSteps.map((step) => (
                <div key={step.label} className="flex items-start gap-4">
                  <div className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-lg ${step.done ? "bg-green-100" : "bg-gray-100"}`}>
                    {step.icon}
                  </div>
                  <div className="flex-1 flex items-start justify-between">
                    <div>
                      <p className={`${step.done ? "text-gray-800" : "text-gray-400"}`} style={{ fontSize: "0.875rem", fontWeight: step.done ? 600 : 400 }}>
                        {step.label}
                      </p>
                      <p className={step.done ? "text-green-500" : "text-gray-400"} style={{ fontSize: "0.75rem" }}>
                        {step.time}
                      </p>
                    </div>
                    {step.done && <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-sky-50 border border-sky-100 rounded-2xl p-5 mb-6">
            <h3 className="text-gray-800 mb-3" style={{ fontWeight: 700, fontSize: "1rem" }}>
              Booking Summary
            </h3>
            {[
              { label: "Service", value: activeBooking.serviceType || "Cleaning" },
              { label: "Date & Time", value: formatDateTime(activeBooking.dateTime) },
              { label: "Address", value: activeBooking.locationAddress || activeBooking.location || "Location pending" },
              { label: "Total", value: `₱${activeBooking.totalAmount?.toLocaleString?.() ?? "0"}` },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between py-1.5">
                <span className="text-gray-500" style={{ fontSize: "0.875rem" }}>
                  {label}
                </span>
                <span className="text-gray-800" style={{ fontSize: "0.875rem", fontWeight: 600 }}>
                  {value}
                </span>
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button className="flex-1 border border-red-200 text-red-500 hover:bg-red-50 py-3 rounded-xl transition-colors" style={{ fontWeight: 600 }}>
              Cancel Booking
            </button>
            <Link to="/dashboard" className="flex-1 bg-sky-500 hover:bg-sky-600 text-white py-3 rounded-xl text-center transition-colors" style={{ fontWeight: 600 }}>
              Go to Dashboard
            </Link>
          </div>

          {user?.uid && cleanerId && (
            <div className="mt-6">
              <BookingChatPanel
                bookingId={activeBooking.id}
                currentUserId={user.uid}
                currentUserName={user.name || activeBooking.customerName || "Customer"}
                currentUserRole="customer"
                otherUserId={cleanerId}
                otherUserName={cleanerName}
                otherUserRole="cleaner"
                triggerLabel="Chat with Cleaner"
                triggerClassName="w-full inline-flex items-center justify-center gap-3 rounded-2xl bg-sky-500 px-4 py-3 text-white shadow-sm transition-colors hover:bg-sky-600 sm:w-auto"
                panelTitle={`Chat with ${cleanerName}`}
              />
            </div>
          )}
        </>
      ) : (
        <div className="bg-white rounded-2xl p-8 shadow-sm text-center">
          <h3 className="text-gray-800 mb-2" style={{ fontWeight: 700, fontSize: "1rem" }}>
            No active booking to track
          </h3>
          <p className="text-gray-500 mb-4" style={{ fontSize: "0.875rem" }}>
            Your booking tracking view will appear here once a cleaner is assigned.
          </p>
          <Link to="/dashboard" className="inline-flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white px-5 py-3 rounded-xl transition-colors" style={{ fontWeight: 600 }}>
            Go to Dashboard
          </Link>
        </div>
      )}
    </div>
  );
}
