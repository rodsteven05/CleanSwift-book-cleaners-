import { addDoc, collection, getFirestore, serverTimestamp, type Firestore } from "firebase/firestore";
import { app } from "../../firebase";

const db = getFirestore(app);

export type ChatParticipantRole = "customer" | "cleaner";

export type ChatMessageRecord = {
  id: string;
  senderId?: string | null;
  receiverId?: string | null;
  senderName?: string | null;
  receiverName?: string | null;
  senderRole?: ChatParticipantRole;
  receiverRole?: ChatParticipantRole;
  text?: string;
  createdAt?: unknown;
};

export type SendChatMessageInput = {
  bookingId: string;
  senderId: string;
  receiverId: string;
  senderName: string;
  receiverName: string;
  senderRole: ChatParticipantRole;
  receiverRole: ChatParticipantRole;
  text: string;
};

export function getChatMessagesCollection(firestore: Firestore, bookingId: string) {
  return collection(firestore, "chats", bookingId, "messages");
}

export async function sendChatMessage(input: SendChatMessageInput) {
  const trimmedText = input.text.trim();
  if (!trimmedText) {
    throw new Error("Message text is required.");
  }

  await addDoc(getChatMessagesCollection(db, input.bookingId), {
    senderId: input.senderId,
    receiverId: input.receiverId,
    senderName: input.senderName,
    receiverName: input.receiverName,
    senderRole: input.senderRole,
    receiverRole: input.receiverRole,
    text: trimmedText,
    createdAt: serverTimestamp(),
  });
}
