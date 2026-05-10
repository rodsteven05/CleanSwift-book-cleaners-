import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc, getFirestore } from "firebase/firestore";
import { app, auth } from "../../firebase";

const ASSIGNED_ADMIN_EMAIL = "labadroadsteven@gmail.com";

const db = getFirestore(app);

export type AccountStatus = "idle" | "pending" | "approved" | "rejected";

export interface User {
  name: string;
  email: string;
  role: "customer" | "cleaner" | "admin";
  uid?: string;
  approvalStatus?: "pending" | "approved" | "rejected";
}

export interface AuthContextType {
  isLoggedIn: boolean;
  user: User | null;
  accountStatus: AccountStatus;
  login: (user: User) => void;
  logout: () => void;
  openAuthModal: (redirectTo?: string) => void;
  closeAuthModal: () => void;
  authModalOpen: boolean;
  pendingRedirect: string;
}

export const AuthContext = createContext<AuthContextType | null>(null);

function normalizeUser(value: unknown): User | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const candidate = value as Partial<User>;
  if (typeof candidate.name !== "string" || typeof candidate.email !== "string") {
    return null;
  }

  const role =
    candidate.email.toLowerCase() === ASSIGNED_ADMIN_EMAIL
      ? "admin"
      : candidate.role === "cleaner" || candidate.role === "admin"
        ? candidate.role
        : "customer";

  return {
    name: candidate.name,
    email: candidate.email,
    role,
    uid: typeof candidate.uid === "string" ? candidate.uid : undefined,
    approvalStatus:
      candidate.approvalStatus === "pending" ||
      candidate.approvalStatus === "approved" ||
      candidate.approvalStatus === "rejected"
        ? candidate.approvalStatus
        : undefined,
  };
}

function getStoredUserRole(): User["role"] {
  const stored = localStorage.getItem("cleanswift_user");
  if (!stored) {
    return "customer";
  }

  try {
    const parsed = JSON.parse(stored);
    const normalized = normalizeUser(parsed);
    return normalized?.role ?? "customer";
  } catch {
    return "customer";
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accountStatus, setAccountStatus] = useState<AccountStatus>("idle");
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingRedirect, setPendingRedirect] = useState("/book");

  useEffect(() => {
    let isActive = true;

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setAccountStatus("idle");
        localStorage.removeItem("cleanswift_user");
        return;
      }

      const firebaseEmail = firebaseUser.email?.toLowerCase() ?? "";

      if (firebaseEmail === ASSIGNED_ADMIN_EMAIL) {
        const nextUser: User = {
          name: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "User",
          email: firebaseUser.email || "",
          role: "admin",
          approvalStatus: "approved",
          uid: firebaseUser.uid,
        };

        setUser(nextUser);
        setAccountStatus("approved");
        localStorage.setItem("cleanswift_user", JSON.stringify(nextUser));
        return;
      }

      void (async () => {
        try {
          const userRef = doc(db, "users", firebaseUser.uid);
          const userSnap = await getDoc(userRef);

          if (!isActive) {
            return;
          }

          const storedRole = getStoredUserRole();
          const storedUser = normalizeUser(JSON.parse(localStorage.getItem("cleanswift_user") || "null"));
          const docData = userSnap.exists()
            ? (userSnap.data() as Partial<User> & { approvalStatus?: AccountStatus; displayName?: string })
            : null;
          const cleanerData = null;
          const resolvedRole =
            docData?.role === "cleaner" || docData?.role === "admin"
              ? docData.role
              : storedUser?.role ?? storedRole;
          const approvalStatus =
            docData?.approvalStatus === "approved" ||
            docData?.approvalStatus === "pending" ||
            docData?.approvalStatus === "rejected"
              ? docData.approvalStatus
              : resolvedRole === "cleaner"
                ? "approved"
                : "approved";

          if (resolvedRole === "cleaner" && approvalStatus !== "approved") {
            setUser(null);
            setAccountStatus(approvalStatus);
            localStorage.removeItem("cleanswift_user");
            return;
          }

          const nextUser: User = {
            name:
              docData?.name ||
              docData?.displayName ||
              firebaseUser.displayName ||
              firebaseUser.email?.split("@")[0] ||
              "User",
            email: docData?.email || firebaseUser.email || "",
            role: resolvedRole,
            approvalStatus: approvalStatus as User["approvalStatus"],
            uid: firebaseUser.uid,
          };

          setUser(nextUser);
          setAccountStatus("approved");
          localStorage.setItem("cleanswift_user", JSON.stringify(nextUser));
        } catch {
          if (!isActive) {
            return;
          }

          const fallbackRole = getStoredUserRole();
          const nextUser: User = {
            name: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "User",
            email: firebaseUser.email || "",
            role: fallbackRole,
            approvalStatus: fallbackRole === "cleaner" ? "pending" : "approved",
            uid: firebaseUser.uid,
          };

          if (nextUser.role === "cleaner") {
            setUser(null);
            setAccountStatus("pending");
            return;
          }

          setUser(nextUser);
          setAccountStatus("approved");
          localStorage.setItem("cleanswift_user", JSON.stringify(nextUser));
        }
      })();
    });

    return () => {
      isActive = false;
      unsubscribe();
    };
  }, []);

  const login = (nextUser: User) => {
    const normalizedUser: User = {
      name: nextUser.name || nextUser.email.split("@")[0] || "User",
      email: nextUser.email,
      role:
        nextUser.email.toLowerCase() === ASSIGNED_ADMIN_EMAIL
          ? "admin"
          : nextUser.role ?? "customer",
      uid: nextUser.uid,
      approvalStatus:
        nextUser.email.toLowerCase() === ASSIGNED_ADMIN_EMAIL
          ? "approved"
          : nextUser.approvalStatus ?? "approved",
    };

    if (normalizedUser.role === "cleaner" && normalizedUser.approvalStatus !== "approved") {
      setUser(null);
      setAccountStatus(normalizedUser.approvalStatus ?? "pending");
      return;
    }

    setUser(normalizedUser);
    setAccountStatus("approved");
    localStorage.setItem("cleanswift_user", JSON.stringify(normalizedUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("cleanswift_user");
    void signOut(auth).catch(() => undefined);
  };

  const openAuthModal = (redirectTo = "/book") => {
    setPendingRedirect(redirectTo);
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => setAuthModalOpen(false);

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn: !!user,
        user,
        accountStatus,
        login,
        logout,
        openAuthModal,
        closeAuthModal,
        authModalOpen,
        pendingRedirect,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
