import { useEffect, useMemo, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
  type Timestamp,
  type Unsubscribe,
} from "firebase/firestore";
import { app } from "../../firebase";

const db = getFirestore(app);

type NotificationListenerEntry = {
  notifications: NotificationRecord[];
  loading: boolean;
  error: string | null;
  listeners: Set<(state: NotificationListenerEntry) => void>;
  unsubscribe?: Unsubscribe;
};

const notificationListenerCache = new Map<string, NotificationListenerEntry>();

export type NotificationType = "booking" | "payment" | "system" | "cleaner" | "promotion";

export type NotificationRecord = {
  id: string;
  message: string;
  title?: string;
  type?: NotificationType;
  isRead?: boolean;
  createdAt?: Timestamp | Date | string | null;
  updatedAt?: Timestamp | Date | string | null;
  link?: string;
  bookingId?: string;
  userId?: string;
};

function valueToDate(value: NotificationRecord["createdAt"]) {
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

  if (typeof value === "object" && value !== null && "toDate" in value && typeof value.toDate === "function") {
    return value.toDate();
  }

  return null;
}

export function formatNotificationTime(value: NotificationRecord["createdAt"]) {
  const date = valueToDate(value);
  if (!date) {
    return "Just now";
  }

  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMinutes < 1) {
    return "Just now";
  }

  if (diffMinutes < 60) {
    return `${diffMinutes} min${diffMinutes === 1 ? "" : "s"} ago`;
  }

  if (diffHours < 24) {
    return `${diffHours} hr${diffHours === 1 ? "" : "s"} ago`;
  }

  return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`;
}

export function useCustomerNotifications(userId?: string | null) {
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setNotifications([]);
      setLoading(false);
      return;
    }

    let unsubscribe: Unsubscribe | undefined;

    try {
      const notificationsRef = collection(db, "notifications", userId, "items");
      const notificationQuery = query(notificationsRef, orderBy("createdAt", "desc"), limit(50));

      unsubscribe = onSnapshot(
        notificationQuery,
        (snapshot) => {
          const nextNotifications = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...(docSnap.data() as Omit<NotificationRecord, "id">),
          }));

          setNotifications(nextNotifications);
          setLoading(false);
        },
        (error) => {
          console.error("Failed to listen for notifications:", error);
          setNotifications([]);
          setLoading(false);
        },
      );
    } catch (error) {
      console.error("Failed to initialize notification listener:", error);
      setNotifications([]);
      setLoading(false);
    }

    return () => {
      unsubscribe?.();
    };
  }, [userId]);

  const unreadCount = useMemo(
    () => notifications.filter((notification) => !notification.isRead).length,
    [notifications],
  );

  const markNotificationRead = async (notificationId: string) => {
    if (!userId) {
      return;
    }

    const notificationRef = doc(db, "notifications", userId, "items", notificationId);
    await updateDoc(notificationRef, {
      isRead: true,
      updatedAt: serverTimestamp(),
    });
  };

  const markAllRead = async () => {
    if (!userId || notifications.length === 0) {
      return;
    }

    const batch = writeBatch(db);

    notifications.forEach((notification) => {
      if (notification.isRead) {
        return;
      }

        batch.update(doc(db, "notifications", userId, "items", notification.id), {
        isRead: true,
        updatedAt: serverTimestamp(),
      });
    });

    await batch.commit();
  };

  const deleteNotification = async (notificationId: string) => {
    if (!userId) return;
    const notificationRef = doc(db, "notifications", userId, "items", notificationId);
    await deleteDoc(notificationRef);
  };

  const deleteAllNotifications = async () => {
    if (!userId || notifications.length === 0) return;
    const batch = writeBatch(db);
    notifications.forEach((notification) => {
      batch.delete(doc(db, "notifications", userId, "items", notification.id));
    });
    await batch.commit();
  };

  return {
    notifications,
    unreadCount,
    loading,
    markNotificationRead,
    markAllRead,
    deleteNotification,
    deleteAllNotifications,
  };
}
