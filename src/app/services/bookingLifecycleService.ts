import {
  doc,
  getDoc,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
  type DocumentReference,
} from "firebase/firestore";
import { app } from "../../firebase";

const db = getFirestore(app);

export type BookingStatus = "pending" | "assigned" | "accepted" | "en_route" | "rejected" | "cancelled" | "completed";

export type CleanerSummary = {
  id: string;
  name?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  profileImage?: string;
  avatarUrl?: string;
  photoURL?: string;
  imageUrl?: string;
  rating?: number;
  totalRatings?: number;
  completedJobs?: number;
  totalCompletedJobs?: number;
  status?: string;
  isAvailable?: boolean;
};

export type BookingSummary = {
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
  assignedCleanerProfile?: CleanerSummary | null;
  selectedCleanerId?: string | null;
  selectedCleanerName?: string | null;
  selectedCleanerEmail?: string | null;
  selectedCleanerProfile?: CleanerSummary | null;
  createdAt?: unknown;
  updatedAt?: unknown;
  acceptedAt?: unknown;
  completedAt?: unknown;
};

export type NotificationPayload = {
  title: string;
  message: string;
  type?: "booking" | "payment" | "system" | "cleaner" | "promotion";
  bookingId?: string;
  link?: string;
};

function resolveCleanerName(cleaner?: CleanerSummary | null) {
  if (!cleaner) {
    return "Cleaner";
  }

  return cleaner.fullName || cleaner.name || cleaner.email || "Cleaner";
}

async function writeNotification(userId: string, payload: NotificationPayload) {
  const notificationId = `${payload.bookingId || "booking"}_${Date.now()}`;
  await setDoc(doc(db, "notifications", userId, "items", notificationId), {
    ...payload,
    isRead: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function acceptBookingForCleaner(bookingId: string, cleaner: CleanerSummary) {
  const cleanerName = resolveCleanerName(cleaner);
  const bookingRef = doc(db, "bookings", bookingId);
  const bookingSnap = await getDoc(bookingRef);

  if (!bookingSnap.exists()) {
    throw new Error("Booking not found");
  }

  const bookingData = bookingSnap.data() as BookingSummary;
  const bookingCleanerId = bookingData.cleanerId || bookingData.assignedCleanerId || bookingData.selectedCleanerId || null;

  if (bookingData.status === "accepted" && bookingCleanerId) {
    throw new Error("This booking has already been accepted.");
  }

  if (bookingCleanerId && bookingCleanerId !== cleaner.id) {
    throw new Error("This booking has already been claimed by another cleaner.");
  }

  const customerId = bookingData.customerId || "";
  const cleanerProfile = {
    id: cleaner.id,
    name: cleaner.name || cleaner.fullName || null,
    fullName: cleaner.fullName || cleaner.name || null,
    email: cleaner.email || null,
    phone: cleaner.phone || null,
    profileImage: cleaner.profileImage || cleaner.avatarUrl || cleaner.photoURL || cleaner.imageUrl || null,
    rating: typeof cleaner.rating === "number" ? cleaner.rating : null,
    totalRatings: typeof cleaner.totalRatings === "number" ? cleaner.totalRatings : null,
    completedJobs: typeof cleaner.completedJobs === "number" ? cleaner.completedJobs : null,
    totalCompletedJobs: typeof cleaner.totalCompletedJobs === "number" ? cleaner.totalCompletedJobs : null,
  };

  await updateDoc(bookingRef, {
    status: "accepted",
    cleanerId: cleaner.id,
    assignedCleanerId: cleaner.id,
    assignedCleanerName: cleanerName,
    assignedCleanerEmail: cleaner.email || null,
    assignedCleanerProfile: cleanerProfile,
    selectedCleanerId: cleaner.id,
    selectedCleanerName: cleanerName,
    selectedCleanerEmail: cleaner.email || null,
    selectedCleanerProfile: cleanerProfile,
    acceptedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  if (customerId) {
    await writeNotification(customerId, {
      title: "Booking Accepted",
      message: `Your booking has been accepted by ${cleanerName}.`,
      type: "booking",
      bookingId,
      link: "/dashboard",
    });
  }
}

export async function attachCleanerToBooking(bookingId: string, cleaner: CleanerSummary) {
  const cleanerName = resolveCleanerName(cleaner);
  const bookingRef = doc(db, "bookings", bookingId);
  const bookingSnap = await getDoc(bookingRef);

  if (!bookingSnap.exists()) {
    throw new Error("Booking not found");
  }

  const bookingData = bookingSnap.data() as BookingSummary;
  const customerId = bookingData.customerId || "";

  const cleanerProfile = {
    id: cleaner.id,
    name: cleaner.name || cleaner.fullName || null,
    fullName: cleaner.fullName || cleaner.name || null,
    email: cleaner.email || null,
    phone: cleaner.phone || null,
    profileImage: cleaner.profileImage || cleaner.avatarUrl || cleaner.photoURL || cleaner.imageUrl || null,
    rating: typeof cleaner.rating === "number" ? cleaner.rating : null,
    totalRatings: typeof cleaner.totalRatings === "number" ? cleaner.totalRatings : null,
    completedJobs: typeof cleaner.completedJobs === "number" ? cleaner.completedJobs : null,
    totalCompletedJobs: typeof cleaner.totalCompletedJobs === "number" ? cleaner.totalCompletedJobs : null,
  };

  await updateDoc(bookingRef, {
    status: "accepted",
    cleanerId: cleaner.id,
    assignedCleanerId: cleaner.id,
    assignedCleanerName: cleanerName,
    assignedCleanerEmail: cleaner.email || null,
    assignedCleanerProfile: cleanerProfile,
    selectedCleanerId: cleaner.id,
    selectedCleanerName: cleanerName,
    selectedCleanerEmail: cleaner.email || null,
    selectedCleanerProfile: cleanerProfile,
    acceptedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  if (customerId) {
    await writeNotification(customerId, {
      title: "Booking Accepted",
      message: `Your booking has been accepted by ${cleanerName}.`,
      type: "booking",
      bookingId,
      link: "/dashboard",
    });
  }
}

export async function markBookingCompleted(bookingId: string) {
  const bookingRef = doc(db, "bookings", bookingId);
  const bookingSnap = await getDoc(bookingRef);
  await updateDoc(bookingRef, {
    status: "completed",
    completedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  if (bookingSnap.exists()) {
    const bookingData = bookingSnap.data() as BookingSummary;
    const customerId = bookingData.customerId || "";
    if (customerId) {
      await writeNotification(customerId, {
        title: "Cleaning Completed! ✅",
        message: "Your cleaning session is done. Please rate your cleaner.",
        type: "booking",
        bookingId,
        link: "/dashboard",
      });
    }
  }
}

export async function rejectBooking(bookingId: string): Promise<void> {
  await updateDoc(doc(db, "bookings", bookingId), {
    status: "rejected",
    rejectedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function cancelBooking(
  bookingId: string,
  customerId: string,
  cleanerId?: string | null
): Promise<void> {
  const bookingRef = doc(db, "bookings", bookingId);
  await updateDoc(bookingRef, {
    status: "cancelled",
    cancelledAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  if (cleanerId) {
    await writeNotification(cleanerId, {
      title: "Booking Cancelled",
      message: "A customer has cancelled their booking.",
      type: "booking",
      bookingId,
    });
  }
}

export async function markEnRoute(bookingId: string): Promise<void> {
  await updateDoc(doc(db, "bookings", bookingId), {
    status: "en_route",
    enRouteAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export type CleanerRatingPayload = {
  bookingId: string;
  cleanerId: string;
  rating: number;
  comment?: string;
  customerId?: string | null;
  customerName?: string | null;
};

export async function submitCleanerRating(payload: CleanerRatingPayload) {
  if (!Number.isFinite(payload.rating) || payload.rating < 1 || payload.rating > 5) {
    throw new Error("Rating must be between 1 and 5");
  }

  const bookingRef = doc(db, "bookings", payload.bookingId);
  const ratingRef = doc(db, "cleaners", payload.cleanerId, "ratings", payload.bookingId);

  const bookingSnap = await getDoc(bookingRef);
  if (!bookingSnap.exists()) {
    throw new Error("Booking not found");
  }

  const bookingData = bookingSnap.data() as BookingSummary;
  const storedCleanerId = bookingData.cleanerId || bookingData.assignedCleanerId || bookingData.selectedCleanerId || null;
  if (!storedCleanerId) {
    throw new Error("No cleaner is assigned to this booking");
  }

  await setDoc(
    ratingRef,
    {
      bookingId: payload.bookingId,
      cleanerId: payload.cleanerId,
      rating: payload.rating,
      comment: payload.comment || "",
      customerId: payload.customerId || null,
      customerName: payload.customerName || null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: false },
  );
  await updateDoc(bookingRef, { isRated: true, updatedAt: serverTimestamp() });
}

export async function getBookingDocRef(bookingId: string): Promise<DocumentReference> {
  return doc(db, "bookings", bookingId);
}
