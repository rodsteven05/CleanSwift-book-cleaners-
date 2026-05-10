import { ChangeEvent, FormEvent, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Crown,
  Lock,
  Mail,
  Phone,
  Sparkles,
  User,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
} from "lucide-react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import {
  collection,
  doc,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { useAuth } from "../AuthContext";
import { auth, db, googleProvider } from "../../../firebase";
import { redirectByRole } from "../../services/authService";
import CleanerApplicationPage from "./CleanerApplicationPage";
import Loader from "../Loader";

type LoginMode = "login" | "signup";
type LoginRole = "customer" | "cleaner" | "admin";

function getFirebaseErrorMessage(error: unknown) {
  if (typeof error !== "object" || error === null) {
    return "Unable to sign in.";
  }

  const code = "code" in error ? String((error as { code?: string }).code ?? "") : "";

  switch (code) {
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/missing-password":
    case "auth/weak-password":
      return "Please enter a stronger password.";
    case "auth/email-already-in-use":
      return "That email is already registered.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Invalid email or password.";
    case "auth/operation-not-allowed":
      return "Sign-in method is not enabled in Firebase.";
    default:
      return error instanceof Error ? error.message : "Unable to sign in.";
  }
}

type CleanerApplicationStatus = "approved" | "pending" | "rejected";

async function resolveCleanerApplicationStatus(
  db: ReturnType<typeof getFirestore>,
  uid: string,
  email: string,
): Promise<{ status: CleanerApplicationStatus; message: string }> {
  const applicationQueries = [
    query(collection(db, "cleanerApplications"), where("applicantUid", "==", uid), limit(1)),
    query(collection(db, "cleanerApplications"), where("applicantEmail", "==", email), limit(1)),
  ];

  for (const applicationQuery of applicationQueries) {
    const snapshot = await getDocs(applicationQuery);

    if (snapshot.empty) {
      continue;
    }

    const data = snapshot.docs[0].data() as { status?: string };
    const status =
      data.status === "approved" || data.status === "pending" || data.status === "rejected"
        ? data.status
        : "pending";

    if (status === "approved") {
      return { status, message: "" };
    }

    if (status === "rejected") {
      return { status, message: "Your application was not approved." };
    }

    return {
      status,
      message: "Your application is still under review. Please wait for admin approval.",
    };
  }

  const cleanerQueries = [
    query(collection(db, "cleaners"), where("uid", "==", uid), limit(1)),
    query(collection(db, "cleaners"), where("email", "==", email), limit(1)),
  ];

  for (const cleanerQuery of cleanerQueries) {
    const snapshot = await getDocs(cleanerQuery);

    if (snapshot.empty) {
      continue;
    }

    const data = snapshot.docs[0].data() as { status?: string; approvalStatus?: string };
    const cleanerStatus =
      data.approvalStatus === "approved" || data.status === "approved" ? "approved" : "pending";

    if (cleanerStatus === "approved") {
      return { status: "approved", message: "" };
    }

    return {
      status: "pending",
      message: "Your cleaner profile is not active yet. Please wait for admin approval.",
    };
  }

  return {
    status: "pending",
    message: "Your application is still under review. Please wait for admin approval.",
  };
}

export function LoginPage() {
  const location = useLocation();
  const locationState = location.state as {
    from?: string;
    mode?: LoginMode;
    role?: LoginRole;
    cleanerAccessMessage?: string;
  } | null;

  const initialMode: LoginMode = locationState?.mode === "signup" ? "signup" : "login";
  const initialRole: LoginRole =
    locationState?.role ?? (location.pathname.startsWith("/admin") ? "admin" : "customer");

  const [mode, setMode] = useState<LoginMode>(initialMode);
  const [selectedRole, setSelectedRole] = useState<LoginRole>(initialRole);
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showCleanerApplication, setShowCleanerApplication] = useState(false);
  const [error, setError] = useState(locationState?.cleanerAccessMessage ?? "");
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });

  const navigate = useNavigate();
  const { login } = useAuth();

  const roles: { value: LoginRole; label: string; description: string }[] = [
    { value: "customer", label: "Customer", description: "Book and manage services" },
    { value: "cleaner", label: "Cleaner", description: "View assigned jobs" },
    { value: "admin", label: "Admin", description: "Manage the platform" },
  ];

  const selectedRoleMeta = roles.find((role) => role.value === selectedRole) ?? roles[0];

  const persistFirebaseUser = async (
    firebaseUser: {
      uid: string;
      email: string | null;
      displayName: string | null;
      photoURL: string | null;
    },
    role: LoginRole,
    modeValue: LoginMode,
  ) => {
    const resolvedEmail = firebaseUser.email || "";
    const resolvedDisplayName =
      firebaseUser.displayName || resolvedEmail.split("@")[0] || "User";

    if (role === "cleaner") {
      const cleanerApplication = await resolveCleanerApplicationStatus(db, firebaseUser.uid, resolvedEmail);

      if (cleanerApplication.status !== "approved") {
        await signOut(auth);
        setError(cleanerApplication.message);
        return false;
      }
    }

    const userDoc: Record<string, unknown> = {
      uid: firebaseUser.uid,
      email: resolvedEmail,
      displayName: resolvedDisplayName,
      name: resolvedDisplayName,
      photoURL: firebaseUser.photoURL || "",
      role,
      status: "active",
      updatedAt: serverTimestamp(),
    };

    if (role === "cleaner") {
      userDoc.approvalStatus = "approved";
    }

    if (modeValue === "signup") {
      userDoc.createdAt = serverTimestamp();
    }

    await setDoc(doc(db, "users", firebaseUser.uid), userDoc, { merge: true });

    login({
      name: resolvedDisplayName,
      email: resolvedEmail,
      role,
      uid: firebaseUser.uid,
      approvalStatus: "approved",
    });

    redirectByRole(navigate, role);
    return true;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const email = form.email.trim();
    const password = form.password.trim();
    const displayName = form.name.trim() || email.split("@")[0] || "User";

    try {
      const authResult =
        mode === "signup"
          ? await createUserWithEmailAndPassword(auth, email, password)
          : await signInWithEmailAndPassword(auth, email, password);

      if (mode === "signup") {
        await updateProfile(authResult.user, { displayName });
      }

      const resolvedDisplayName =
        displayName || authResult.user.displayName || authResult.user.email?.split("@")[0] || "User";
      const resolvedEmail = authResult.user.email || email;

      await persistFirebaseUser(
        {
          uid: authResult.user.uid,
          email: resolvedEmail,
          displayName: resolvedDisplayName,
          photoURL: authResult.user.photoURL,
        },
        selectedRole,
        mode,
      );
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setLoading(true);

    try {
      const result = await signInWithPopup(auth, googleProvider);
      const storedRole = (() => {
        const raw = localStorage.getItem("cleanswift_user");
        if (!raw) return null;
        try {
          const parsed = JSON.parse(raw) as { role?: string };
          return parsed.role === "cleaner" || parsed.role === "admin" || parsed.role === "customer"
            ? (parsed.role as LoginRole)
            : null;
        } catch {
          return null;
        }
      })();

      const resolvedRole: LoginRole =
        result.user.email?.toLowerCase() === "labadroadsteven@gmail.com"
          ? "admin"
          : storedRole ?? "customer";

      const persisted = await persistFirebaseUser(
        {
          uid: result.user.uid,
          email: result.user.email,
          displayName: result.user.displayName,
          photoURL: result.user.photoURL,
        },
        resolvedRole,
        "login",
      );

      if (!persisted) {
        return;
      }
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleCleanerApplicationOpen = () => {
    setShowCleanerApplication(true);
  };

  const handleCleanerApplicationClose = () => {
    setShowCleanerApplication(false);
  };

  return (
    <div className="min-h-[calc(100vh-64px)] relative overflow-hidden bg-[#040d1f] px-4 py-12">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-40 right-[-5%] h-[650px] w-[650px] rounded-full bg-sky-600/20 blur-[128px]" />
        <div className="absolute left-[8%] top-[15%] h-[450px] w-[450px] rounded-full bg-indigo-700/20 blur-[100px]" />
        <div className="absolute -bottom-20 left-[-5%] h-[550px] w-[550px] rounded-full bg-blue-800/20 blur-[120px]" />
        <div className="absolute bottom-[15%] right-[6%] h-[400px] w-[400px] rounded-full bg-cyan-600/15 blur-[100px]" />
        <div className="absolute top-[40%] left-[38%] h-[300px] w-[300px] rounded-full bg-violet-500/10 blur-[90px]" />
        <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.025) 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
      </div>
      {loading && <Loader />}
      <div className="relative mx-auto flex min-h-[calc(100vh-96px)] w-full max-w-6xl items-center">
        <div className="grid w-full overflow-hidden rounded-[2rem] bg-slate-900 shadow-[0_0_80px_rgba(14,165,233,0.12),0_32px_64px_rgba(0,0,0,0.65)] ring-1 ring-white/[0.07] md:grid-cols-2">
          <div className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 px-8 py-10 text-white sm:px-10 lg:px-12">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(56,189,248,0.16),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.14),transparent_32%)]" />
            <div className="relative z-10">
              <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-cyan-200">
                <Sparkles className="h-3.5 w-3.5" />
                Shared Login
              </div>

              <h1 className="max-w-md text-4xl font-black tracking-tight text-white sm:text-5xl">
                Access your cleaning dashboard from one secure login.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-slate-300">
                Choose your role, sign in or create an account, and we'll take you to the right
                dashboard automatically.
              </p>

              <div className="mt-10 grid gap-4">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-cyan-400/15 p-3 text-cyan-200">
                      <BadgeCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-sm font-semibold text-white">Role-aware redirects</h2>
                      <p className="mt-1 text-sm text-slate-300">
                        Customer, cleaner, and admin accounts each go to their own destination.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-emerald-400/15 p-3 text-emerald-200">
                      <BriefcaseBusiness className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-sm font-semibold text-white">Cleaner onboarding</h2>
                      <p className="mt-1 text-sm text-slate-300">
                        Interested in cleaning work? You can apply right from this page.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-10">
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-200 transition hover:text-white"
                >
                  Back to home
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          <div className="bg-[#080e1c] px-6 py-8 sm:px-8 lg:px-10 border-l border-white/[0.05]">
            <div className="mb-8">
              <div className="text-sm font-semibold uppercase tracking-[0.25em] text-cyan-300">
                Welcome back
              </div>
              <h2 className="mt-2 text-3xl font-bold text-white">
                {mode === "login" ? "Sign in to continue" : "Create your account"}
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                {mode === "login"
                  ? `Use the shared login form for ${selectedRoleMeta.label.toLowerCase()} accounts.`
                  : `Create your account as a ${selectedRoleMeta.label.toLowerCase()}.`}
              </p>
            </div>

            <div className="mb-6 space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                {roles.map((role) => {
                  const Icon = role.label === "Customer" ? User : role.label === "Cleaner" ? BriefcaseBusiness : Crown;
                  const active = selectedRole === role.value;

                  return (
                    <label
                      key={role.value}
                      className={`group cursor-pointer rounded-2xl border p-4 transition ${
                        active
                          ? "border-cyan-400/50 bg-cyan-400/10 shadow-lg shadow-cyan-500/10"
                          : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10"
                      }`}
                    >
                      <input
                        type="radio"
                        name="role"
                        value={role.value}
                        checked={active}
                        onChange={(event: ChangeEvent<HTMLInputElement>) =>
                          setSelectedRole(event.target.value as LoginRole)
                        }
                        className="sr-only"
                      />
                      <div className="mb-3 inline-flex rounded-2xl bg-gradient-to-br from-sky-500/20 to-cyan-500/20 p-3 text-white">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="text-sm font-semibold text-white">{role.label}</div>
                      <p className="mt-1 text-xs leading-5 text-slate-400">{role.description}</p>
                    </label>
                  );
                })}
              </div>

              {selectedRole === "cleaner" ? (
                <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-4 text-sm text-emerald-50">
                  <p className="leading-6">
                    Ready to work with us? Start your onboarding now and review the application
                    process before you sign in as a cleaner.
                  </p>
                  <button
                    type="button"
                    onClick={handleCleanerApplicationOpen}
                    className="mt-3 inline-flex items-center gap-2 rounded-full border border-emerald-200/30 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/15"
                  >
                    Apply as Cleaner
                  </button>
                </div>
              ) : null}
            </div>

            {error ? (
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-3">
                <AlertCircle className="h-4 w-4 flex-shrink-0 text-red-400" />
                <p className="text-sm text-red-400">{error}</p>
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "signup" ? (
                <div>
                  <label className="mb-1.5 block text-slate-300" style={{ fontSize: "0.875rem" }}>
                    Full Name
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Maria Santos"
                      value={form.name}
                      onChange={(event) => setForm({ ...form, name: event.target.value })}
                      className="w-full rounded-xl border border-slate-700/80 bg-slate-800/70 px-4 py-3 pl-11 text-white placeholder:text-slate-500 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-sky-500"
                      style={{ fontSize: "0.9rem" }}
                    />
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg text-gray-400">
                      👤
                    </span>
                  </div>
                </div>
              ) : null}

              <div>
                <label className="mb-1.5 block text-slate-300" style={{ fontSize: "0.875rem" }}>
                  Email Address
                </label>
                <div className="relative">
                  <input
                    type="email"
                    placeholder="you@email.com"
                    value={form.email}
                    onChange={(event) => setForm({ ...form, email: event.target.value })}
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-800/70 px-4 py-3 pl-11 text-white placeholder:text-slate-500 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-sky-500"
                    style={{ fontSize: "0.9rem" }}
                  />
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                </div>
              </div>

              {mode === "signup" ? (
                <div>
                  <label className="mb-1.5 block text-slate-300" style={{ fontSize: "0.875rem" }}>
                    Phone Number
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      placeholder="+63 912 345 6789"
                      value={form.phone}
                      onChange={(event) => setForm({ ...form, phone: event.target.value })}
                      className="w-full rounded-xl border border-slate-700/80 bg-slate-800/70 px-4 py-3 pl-11 text-white placeholder:text-slate-500 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-sky-500"
                      style={{ fontSize: "0.9rem" }}
                    />
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  </div>
                </div>
              ) : null}

              <div>
                <label className="mb-1.5 block text-slate-300" style={{ fontSize: "0.875rem" }}>
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    placeholder="••••••••"
                    value={form.password}
                    onChange={(event) => setForm({ ...form, password: event.target.value })}
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-800/70 px-4 py-3 pl-11 pr-11 text-white placeholder:text-slate-500 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-sky-500"
                    style={{ fontSize: "0.9rem" }}
                  />
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {mode === "login" ? (
                <div className="flex justify-end">
                  <a href="#" className="text-sky-500 hover:text-sky-600" style={{ fontSize: "0.8rem" }}>
                    Forgot password?
                  </a>
                </div>
              ) : null}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 py-3.5 text-white shadow-lg shadow-sky-900/40 transition-all hover:from-sky-400 hover:to-blue-500 hover:shadow-sky-800/50 disabled:opacity-50"
                style={{ fontWeight: 600, fontSize: "0.95rem" }}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {mode === "login" ? "Signing In..." : "Creating Account..."}
                  </>
                ) : (
                  <>
                    {mode === "login" ? "Sign In" : "Create Account"}
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="flex items-center gap-3 my-6">
              <div className="h-px flex-1 bg-slate-700" />
              <span className="text-slate-500" style={{ fontSize: "0.8rem" }}>
                or continue with
              </span>
              <div className="h-px flex-1 bg-slate-700" />
            </div>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="flex w-full max-w-sm items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/50 py-3 transition-colors hover:bg-slate-700/80 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span className="text-slate-300" style={{ fontSize: "0.875rem", fontWeight: 500 }}>
                  {loading ? "Signing in..." : "Continue with Google"}
                </span>
              </button>
            </div>

            <p className="mt-6 text-center text-slate-400" style={{ fontSize: "0.875rem" }}>
              {mode === "login" ? "Don't have an account? " : "Already have an account? "}
              <button
                type="button"
                onClick={() => setMode(mode === "login" ? "signup" : "login")}
                className="text-sky-500 hover:text-sky-600"
                style={{ fontWeight: 600 }}
              >
                {mode === "login" ? "Sign Up" : "Sign In"}
              </button>
            </p>
          </div>
        </div>

        <p className="mt-4 text-center text-slate-500" style={{ fontSize: "0.75rem" }}>
          By continuing, you agree to our{" "}
          <a href="#" className="text-sky-500 hover:underline">
            Terms of Service
          </a>{" "}
          and{" "}
          <a href="#" className="text-sky-500 hover:underline">
            Privacy Policy
          </a>
          .
        </p>
      </div>

      <CleanerApplicationPage
        open={showCleanerApplication}
        onClose={handleCleanerApplicationClose}
        initialEmail={form.email}
      />
    </div>
  );
}
