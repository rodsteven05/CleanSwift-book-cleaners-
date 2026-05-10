import { X, LogIn, UserPlus, Lock } from "lucide-react";
import { useNavigate } from "react-router";
import { useAuth } from "./AuthContext";

export function AuthModal() {
  const { authModalOpen, closeAuthModal, pendingRedirect } = useAuth();
  const navigate = useNavigate();

  if (!authModalOpen) return null;

  const handleLogin = () => {
    closeAuthModal();
    navigate("/login", { state: { from: pendingRedirect, mode: "login" } });
  };

  const handleSignUp = () => {
    closeAuthModal();
    navigate("/login", { state: { from: pendingRedirect, mode: "signup" } });
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center px-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        style={{ backdropFilter: "blur(4px)" }}
        onClick={closeAuthModal}
      />

      {/* Modal Card */}
      <div
        className="relative bg-white rounded-3xl shadow-2xl p-8 w-full max-w-sm"
        style={{ animation: "modalIn 0.2s ease-out" }}
      >
        <button
          onClick={closeAuthModal}
          className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-sky-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8 text-sky-500" />
          </div>
          <h2 className="text-gray-800 mb-2" style={{ fontSize: "1.25rem", fontWeight: 700 }}>
            Login Required
          </h2>
          <p className="text-gray-500" style={{ fontSize: "0.9rem", lineHeight: 1.6 }}>
            Please log in first to book a cleaning service.
          </p>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleLogin}
            className="w-full flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-600 text-white py-3.5 rounded-xl transition-colors"
            style={{ fontWeight: 600, fontSize: "0.95rem" }}
          >
            <LogIn className="w-4 h-4" />
            Log In
          </button>
          <button
            onClick={handleSignUp}
            className="w-full flex items-center justify-center gap-2 border-2 border-sky-500 text-sky-600 hover:bg-sky-50 py-3.5 rounded-xl transition-colors"
            style={{ fontWeight: 600, fontSize: "0.95rem" }}
          >
            <UserPlus className="w-4 h-4" />
            Sign Up
          </button>
        </div>

        <p className="text-center text-gray-400 mt-4" style={{ fontSize: "0.75rem" }}>
          It's free and takes less than a minute.
        </p>
      </div>

      <style>{`
        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.95) translateY(8px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  );
}
