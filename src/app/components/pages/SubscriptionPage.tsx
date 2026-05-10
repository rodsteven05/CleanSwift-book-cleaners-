import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { CheckCircle2, Star, Zap, Crown, ArrowRight, Gift } from "lucide-react";
import { useAuth } from "../AuthContext";

const plans = [
  {
    id: "free",
    name: "Free",
    subtitle: "Pay as you go",
    price: 0,
    period: "",
    priceLabel: "Free",
    icon: "🌟",
    color: "border-gray-200",
    headerBg: "bg-gray-50",
    badge: "",
    IconComp: Star,
    iconColor: "text-gray-400",
    features: [
      { text: "Access to all cleaning services", included: true },
      { text: "Standard booking", included: true },
      { text: "Email support (48h response)", included: true },
      { text: "Basic cleaning checklist", included: true },
      { text: "Discounts on bookings", included: false },
      { text: "Priority booking", included: false },
      { text: "Dedicated cleaner", included: false },
      { text: "24/7 chat support", included: false },
    ],
    cta: "Current Plan",
    ctaStyle: "bg-gray-200 text-gray-500 cursor-default",
  },
  {
    id: "premium",
    name: "Premium",
    subtitle: "For regular cleaners",
    price: 499,
    period: "/month",
    priceLabel: "₱499",
    icon: "💎",
    color: "border-sky-500 ring-2 ring-sky-500",
    headerBg: "bg-gradient-to-br from-sky-500 to-sky-600",
    badge: "Most Popular",
    IconComp: Zap,
    iconColor: "text-sky-500",
    features: [
      { text: "Access to all cleaning services", included: true },
      { text: "Priority booking (same-day slots)", included: true },
      { text: "10% off every booking", included: true },
      { text: "Free rescheduling", included: true },
      { text: "24/7 chat support", included: true },
      { text: "Before-after photo report", included: true },
      { text: "Dedicated cleaner", included: false },
      { text: "Weekly cleaning included", included: false },
    ],
    cta: "Get Premium",
    ctaStyle: "bg-sky-500 hover:bg-sky-600 text-white",
  },
  {
    id: "pro",
    name: "Pro",
    subtitle: "For the ultimate clean home",
    price: 999,
    period: "/month",
    priceLabel: "₱999",
    icon: "👑",
    color: "border-violet-400",
    headerBg: "bg-gradient-to-br from-violet-500 to-purple-600",
    badge: "Best Value",
    IconComp: Crown,
    iconColor: "text-violet-500",
    features: [
      { text: "All Premium features", included: true },
      { text: "Weekly cleaning included", included: true },
      { text: "Dedicated personal cleaner", included: true },
      { text: "20% off extra services", included: true },
      { text: "Priority emergency booking", included: true },
      { text: "Monthly deep clean discount", included: true },
      { text: "Loyalty points 2x multiplier", included: true },
      { text: "VIP phone support", included: true },
    ],
    cta: "Go Pro",
    ctaStyle: "bg-violet-500 hover:bg-violet-600 text-white",
  },
];

const faqs = [
  { q: "Can I cancel my subscription anytime?", a: "Yes, you can cancel your subscription at any time. Your plan remains active until the end of the billing period." },
  { q: "Is there a free trial for Premium or Pro?", a: "Yes! New subscribers get a 7-day free trial for Premium. No credit card required to start." },
  { q: "Can I switch plans?", a: "Absolutely. You can upgrade or downgrade your plan anytime from your profile settings." },
  { q: "Does the weekly cleaning apply to any service?", a: "The Pro plan includes one Basic Cleaning per week. You can upgrade to deep cleaning for an additional discounted fee." },
];

export function SubscriptionPage() {
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const navigate = useNavigate();
  const { isLoggedIn, openAuthModal } = useAuth();

  const handleSubscribe = (plan: typeof plans[0]) => {
    if (plan.id === "free") return;
    
    if (!isLoggedIn) {
      openAuthModal("/subscription");
      return;
    }

    const price = billing === "annual" ? Math.round(plan.price * 0.8 * 12) : plan.price;
    navigate("/payment-method", {
      state: {
        amount: price,
        description: `${plan.name} Plan - ${billing === "annual" ? "Annual" : "Monthly"} Subscription`,
        returnPath: "/subscription"
      }
    });
  };

  const getPrice = (plan: typeof plans[0]) => {
    if (plan.price === 0) return "Free";
    const price = billing === "annual" ? Math.round(plan.price * 0.8) : plan.price;
    return `₱${price.toLocaleString()}`;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="text-center mb-16">
        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 px-5 py-2.5 rounded-full mb-6 shadow-sm">
          <Gift className="w-5 h-5" />
          <span style={{ fontSize: "0.9rem", fontWeight: 700 }}>🎉 7-Day Free Trial • No Credit Card Required</span>
        </div>
        <h1 className="text-gray-800 mb-4" style={{ fontSize: "clamp(2.25rem, 5vw, 3.5rem)", fontWeight: 800, lineHeight: 1.1 }}>
          Choose Your Subscription Plan
        </h1>
        <p className="text-gray-600 max-w-2xl mx-auto mb-6" style={{ fontSize: "1.15rem", lineHeight: 1.7 }}>
          Save up to 20% with our subscription plans. Get priority booking, exclusive discounts, and premium support.
        </p>
        <div className="flex items-center justify-center gap-6 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            <span>Cancel Anytime</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            <span>No Hidden Fees</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            <span>Instant Activation</span>
          </div>
        </div>

        {/* Billing Toggle */}
        <div className="inline-flex items-center bg-gray-100 rounded-xl p-1 mt-6">
          {(["monthly", "annual"] as const).map((b) => (
            <button
              key={b}
              onClick={() => setBilling(b)}
              className={`px-5 py-2.5 rounded-lg capitalize transition-all ${
                billing === b ? "bg-white text-sky-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
              }`}
              style={{ fontSize: "0.9rem", fontWeight: billing === b ? 600 : 400 }}
            >
              {b}
              {b === "annual" && <span className="ml-2 bg-green-100 text-green-600 px-1.5 py-0.5 rounded-full" style={{ fontSize: "0.65rem", fontWeight: 700 }}>–20%</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`bg-white rounded-3xl border-2 ${plan.color} overflow-hidden relative transition-transform hover:-translate-y-1`}
          >
            {plan.badge && (
              <div className="absolute top-4 right-4 bg-sky-500 text-white px-3 py-1 rounded-full z-10" style={{ fontSize: "0.7rem", fontWeight: 700 }}>
                {plan.badge}
              </div>
            )}

            {/* Plan Header */}
            <div className={`${plan.headerBg} p-6 ${plan.id !== "free" ? "text-white" : "text-gray-700"}`}>
              <span className="text-4xl">{plan.icon}</span>
              <h2 className="mt-2" style={{ fontSize: "1.5rem", fontWeight: 800, color: plan.id !== "free" ? "white" : undefined }}>{plan.name}</h2>
              <p className={plan.id !== "free" ? "text-sky-100" : "text-gray-500"} style={{ fontSize: "0.85rem" }}>{plan.subtitle}</p>
              <div className="mt-4">
                <span style={{ fontSize: "2.5rem", fontWeight: 800, color: plan.id !== "free" ? "white" : undefined }}>{getPrice(plan)}</span>
                {plan.period && <span className={plan.id !== "free" ? "text-sky-200" : "text-gray-400"} style={{ fontSize: "0.875rem" }}>{plan.period}</span>}
                {billing === "annual" && plan.price > 0 && (
                  <p className={`mt-1 ${plan.id !== "free" ? "text-sky-200" : "text-gray-400"}`} style={{ fontSize: "0.75rem" }}>
                    Billed ₱{(Math.round(plan.price * 0.8) * 12).toLocaleString()}/year
                  </p>
                )}
              </div>
            </div>

            {/* Features */}
            <div className="p-6">
              <div className="space-y-3 mb-6">
                {plan.features.map((f, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <CheckCircle2 className={`w-4 h-4 flex-shrink-0 mt-0.5 ${f.included ? "text-green-500" : "text-gray-200"}`} />
                    <span className={f.included ? "text-gray-700" : "text-gray-300"} style={{ fontSize: "0.875rem" }}>
                      {f.text}
                    </span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => handleSubscribe(plan)}
                className={`w-full py-3.5 rounded-2xl transition-all flex items-center justify-center gap-2 ${plan.ctaStyle}`}
                style={{ fontWeight: 700, fontSize: "0.95rem" }}
                disabled={plan.id === "free"}
              >
                {plan.cta}
                {plan.id !== "free" && <ArrowRight className="w-4 h-4" />}
              </button>

              {plan.id !== "free" && (
                <p className="text-center text-gray-400 mt-2" style={{ fontSize: "0.75rem" }}>
                  7-day free trial • Cancel anytime
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Comparison Note */}
      <div className="bg-gradient-to-br from-sky-50 to-green-50 rounded-3xl p-8 mb-16">
        <h2 className="text-gray-800 text-center mb-6" style={{ fontSize: "1.5rem", fontWeight: 700 }}>Why Subscribe?</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: "💰", title: "Save Up to 20%", desc: "Premium and Pro members save on every booking." },
            { icon: "⚡", title: "Priority Access", desc: "Get preferred time slots and same-day bookings." },
            { icon: "🧹", title: "Regular Cleaning", desc: "Never schedule again with our automated recurring service." },
            { icon: "🏆", title: "Loyalty Rewards", desc: "Earn 2x points with Pro and redeem for free services." },
          ].map(({ icon, title, desc }) => (
            <div key={title} className="text-center">
              <span className="text-4xl">{icon}</span>
              <h3 className="text-gray-800 mt-3 mb-1" style={{ fontWeight: 700, fontSize: "0.95rem" }}>{title}</h3>
              <p className="text-gray-500" style={{ fontSize: "0.8rem", lineHeight: 1.5 }}>{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ */}
      <div className="max-w-2xl mx-auto">
        <h2 className="text-gray-800 text-center mb-6" style={{ fontSize: "1.5rem", fontWeight: 700 }}>Frequently Asked Questions</h2>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex items-center justify-between p-5 text-left hover:bg-gray-50 transition-colors"
              >
                <span className="text-gray-800" style={{ fontWeight: 600, fontSize: "0.9rem" }}>{faq.q}</span>
                <span className={`text-sky-500 transition-transform ${openFaq === i ? "rotate-180" : ""}`} style={{ fontSize: "1.2rem" }}>
                  ↓
                </span>
              </button>
              {openFaq === i && (
                <div className="px-5 pb-5">
                  <p className="text-gray-500" style={{ fontSize: "0.875rem", lineHeight: 1.7 }}>{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
