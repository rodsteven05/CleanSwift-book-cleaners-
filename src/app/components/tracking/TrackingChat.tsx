import { useEffect, useMemo, useState } from "react";
import { Timestamp, addDoc, collection, getFirestore, onSnapshot, orderBy, query, serverTimestamp, where, type Unsubscribe } from "firebase/firestore";
import { MessageCircle, Send, X } from "lucide-react";
import { app } from "../../../firebase";

const db = getFirestore(app);

export type TrackingChatMessage = {
  id: string;
  senderId?: string | null;
  receiverId?: string | null;
  message?: string;
  text?: string;
  createdAt?: Timestamp | Date | null | unknown;
};

type TrackingChatProps = {
  bookingId: string;
  customerId: string;
  cleanerId: string;
  cleanerName: string;
  customerName: string;
};

function formatChatTime(value: TrackingChatMessage["createdAt"]) {
  if (!value) {
    return "";
  }

  const date = value instanceof Timestamp ? value.toDate() : value instanceof Date ? value : null;
  if (!date) {
    return "";
  }

  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function TrackingChat({
  bookingId,
  customerId,
  cleanerId,
  cleanerName,
  customerName,
}: TrackingChatProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [messages, setMessages] = useState<TrackingChatMessage[]>([]);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!bookingId) {
      return;
    }

    let unsubscribe: Unsubscribe | undefined;

    try {
      const messagesQuery = query(
        collection(db, "chats", bookingId, "messages"),
        orderBy("createdAt", "asc"),
        where("bookingId", "==", bookingId),
      );

      unsubscribe = onSnapshot(messagesQuery, (snapshot) => {
        setMessages(
          snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...(docSnap.data() as Omit<TrackingChatMessage, "id">),
          })),
        );
      });
    } catch (error) {
      console.error("Failed to load chat messages:", error);
    }

    return () => {
      unsubscribe?.();
    };
  }, [bookingId]);

  const lastMessagePreview = useMemo(() => {
    const lastMessage = messages[messages.length - 1];
    return lastMessage?.message || lastMessage?.text || "Tap to open chat";
  }, [messages]);

  const handleSend = async () => {
    const trimmed = messageText.trim();
    if (!trimmed || sending) {
      return;
    }

    setSending(true);
    try {
      await addDoc(collection(db, "chats", bookingId, "messages"), {
        bookingId,
        senderId: customerId,
        receiverId: cleanerId,
        senderName: customerName,
        receiverName: cleanerName,
        message: trimmed,
        text: trimmed,
        createdAt: serverTimestamp(),
      });

      setMessageText("");
    } catch (error) {
      console.error("Failed to send chat message:", error);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-5 right-5 z-40 flex items-center gap-3 rounded-full bg-sky-500 px-4 py-3 text-white shadow-lg transition-colors hover:bg-sky-600"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="text-sm font-semibold">Chat</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-4 sm:items-center">
          <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div>
                <p className="text-sm font-semibold text-gray-800">Chat with {cleanerName}</p>
                <p className="text-xs text-gray-500">Linked to active booking only</p>
              </div>
              <button type="button" onClick={() => setIsOpen(false)} className="rounded-full p-2 text-gray-500 hover:bg-gray-100">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[420px] space-y-3 overflow-y-auto px-4 py-4">
              {messages.length === 0 ? (
                <div className="rounded-2xl bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
                  No messages yet. Start the conversation now.
                </div>
              ) : (
                messages.map((message) => {
                  const isCustomer = message.senderId === customerId;
                  const content = message.message || message.text || "";
                  return (
                    <div key={message.id} className={`flex ${isCustomer ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${isCustomer ? "bg-sky-500 text-white" : "bg-gray-100 text-gray-800"}`}>
                        <p>{content}</p>
                        <p className={`mt-1 text-[11px] ${isCustomer ? "text-sky-100" : "text-gray-400"}`}>
                          {formatChatTime(message.createdAt)}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="border-t border-gray-100 p-4">
              <div className="flex items-center gap-3">
                <input
                  value={messageText}
                  onChange={(event) => setMessageText(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      void handleSend();
                    }
                  }}
                  placeholder="Type a message..."
                  className="flex-1 rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-sky-400"
                />
                <button
                  type="button"
                  onClick={() => void handleSend()}
                  disabled={sending || messageText.trim().length === 0}
                  className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500 text-white transition-colors hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-2 text-xs text-gray-400">{lastMessagePreview}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
