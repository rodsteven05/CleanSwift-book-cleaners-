import { useState } from "react";
import { useNavigate, useLocation } from "react-router";
import { doc, getFirestore, updateDoc, serverTimestamp } from "firebase/firestore";
import { Shield, CheckCircle2, CreditCard, ChevronLeft, Lock } from "lucide-react";
import { app } from "../../../firebase";

const paymentMethods = [
  { id: "gcash", label: "GCash", icon: "💙", desc: "Pay with your GCash wallet" },
  { id: "card", label: "Credit / Debit Card", icon: "💳", desc: "Visa, Mastercard, JCB" },
  { id: "cash", label: "Cash on Service", icon: "💵", desc: "Pay directly to cleaner" },
];

const db = getFirestore(app);

export function PaymentPage() {
  const [method, setMethod] = useState("gcash");
  const [cardNum, setCardNum] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [gcashRef, setGcashRef] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { bookingId } = (location.state as { bookingId?: string } | null) ?? {};

  const formatCard = (val: string) => {
    const nums = val.replace(/\D/g, "").slice(0, 16);
    return nums.replace(/(.{4})/g, "$1 ").trim();
  };

  const handlePay = async () => {
    if (method === "gcash" && !gcashRef.trim()) {
      setError("Please enter your GCash reference number.");
      return;
    }
    if (method === "card") {
      if (cardNum.replace(/\s/g, "").length < 16) { setError("Please enter a valid 16-digit card number."); return; }
      if (expiry.length < 5) { setError("Please enter a valid expiry date (MM/YY)."); return; }
      if (!cvv) { setError("Please enter the CVV."); return; }
    }
    setError("");
    setLoading(true);
    try {
      if (bookingId && !bookingId.startsWith("temp-")) {
        await updateDoc(doc(db, "bookings", bookingId), {
          paymentMethod: method,
          paymentStatus: method === "cash" ? "pay_on_service" : "paid",
          ...(method === "gcash" ? { gcashReference: gcashRef.trim() } : {}),
          ...(method === "card" ? { cardLast4: cardNum.replace(/\s/g, "").slice(-4) } : {}),
          updatedAt: serverTimestamp(),
        });
      }
      navigate("/confirmation", { state: location.state });
    } catch {
      setError("Payment could not be saved. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-sky-600 mb-6 transition-colors">
        <ChevronLeft className="w-4 h-4" />
        <span style={{ fontSize: "0.875rem" }}>Back</span>
      </button>

      <h1 className="text-gray-800 mb-6" style={{ fontSize: "1.75rem", fontWeight: 700 }}>Payment</h1>

      {/* Order Summary */}
      <div className="bg-white rounded-2xl shadow-sm p-5 mb-6">
        <h2 className="text-gray-800 mb-4" style={{ fontWeight: 700, fontSize: "1rem" }}>Order Summary</h2>
        <div className="space-y-2">
          {[
            { label: "Basic Cleaning (1 bedroom)", value: "₱799" },
            { label: "Service fee", value: "₱50" },
            { label: "Loyalty discount", value: "–₱0" },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between py-1">
              <span className="text-gray-500" style={{ fontSize: "0.875rem" }}>{label}</span>
              <span className="text-gray-700" style={{ fontSize: "0.875rem" }}>{value}</span>
            </div>
          ))}
          <div className="border-t border-gray-100 pt-3 mt-1 flex justify-between">
            <span className="text-gray-800" style={{ fontWeight: 700 }}>Total</span>
            <span className="text-sky-600" style={{ fontWeight: 800, fontSize: "1.3rem" }}>₱849</span>
          </div>
        </div>

        {/* Promo code */}
        <div className="mt-4 flex gap-2">
          <input
            type="text"
            placeholder="Promo code"
            className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-400 bg-gray-50"
            style={{ fontSize: "0.875rem" }}
          />
          <button className="bg-sky-500 hover:bg-sky-600 text-white px-4 py-2.5 rounded-xl transition-colors" style={{ fontWeight: 600, fontSize: "0.875rem" }}>
            Apply
          </button>
        </div>
      </div>

      {/* Payment Methods */}
      <div className="bg-white rounded-2xl shadow-sm p-5 mb-6">
        <h2 className="text-gray-800 mb-4" style={{ fontWeight: 700, fontSize: "1rem" }}>Payment Method</h2>
        <div className="space-y-3 mb-5">
          {paymentMethods.map((pm) => (
            <button
              key={pm.id}
              onClick={() => setMethod(pm.id)}
              className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-left ${
                method === pm.id
                  ? "border-sky-500 bg-sky-50"
                  : "border-gray-100 hover:border-gray-200"
              }`}
            >
              <span className="text-3xl">{pm.icon}</span>
              <div className="flex-1">
                <p className="text-gray-800" style={{ fontWeight: 600, fontSize: "0.9rem" }}>{pm.label}</p>
                <p className="text-gray-400" style={{ fontSize: "0.8rem" }}>{pm.desc}</p>
              </div>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                method === pm.id ? "border-sky-500 bg-sky-500" : "border-gray-300"
              }`}>
                {method === pm.id && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
              </div>
            </button>
          ))}
        </div>

        {/* GCash */}
        {method === "gcash" && (
          <div className="border-t border-gray-100 pt-5">
            <label className="block text-gray-700 mb-2" style={{ fontSize: "0.875rem", fontWeight: 600 }}>GCash Reference Number</label>
            <input
              type="text"
              placeholder="Enter GCash reference number"
              value={gcashRef}
              onChange={(e) => setGcashRef(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-sky-400 bg-gray-50 mb-3"
              style={{ fontSize: "0.9rem" }}
            />
            <div className="bg-blue-50 rounded-xl p-4 flex items-start gap-3">
              <span className="text-2xl">💙</span>
              <div>
                <p className="text-blue-700" style={{ fontWeight: 600, fontSize: "0.875rem" }}>Pay with GCash</p>
                <p className="text-blue-500" style={{ fontSize: "0.8rem" }}>Send payment to our GCash number then enter your reference number above.</p>
              </div>
            </div>
          </div>
        )}

        {/* Card */}
        {method === "card" && (
          <div className="border-t border-gray-100 pt-5 space-y-4">
            <div>
              <label className="block text-gray-700 mb-2" style={{ fontSize: "0.875rem", fontWeight: 600 }}>Card Number</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="1234 5678 9012 3456"
                  value={cardNum}
                  onChange={(e) => setCardNum(formatCard(e.target.value))}
                  maxLength={19}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 pl-11 focus:outline-none focus:ring-2 focus:ring-sky-400 bg-gray-50"
                  style={{ fontSize: "0.9rem" }}
                />
                <CreditCard className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 mb-2" style={{ fontSize: "0.875rem", fontWeight: 600 }}>Expiry Date</label>
                <input
                  type="text"
                  placeholder="MM/YY"
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value.replace(/[^0-9/]/g, "").slice(0, 5))}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-sky-400 bg-gray-50"
                  style={{ fontSize: "0.9rem" }}
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-2" style={{ fontSize: "0.875rem", fontWeight: 600 }}>CVV</label>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="•••"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.slice(0, 4))}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-10 focus:outline-none focus:ring-2 focus:ring-sky-400 bg-gray-50"
                    style={{ fontSize: "0.9rem" }}
                  />
                  <Lock className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                </div>
              </div>
            </div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 rounded accent-sky-500" />
              <span className="text-gray-600" style={{ fontSize: "0.875rem" }}>Save card for future payments</span>
            </label>
          </div>
        )}

        {/* Cash */}
        {method === "cash" && (
          <div className="border-t border-gray-100 pt-5">
            <div className="bg-green-50 rounded-xl p-4 flex items-start gap-3">
              <span className="text-2xl">💵</span>
              <div>
                <p className="text-green-700" style={{ fontWeight: 600, fontSize: "0.875rem" }}>Cash on Service</p>
                <p className="text-green-600" style={{ fontSize: "0.8rem" }}>Please prepare exact change of ₱849. Hand it to your cleaner upon arrival.</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-red-600" style={{ fontSize: "0.875rem" }}>
          {error}
        </div>
      )}

      {/* Security Note */}
      <div className="flex items-center gap-3 mb-6 px-2">
        <Shield className="w-5 h-5 text-green-500 flex-shrink-0" />
        <p className="text-gray-500" style={{ fontSize: "0.8rem" }}>
          Your payment is secured with 256-bit SSL encryption. We never store your card details.
        </p>
      </div>

      {/* Pay Button */}
      <button
        onClick={handlePay}
        disabled={loading}
        className={`w-full flex items-center justify-center gap-3 py-4 rounded-2xl transition-all ${
          loading
            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
            : "bg-sky-500 hover:bg-sky-600 text-white hover:shadow-lg hover:-translate-y-0.5"
        }`}
        style={{ fontWeight: 700, fontSize: "1.1rem" }}
      >
        {loading ? (
          <>
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <Lock className="w-5 h-5" />
            Pay ₱849 Securely
          </>
        )}
      </button>

      <p className="text-center text-gray-400 mt-3" style={{ fontSize: "0.75rem" }}>
        By completing payment, you agree to our <a href="#" className="text-sky-500">Terms of Service</a>
      </p>
    </div>
  );
}
