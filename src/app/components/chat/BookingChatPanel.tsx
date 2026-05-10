import { useEffect, useMemo, useRef, useState } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { useChatMessages } from "../../hooks/useChatMessages";
import { sendChatMessage, type ChatParticipantRole } from "../../services/chatService";

type BookingChatPanelProps = {
  bookingId: string | null | undefined;
  currentUserId: string;
  currentUserName: string;
  currentUserRole: ChatParticipantRole;
  otherUserId: string;
  otherUserName: string;
  otherUserRole: ChatParticipantRole;
  triggerLabel?: string;
  triggerClassName?: string;
  panelTitle?: string;
  initialOpen?: boolean;
};

function formatChatTime(value: unknown) {
  if (!value) {
    return "";
  }

  const date = value instanceof Date ? value : typeof value === "object" && value !== null && "toDate" in value && typeof (value as { toDate?: () => Date }).toDate === "function"
    ? (value as { toDate: () => Date }).toDate()
    : null;

  if (!date) {
    return "";
  }

  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function BookingChatPanel({
  bookingId,
  currentUserId,
  currentUserName,
  currentUserRole,
  otherUserId,
  otherUserName,
  otherUserRole,
  triggerLabel = "Chat",
  triggerClassName = "fixed bottom-5 right-5 z-40 flex items-center gap-3 rounded-full bg-sky-500 px-4 py-3 text-white shadow-lg transition-colors hover:bg-sky-600",
  panelTitle,
  initialOpen = false,
}: BookingChatPanelProps) {
  const [isOpen, setIsOpen] = useState(initialOpen);
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const [messageText, setMessageText] = useState("");
  const [sending, setSending] = useState(false);
  const { messages, loading, error } = useChatMessages(bookingId);

  useEffect(() => {
    if (initialOpen) {
      setIsOpen(true);
    }
  }, [initialOpen]);

  useEffect(() => {
    if (isOpen && messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [isOpen, messages.length]);

  const title = panelTitle || `Chat with ${otherUserName}`;
  const lastMessagePreview = useMemo(() => {
    const lastMessage = messages[messages.length - 1];
    return lastMessage?.text || "Tap to open chat";
  }, [messages]);

  const handleSend = async () => {
    const trimmed = messageText.trim();
    if (!trimmed || sending || !bookingId) {
      return;
    }

    setSending(true);
    try {
      await sendChatMessage({
        bookingId,
        senderId: currentUserId,
        receiverId: otherUserId,
        senderName: currentUserName,
        receiverName: otherUserName,
        senderRole: currentUserRole,
        receiverRole: otherUserRole,
        text: trimmed,
      });
      setMessageText("");
    } catch (sendError) {
      console.error("Failed to send chat message:", sendError);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)} className={triggerClassName}>
        <MessageCircle className="h-5 w-5" />
        <span className="text-sm font-semibold">{triggerLabel}</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-4 sm:items-center">
          <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div>
                <p className="text-sm font-semibold text-gray-800">{title}</p>
                <p className="text-xs text-gray-500">Linked to active booking only</p>
              </div>
              <button type="button" onClick={() => setIsOpen(false)} className="rounded-full p-2 text-gray-500 hover:bg-gray-100">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div ref={messagesContainerRef} className="max-h-[420px] space-y-3 overflow-y-auto px-4 py-4">
              {loading ? (
                <div className="rounded-2xl bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">Loading chat...</div>
              ) : error ? (
                <div className="rounded-2xl bg-red-50 px-4 py-6 text-center text-sm text-red-600">{error}</div>
              ) : messages.length === 0 ? (
                <div className="rounded-2xl bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">No messages yet. Start the conversation now.</div>
              ) : (
                messages.map((message) => {
                  const isCurrentUser = message.senderId === currentUserId;
                  const content = message.text || "";
                  return (
                    <div key={message.id} className={`flex ${isCurrentUser ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${isCurrentUser ? "bg-sky-500 text-white" : "bg-gray-100 text-gray-800"}`}>
                        <div className="mb-1 flex items-center justify-between gap-3 text-[11px] opacity-80">
                          <span>{isCurrentUser ? currentUserName : otherUserName}</span>
                          <span>{formatChatTime(message.createdAt)}</span>
                        </div>
                        <p>{content}</p>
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
                  disabled={sending || messageText.trim().length === 0 || !bookingId}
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
