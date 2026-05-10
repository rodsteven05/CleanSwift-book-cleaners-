import { collection, doc, getDocs, getFirestore, updateDoc } from "firebase/firestore";
import { app } from "../../firebase";

type FirestoreTimestampLike = {
  toDate?: () => Date;
};

type UserRecord = {
  id: string;
  uid?: string;
  email?: string;
  displayName?: string;
  fullName?: string;
  name?: string;
  role?: string;
  cleanerId?: string;
  applicationId?: string;
};

type CleanerRecord = {
  id: string;
  uid?: string | null;
  applicantUid?: string | null;
  email?: string;
  fullName?: string;
  name?: string;
  contactNumber?: string;
  phone?: string;
  status?: string;
  approvalStatus?: string;
  applicationId?: string;
  createdAt?: FirestoreTimestampLike | unknown;
};

type BackfillCleanerResult = {
  scanned: number;
  updated: number;
  skipped: number;
  details: Array<{
    cleanerId: string;
    reason: string;
  }>;
};

const db = getFirestore(app);

function isValidEmail(value: unknown): value is string {
  return typeof value === "string" && value.includes("@");
}

function pickBestName(user: UserRecord, cleaner: CleanerRecord) {
  return (
    user.displayName ||
    user.fullName ||
    user.name ||
    cleaner.fullName ||
    cleaner.name ||
    ""
  );
}

export async function backfillCleanerRecords(): Promise<BackfillCleanerResult> {
  const [cleanersSnapshot, usersSnapshot] = await Promise.all([
    getDocs(collection(db, "cleaners")),
    getDocs(collection(db, "users")),
  ]);

  const users = usersSnapshot.docs.map((snapshot) => ({
    id: snapshot.id,
    ...(snapshot.data() as Omit<UserRecord, "id">),
  }));

  const usersByCleanerId = new Map<string, UserRecord>();
  const usersByUid = new Map<string, UserRecord>();

  for (const user of users) {
    if (typeof user.cleanerId === "string" && user.cleanerId.trim()) {
      usersByCleanerId.set(user.cleanerId, user);
    }

    if (typeof user.uid === "string" && user.uid.trim()) {
      usersByUid.set(user.uid, user);
    } else if (user.id.trim()) {
      usersByUid.set(user.id, user);
    }
  }

  const result: BackfillCleanerResult = {
    scanned: cleanersSnapshot.size,
    updated: 0,
    skipped: 0,
    details: [],
  };

  for (const cleanerSnapshot of cleanersSnapshot.docs) {
    const cleaner = {
      id: cleanerSnapshot.id,
      ...(cleanerSnapshot.data() as Omit<CleanerRecord, "id">),
    };

    const currentUid = typeof cleaner.uid === "string" ? cleaner.uid.trim() : "";
    const currentApplicantUid = typeof cleaner.applicantUid === "string" ? cleaner.applicantUid.trim() : "";
    const currentEmail = typeof cleaner.email === "string" ? cleaner.email.trim() : "";

    const isMissingUid = !currentUid || currentUid === "null";
    const hasValidEmail = isValidEmail(currentEmail);

    if (!isMissingUid && hasValidEmail) {
      result.skipped += 1;
      continue;
    }

    const linkedUser =
      usersByCleanerId.get(cleaner.id) ||
      (currentUid ? usersByUid.get(currentUid) : undefined) ||
      (currentApplicantUid ? usersByUid.get(currentApplicantUid) : undefined);

    if (!linkedUser) {
      result.skipped += 1;
      result.details.push({
        cleanerId: cleaner.id,
        reason: "No matching user record found by cleanerId, uid, or applicantUid.",
      });
      continue;
    }

    const nextUid = linkedUser.uid || linkedUser.id || currentUid || currentApplicantUid || "";
    const nextEmail = isValidEmail(linkedUser.email) ? linkedUser.email : currentEmail;
    const nextName = pickBestName(linkedUser, cleaner);

    const patch: Record<string, unknown> = {
      uid: nextUid || null,
      applicantUid: nextUid || null,
      name: nextName || cleaner.name || cleaner.fullName || "",
      fullName: nextName || cleaner.fullName || cleaner.name || "",
      updatedAt: new Date().toISOString(),
    };

    if (isValidEmail(nextEmail)) {
      patch.email = nextEmail;
    }

    await updateDoc(doc(db, "cleaners", cleaner.id), patch);
    result.updated += 1;
    result.details.push({
      cleanerId: cleaner.id,
      reason: `Backfilled from user ${linkedUser.id}${linkedUser.email ? ` (${linkedUser.email})` : ""}.`,
    });
  }

  return result;
}
