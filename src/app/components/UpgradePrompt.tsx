import { Crown, X, ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router";

interface UpgradePromptProps {
  feature: string;
  description: string;
  requiredPlan?: "Premium" | "Pro";
  onClose?: () => void;
}

export function UpgradePrompt({ feature, description, requiredPlan = "Premium", onClose }: UpgradePromptProps) {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center px-4 bg-black/50 backdrop-blur-sm">
      <div className="relative bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md">
        {onClose && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Crown className="w-8 h-8 text-yellow-300" />
          </div>
          <h2 className="text-gray-800 mb-2" style={{ fontSize: "1.5rem", fontWeight: 700 }}>
            Upgrade to {requiredPlan}
          </h2>
          <p className="text-gray-500" style={{ fontSize: "0.9rem", lineHeight: 1.6 }}>
            Unlock <span className="font-semibold text-gray-700">{feature}</span> and more premium features
          </p>
        </div>

        <div className="bg-gradient-to-br from-violet-50 to-purple-50 rounded-2xl p-5 mb-6">
          <div className="flex items-start gap-3 mb-4">
            <Sparkles className="w-5 h-5 text-violet-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-gray-700" style={{ fontSize: "0.875rem", fontWeight: 600 }}>What you'll get:</p>
              <p className="text-gray-600 mt-1" style={{ fontSize: "0.85rem", lineHeight: 1.6 }}>
                {description}
              </p>
            </div>
          </div>
          
          <div className="space-y-2">
            {requiredPlan === "Premium" ? (
              <>
                <div className="flex items-center gap-2 text-gray-700" style={{ fontSize: "0.8rem" }}>
                  <div className="w-1.5 h-1.5 bg-violet-500 rounded-full" />
                  10% off every booking
                </div>
                <div className="flex items-center gap-2 text-gray-700" style={{ fontSize: "0.8rem" }}>
                  <div className="w-1.5 h-1.5 bg-violet-500 rounded-full" />
                  Priority same-day booking
                </div>
                <div className="flex items-center gap-2 text-gray-700" style={{ fontSize: "0.8rem" }}>
                  <div className="w-1.5 h-1.5 bg-violet-500 rounded-full" />
                  24/7 chat support
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 text-gray-700" style={{ fontSize: "0.8rem" }}>
                  <div className="w-1.5 h-1.5 bg-violet-500 rounded-full" />
                  All Premium features
                </div>
                <div className="flex items-center gap-2 text-gray-700" style={{ fontSize: "0.8rem" }}>
                  <div className="w-1.5 h-1.5 bg-violet-500 rounded-full" />
                  Weekly cleaning included
                </div>
                <div className="flex items-center gap-2 text-gray-700" style={{ fontSize: "0.8rem" }}>
                  <div className="w-1.5 h-1.5 bg-violet-500 rounded-full" />
                  Dedicated personal cleaner
                </div>
              </>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <Link
            to="/subscription"
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white py-3.5 rounded-xl transition-all shadow-lg"
            style={{ fontWeight: 600, fontSize: "0.95rem" }}
          >
            Upgrade Now
            <ArrowRight className="w-4 h-4" />
          </Link>
          {onClose && (
            <button
              onClick={onClose}
              className="w-full text-gray-500 hover:text-gray-700 py-2 transition-colors"
              style={{ fontSize: "0.875rem", fontWeight: 500 }}
            >
              Maybe Later
            </button>
          )}
        </div>

        <p className="text-center text-gray-400 mt-4" style={{ fontSize: "0.75rem" }}>
          7-day free trial • Cancel anytime
        </p>
      </div>
    </div>
  );
}
