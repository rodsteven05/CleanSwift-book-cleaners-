import { useEffect } from "react";
import {
  collection,
  doc,
  getFirestore,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  type Unsubscribe,
  where,
  orderBy,
  limit,
} from "firebase/firestore";
import { app } from "../../firebase";
import { type ChatMessageRecord, getChatMessagesCollection } from "./chatService";

const db = getFirestore(app);

type BookingRecord = {
  id: string;
  customerId?: string | null;
  customerName?: string | null;
  assignedCleanerId?: string | null;
  assignedCleanerName?: string | null;
  selectedCleanerId?: string | null;
  selectedCleanerName?: string | null;
  cleanerId?: string | null;
};

function toMessageText(message: ChatMessageRecord) {
  return (message.text || "").trim();
}

function getCustomerNotificationMessage(senderName: string, messageText: string) {
  return `New message from ${senderName}: “${messageText}”`;
}

async function mirrorChatMessageToNotification(booking: BookingRecord, message: ChatMessageRecord) {
  const customerId = booking.customerId;
  if (!customerId) {
    return;
  }

  if (message.senderRole !== "cleaner") {
    return;
  }

  const senderName = (message.senderName || booking.assignedCleanerName || booking.selectedCleanerName || "Cleaner").trim();
  const messageText = toMessageText(message);
  if (!messageText) {
    return;
  }

  const notificationRef = doc(db, "notifications", customerId, message.id);
  await setDoc(
    notificationRef,
    {
      type: "chat",
      title: "New chat message",
      message: getCustomerNotificationMessage(senderName, messageText),
      senderName,
      bookingId: booking.id,
      isRead: false,
      link: `/tracking?bookingId=${encodeURIComponent(booking.id)}&chatBookingId=${encodeURIComponent(booking.id)}&notificationId=${encodeURIComponent(message.id)}`,
      createdAt: message.createdAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

export function useChatNotificationSync(userId?: string | null, userRole?: string | null) {
  useEffect(() => {
    if (!userId || userRole !== "customer") {
      return undefined;
    }

    const messageUnsubscribers = new Map<string, Unsubscribe>();
    let bookingUnsubscribe: Unsubscribe | undefined;

    try {
      const bookingsQuery = query(collection(db, "bookings"), where("customerId", "==", userId), orderBy("createdAt", "desc"), limit(20));

      bookingUnsubscribe = onSnapshot(
        bookingsQuery,
        (bookingSnapshot) => {
          const activeBookingIds = new Set<string>();

          bookingSnapshot.docs.forEach((bookingDoc) => {
            const booking = { id: bookingDoc.id, ...(bookingDoc.data() as Omit<BookingRecord, "id">) };
            activeBookingIds.add(booking.id);

            if (messageUnsubscribers.has(booking.id)) {
              return;
            }

            const messagesQuery = query(getChatMessagesCollection(db, booking.id), orderBy("createdAt", "asc"), limit(100));
            const unsubscribeMessages = onSnapshot(messagesQuery, async (messageSnapshot) => {
              await Promise.all(
                messageSnapshot.docs.map((messageDoc) =>
                  mirrorChatMessageToNotification(booking, {
                    id: messageDoc.id,
                    ...(messageDoc.data() as Omit<ChatMessageRecord, "id">),
                  }),
                ),
              );
            });

            messageUnsubscribers.set(booking.id, unsubscribeMessages);
          });

          Array.from(messageUnsubscribers.entries()).forEach(([bookingId, unsubscribe]) => {
            if (!activeBookingIds.has(bookingId)) {
              unsubscribe();
              messageUnsubscribers.delete(bookingId);
            }
          });
        },
        (error) => {
          console.error("Failed to sync chat notifications:", error);
        },
      );
    } catch (error) {
      console.error("Failed to initialize chat notification sync:", error);
    }

    return () => {
      bookingUnsubscribe?.();
      messageUnsubscribers.forEach((unsubscribe) => unsubscribe());
      messageUnsubscribers.clear();
    };
  }, [userId, userRole]);
}
