import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router";
import {
  collection,
  doc,
  getFirestore,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import {
  BadgeCheck,
  CheckCircle2,
  Clock3,
  ExternalLink,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  Shield,
  User,
} from "lucide-react";
import { useAuth } from "../AuthContext";
import { app } from "../../../firebase";
import { BookingChatPanel } from "../chat/BookingChatPanel";
import { acceptBookingForCleaner } from "../../services/bookingLifecycleService";

const db = getFirestore(app);

type BookingStatus = "pending" | "assigned" | "accepted" | "en_route" | "rejected" | "cancelled" | "completed";

type BookingRecord = {
  id: string;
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
  completedAt?: unknown;
  updatedAt?: unknown;
};

type CleanerRecord = {
  id: string;
  name?: string;
  fullName?: string;
  email?: string;
  contactNumber?: string;
  phone?: string;
  status?: string;
  isAvailable?: boolean;
  currentBookingId?: string | null;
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
  accepted: "Accepted",
  en_route: "En Route",
  rejected: "Rejected",
  cancelled: "Cancelled",
  completed: "Completed",
};

const filterTabs: Array<"all" | BookingStatus> = ["all", "pending", "assigned", "accepted", "en_route", "completed", "rejected", "cancelled"];

function valueToDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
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
  if (!date) return "Date not set";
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
  if (!coords || typeof coords.lat !== "number" || typeof coords.lng !== "number") return "";
  return `https://www.google.com/maps?q=${coords.lat},${coords.lng}`;
}

function bookingSortValue(booking: BookingRecord) {
  const created = valueToDate(booking.createdAt);
  if (created) return created.getTime();
  const dateTime = valueToDate(booking.dateTime);
  return dateTime?.getTime() ?? 0;
}

export function CleanerDashboardPage() {
  const { user, accountStatus } = useAuth();
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [cleanerRecord, setCleanerRecord] = useState<CleanerRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<"all" | BookingStatus>("all");
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [dismissedBookingIds, setDismissedBookingIds] = useState<string[]>([]);

  const cleanerName = user?.name || "Cleaner";
  const cleanerEmail = user?.email || "";
  const cleanerId = cleanerRecord?.id || cleanerEmail;
  const isApprovedCleaner = user?.role === "cleaner" && accountStatus === "approved";
  const cleanerAccessMessage =
    accountStatus === "pending"
      ? "Your application is still under review. Please wait for admin approval."
      : accountStatus === "rejected"
        ? "Your application was not approved."
        : "Please sign in with an approved cleaner account.";

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "bookings"),
      (snapshot) => {
        const nextBookings = snapshot.docs
          .map((docSnap) => ({
            id: docSnap.id,
            ...(docSnap.data() as Omit<BookingRecord, "id">),
          }))
          .filter((booking) => (booking.status ?? "pending") !== "rejected");

        nextBookings.sort((a, b) => bookingSortValue(b) - bookingSortValue(a));
        setBookings(nextBookings);
        setLoading(false);
        setError("");
      },
      (snapshotError) => {
        console.error("Failed to load bookings:", snapshotError);
        setError("Unable to load live bookings right now.");
        setLoading(false);
      },
    );

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!cleanerEmail) {
      setCleanerRecord(null);
      return;
    }

    const mergeCleanerRecord = (nextRecord: CleanerRecord | null) => {
      setCleanerRecord((current) => {
        if (!current) return nextRecord;
        if (!nextRecord) return current;
        return { ...current, ...nextRecord, id: current.id || nextRecord.id };
      });
    };

    const subscriptions: Array<() => void> = [];

    const cleanerEmailQuery = query(collection(db, "cleaners"), where("email", "==", cleanerEmail));
    subscriptions.push(
      onSnapshot(cleanerEmailQuery, (snapshot) => {
        const cleanerDoc = snapshot.docs[0];
        mergeCleanerRecord(
          cleanerDoc
            ? { id: cleanerDoc.id, ...(cleanerDoc.data() as Omit<CleanerRecord, "id">) }
            : null,
        );
      }),
    );

    const userEmailQuery = query(collection(db, "users"), where("email", "==", cleanerEmail), where("role", "==", "cleaner"));
    subscriptions.push(
      onSnapshot(userEmailQuery, (snapshot) => {
        const userDoc = snapshot.docs[0];
        if (!userDoc) return;

        const userData = userDoc.data() as {
          name?: string;
          fullName?: string;
          displayName?: string;
          email?: string;
          status?: string;
          approvalStatus?: string;
          cleanerId?: string;
        };

        mergeCleanerRecord({
          id: userData.cleanerId || userDoc.id,
          name: userData.name || userData.displayName,
          fullName: userData.fullName || userData.displayName || userData.name,
          email: userData.email || cleanerEmail,
          status: userData.approvalStatus || userData.status || "approved",
        });
      }),
    );

    return () => subscriptions.forEach((unsubscribe) => unsubscribe());
  }, [cleanerEmail]);

  if (!isApprovedCleaner) {
    return <Navigate to="/login" replace state={{ cleanerAccessMessage }} />;
  }

  const cleanerDisplayName = cleanerRecord?.fullName || cleanerRecord?.name || cleanerName;
  const cleanerAvailabilityLabel = cleanerRecord?.isAvailable === false ? "On a job" : "Available";

  const visibleBookings = useMemo(() => {
    return bookings.filter((booking) => {
      if (dismissedBookingIds.includes(booking.id)) return false;

      const status = (booking.status ?? "pending") as BookingStatus;
      const bookingCleanerId = booking.cleanerId || booking.assignedCleanerId || booking.selectedCleanerId || null;
      const assignedToCurrentCleaner = booking.assignedCleanerEmail === cleanerEmail || booking.selectedCleanerEmail === cleanerEmail;
      const unassignedRequest = !bookingCleanerId && status === "pending";

      if (status === "pending" && !bookingCleanerId) return true;
      if (status === "assigned" || status === "accepted" || status === "completed") {
        return assignedToCurrentCleaner || (!bookingCleanerId && status === "completed");
      }
      return unassignedRequest || assignedToCurrentCleaner;
    });
  }, [bookings, cleanerEmail, dismissedBookingIds]);

  const filteredBookings = useMemo(() => {
    return visibleBookings.filter((booking) => {
      const status = (booking.status ?? "pending") as BookingStatus;
      return activeFilter === "all" || status === activeFilter;
    });
  }, [activeFilter, visibleBookings]);

  const stats = useMemo(() => {
    return {
      total: visibleBookings.length,
      pending: visibleBookings.filter((booking) => (booking.status ?? "pending") === "pending").length,
      accepted: visibleBookings.filter((booking) => (booking.status ?? "pending") === "accepted" || (booking.status ?? "pending") === "assigned").length,
      completed: visibleBookings.filter((booking) => (booking.status ?? "pending") === "completed").length,
    };
  }, [visibleBookings]);

  const handleDismissBooking = async (bookingId: string) => {
    setDismissedBookingIds((current) => (current.includes(bookingId) ? current : [...current, bookingId]));
    setBookings((current) => current.filter((booking) => booking.id !== bookingId));

    try {
      await updateDoc(doc(db, "bookings", bookingId), {
        status: "rejected",
        updatedAt: serverTimestamp(),
      });
    } catch (rejectError) {
      console.error("Failed to reject booking:", rejectError);
      setError("Could not reject that booking right now.");
    }
  };

  const handleAcceptBooking = async (bookingId: string) => {
    if (!cleanerEmail) {
      setError("We couldn't identify your cleaner account. Please sign in again.");
      return;
    }

    setUpdatingId(bookingId);
    setError("");

    try {
      await acceptBookingForCleaner(bookingId, {
        id: cleanerId,
        name: cleanerRecord?.name || cleanerName,
        fullName: cleanerRecord?.fullName || cleanerName,
        email: cleanerEmail,
        isAvailable: cleanerRecord?.isAvailable,
      });

      if (cleanerId) {
        await updateDoc(doc(db, "cleaners", cleanerId), {
          isAvailable: false,
          status: "approved",
          currentBookingId: bookingId,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (updateError) {
      console.error("Failed to accept booking:", updateError);
      const message = updateError instanceof Error ? updateError.message : "Could not accept that booking right now.";
      setError(message);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCompleteBooking = async (bookingId: string) => {
    if (!cleanerEmail) {
      setError("We couldn't identify your cleaner account. Please sign in again.");
      return;
    }

    setUpdatingId(bookingId);
    setError("");

    try {
      const bookingRef = doc(db, "bookings", bookingId);
      const cleanerRef = doc(db, "cleaners", cleanerId);

      await runTransaction(db, async (transaction) => {
        const bookingSnap = await transaction.get(bookingRef);
        const cleanerSnap = await transaction.get(cleanerRef);

        if (!bookingSnap.exists()) {
          throw new Error("Booking not found");
        }

        const bookingData = bookingSnap.data() as BookingRecord;
        const bookingCleanerId = bookingData.cleanerId || bookingData.assignedCleanerId || bookingData.selectedCleanerId || null;
        const assignedToCurrentCleaner =
          bookingData.assignedCleanerEmail === cleanerEmail ||
          bookingData.selectedCleanerEmail === cleanerEmail ||
          bookingCleanerId === cleanerId;

        if (!assignedToCurrentCleaner) {
          throw new Error("Only the assigned cleaner can complete this job.");
        }

        transaction.update(bookingRef, {
          status: "completed",
          completedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        if (cleanerSnap.exists()) {
          transaction.update(cleanerRef, {
            isAvailable: true,
            currentBookingId: null,
            updatedAt: serverTimestamp(),
          });
        }
      });
    } catch (completionError) {
      console.error("Failed to complete booking:", completionError);
      setError("Could not complete that booking right now.");
    } finally {
      setUpdatingId(null);
    }
  };

  const openMaps = (coords?: { lat: number; lng: number }) => {
    const link = getMapsLink(coords);
    if (!link) return;
    window.open(link, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-gradient-to-r from-sky-500 to-cyan-600 rounded-3xl p-6 text-white mb-6 relative overflow-hidden shadow-lg">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_right,_white_0,_transparent_45%)]" />
        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2 text-sky-100">
              <Shield className="w-4 h-4" />
              <span style={{ fontSize: "0.8rem", fontWeight: 600 }}>Cleaner Dashboard</span>
            </div>
            <h1 className="text-white" style={{ fontSize: "1.8rem", fontWeight: 800 }}>
              Hello, {cleanerDisplayName}
            </h1>
            <p className="text-sky-100 mt-1" style={{ fontSize: "0.9rem" }}>
              Live job feed, customer locations, and assignment actions in real time.
            </p>
            <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-white/95">
              <span className="text-xs font-semibold uppercase tracking-[0.18em]">Availability</span>
              <span className="text-sm font-bold">{cleanerAvailabilityLabel}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Jobs", value: stats.total, icon: User },
              { label: "Pending", value: stats.pending, icon: Clock3 },
              { label: "Accepted", value: stats.accepted, icon: CheckCircle2 },
              { label: "Completed", value: stats.completed, icon: BadgeCheck },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="bg-white/15 backdrop-blur-sm rounded-2xl p-3 min-w-[84px]">
                <Icon className="w-4 h-4 text-white/90 mb-2" />
                <p className="text-white" style={{ fontWeight: 800, fontSize: "1.1rem" }}>{value}</p>
                <p className="text-sky-100" style={{ fontSize: "0.7rem" }}>{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-red-600" style={{ fontSize: "0.875rem", fontWeight: 500 }}>
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl p-4 shadow-sm mb-6">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h2 className="text-gray-800" style={{ fontWeight: 700, fontSize: "1.05rem" }}>Bookings</h2>
            <p className="text-gray-400 mt-1" style={{ fontSize: "0.85rem" }}>
              Accept or reject jobs and open customer locations in Maps.
            </p>
          </div>
          <button className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-50 text-sky-600 hover:bg-sky-100 transition-colors" style={{ fontWeight: 600, fontSize: "0.875rem" }}>
            <RefreshCw className="w-4 h-4" />
            Live
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
          {filterTabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveFilter(tab)}
              className={`px-4 py-2 rounded-xl transition-colors text-sm font-semibold ${activeFilter === tab ? "bg-sky-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
            >
              {tab === "all" ? "All" : statusLabels[tab]}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl p-6 shadow-sm text-gray-500">Loading bookings...</div>
      ) : filteredBookings.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 shadow-sm text-center">
          <div className="w-14 h-14 mx-auto bg-sky-50 rounded-2xl flex items-center justify-center mb-3">
            <Search className="w-7 h-7 text-sky-500" />
          </div>
          <h3 className="text-gray-800 mb-1" style={{ fontWeight: 700, fontSize: "1rem" }}>
            No bookings found
          </h3>
          <p className="text-gray-500" style={{ fontSize: "0.875rem" }}>
            Try switching filters or wait for new requests to arrive.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filteredBookings.map((booking) => {
            const status = (booking.status ?? "pending") as BookingStatus;
            const mapsLink = getMapsLink(booking.coordinates);
            const customerName = booking.customerName || "Customer";
            const locationText = booking.locationAddress || booking.location || "Location not available";
            const bookingCleanerName =
              booking.assignedCleanerName || booking.selectedCleanerName || booking.assignedCleanerEmail || "Not assigned yet";
            const bookingCleanerEmail = booking.assignedCleanerEmail || booking.selectedCleanerEmail || "—";
            const bookingCleanerId = booking.cleanerId || booking.assignedCleanerId || booking.selectedCleanerId || null;
            const showAcceptAction = status === "pending" || status === "assigned";
            const showCompleteAction = status === "accepted";
            const canChat = Boolean(booking.id && booking.customerEmail);

            return (
              <div key={booking.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-gray-800" style={{ fontWeight: 700, fontSize: "1rem" }}>
                        {booking.serviceType || "Cleaning Service"}
                      </h3>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusStyles[status]}`}>
                        {statusLabels[status]}
                      </span>
                    </div>
                    <p className="text-gray-500 mt-1" style={{ fontSize: "0.85rem" }}>
                      {customerName}
                    </p>
                  </div>
                  <button
                    onClick={() => openMaps(booking.coordinates)}
                    disabled={!mapsLink}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-colors ${
                      mapsLink ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100" : "bg-gray-100 text-gray-400 cursor-not-allowed"
                    }`}
                    style={{ fontWeight: 600 }}
                  >
                    <MapPin className="w-4 h-4" />
                    View Location
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                  <div className="bg-sky-50 rounded-xl p-3">
                    <p className="text-gray-400" style={{ fontSize: "0.7rem" }}>
                      DATE & TIME
                    </p>
                    <p className="text-gray-700 mt-0.5" style={{ fontSize: "0.85rem", fontWeight: 600 }}>
                      {formatDateTime(booking.dateTime)}
                    </p>
                  </div>
                  <div className="bg-green-50 rounded-xl p-3">
                    <p className="text-gray-400" style={{ fontSize: "0.7rem" }}>
                      LOCATION
                    </p>
                    <p className="text-gray-700 mt-0.5" style={{ fontSize: "0.85rem", fontWeight: 600 }}>
                      {locationText}
                    </p>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-2xl p-4 mb-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-gray-400" style={{ fontSize: "0.7rem" }}>
                        ASSIGNMENT
                      </p>
                      <p className="text-gray-700" style={{ fontSize: "0.875rem", fontWeight: 600 }}>
                        {bookingCleanerName}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-gray-500" style={{ fontSize: "0.8rem" }}>
                      <Phone className="w-4 h-4" />
                      <span>{bookingCleanerEmail}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {showAcceptAction && (
                    <>
                      <button
                        onClick={() => handleAcceptBooking(booking.id)}
                        disabled={updatingId === booking.id}
                        className="flex-1 min-w-[120px] bg-green-500 hover:bg-green-600 text-white px-4 py-3 rounded-xl transition-colors disabled:opacity-60"
                        style={{ fontWeight: 700, fontSize: "0.875rem" }}
                      >
                        {updatingId === booking.id ? "Updating..." : "Accept Job"}
                      </button>
                      <button
                        onClick={() => handleDismissBooking(booking.id)}
                        disabled={updatingId === booking.id}
                        className="flex-1 min-w-[120px] bg-rose-500 hover:bg-rose-600 text-white px-4 py-3 rounded-xl transition-colors disabled:opacity-60"
                        style={{ fontWeight: 700, fontSize: "0.875rem" }}
                      >
                        Reject
                      </button>
                    </>
                  )}

                  {showCompleteAction && (
                    <button
                      onClick={() => handleCompleteBooking(booking.id)}
                      disabled={updatingId === booking.id}
                      className="flex-1 min-w-[140px] bg-sky-500 hover:bg-sky-600 text-white px-4 py-3 rounded-xl transition-colors disabled:opacity-60"
                      style={{ fontWeight: 700, fontSize: "0.875rem" }}
                    >
                      {updatingId === booking.id ? "Updating..." : "Complete Job"}
                    </button>
                  )}

                  {(status === "completed" || status === "rejected") && (
                    <div className="w-full text-gray-500 text-sm bg-gray-50 rounded-xl px-4 py-3">
                      This booking is no longer actionable.
                    </div>
                  )}

                  {mapsLink && (
                    <a
                      href={mapsLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-sky-50 text-sky-600 hover:bg-sky-100 transition-colors"
                      style={{ fontWeight: 700, fontSize: "0.875rem" }}
                    >
                      <ExternalLink className="w-4 h-4" />
                      Open in Google Maps
                    </a>
                  )}
                </div>

                {canChat && (
                  <div className="mt-4">
                    <BookingChatPanel
                      bookingId={booking.id}
                      currentUserId={cleanerId || cleanerEmail}
                      currentUserName={cleanerDisplayName}
                      currentUserRole="cleaner"
                      otherUserId={booking.customerEmail || booking.id}
                      otherUserName={customerName}
                      otherUserRole="customer"
                      triggerLabel="Chat with Customer"
                      triggerClassName="w-full inline-flex items-center justify-center gap-3 rounded-2xl bg-sky-500 px-4 py-3 text-white shadow-sm transition-colors hover:bg-sky-600"
                      panelTitle={`Chat with ${customerName}`}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
