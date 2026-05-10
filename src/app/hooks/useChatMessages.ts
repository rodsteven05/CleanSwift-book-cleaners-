import { useEffect, useState } from "react";
import { collection, getFirestore, onSnapshot, orderBy, query, type Unsubscribe } from "firebase/firestore";
import { app } from "../../firebase";
import { ChatMessageRecord, getChatMessagesCollection } from "../services/chatService";

const db = getFirestore(app);

function normalizeChatMessage(id: string, payload: Record<string, unknown>): ChatMessageRecord {
  return {
    id,
    senderId: typeof payload.senderId === "string" ? payload.senderId : null,
    receiverId: typeof payload.receiverId === "string" ? payload.receiverId : null,
    senderName: typeof payload.senderName === "string" ? payload.senderName : null,
    receiverName: typeof payload.receiverName === "string" ? payload.receiverName : null,
    senderRole: payload.senderRole === "customer" || payload.senderRole === "cleaner" ? payload.senderRole : undefined,
    receiverRole: payload.receiverRole === "customer" || payload.receiverRole === "cleaner" ? payload.receiverRole : undefined,
    text: typeof payload.text === "string" ? payload.text : undefined,
    createdAt: payload.createdAt,
  };
}

export function useChatMessages(bookingId: string | null | undefined) {
  const [messages, setMessages] = useState<ChatMessageRecord[]>([]);
  const [loading, setLoading] = useState(Boolean(bookingId));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!bookingId) {
      setMessages([]);
      setLoading(false);
      setError("");
      return undefined;
    }

    setLoading(true);
    setError("");

    let unsubscribe: Unsubscribe | undefined;

    try {
      const messagesQuery = query(getChatMessagesCollection(db, bookingId), orderBy("createdAt", "asc"));
      unsubscribe = onSnapshot(
        messagesQuery,
        (snapshot) => {
          setMessages(snapshot.docs.map((docSnap) => normalizeChatMessage(docSnap.id, docSnap.data() as Record<string, unknown>)));
          setLoading(false);
        },
        (snapshotError) => {
          console.error("Failed to subscribe to booking chat:", snapshotError);
          setError("Unable to load chat messages right now.");
          setLoading(false);
        },
      );
    } catch (hookError) {
      console.error("Failed to initialize chat listener:", hookError);
      setError("Unable to load chat messages right now.");
      setLoading(false);
    }

    return () => {
      unsubscribe?.();
    };
  }, [bookingId]);

  return { messages, loading, error };
}
