import { useState } from "react";
import { useNavigate, useLocation } from "react-router";
import { CreditCard, Wallet, Building2, ChevronRight, CheckCircle2, Shield, ArrowLeft } from "lucide-react";

const paymentMethods = [
  {
    id: "card",
    name: "Credit/Debit Card",
    icon: CreditCard,
    description: "Visa, Mastercard, AMEX",
    color: "bg-sky-50 border-sky-200 text-sky-600",
    popular: true,
  },
  {
    id: "gcash",
    name: "GCash",
    icon: Wallet,
    description: "Pay via GCash wallet",
    color: "bg-blue-50 border-blue-200 text-blue-600",
    popular: true,
  },
  {
    id: "paymaya",
    name: "PayMaya",
    icon: Wallet,
    description: "Pay via PayMaya wallet",
    color: "bg-green-50 border-green-200 text-green-600",
    popular: false,
  },
  {
    id: "bank",
    name: "Bank Transfer",
    icon: Building2,
    description: "Direct bank transfer",
    color: "bg-violet-50 border-violet-200 text-violet-600",
    popular: false,
  },
];

export function PaymentMethodPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { amount, description, returnPath } = location.state || { amount: 0, description: "Payment", returnPath: "/dashboard" };
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [cardDetails, setCardDetails] = useState({ number: "", expiry: "", cvv: "", name: "" });

  const handleProceed = () => {
    if (!selectedMethod) return;
    
    // Simulate payment processing
    setTimeout(() => {
      navigate("/confirmation", { 
        state: { 
          type: "payment",
          amount,
          method: selectedMethod,
          description 
        } 
      });
    }, 1000);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-600 hover:text-sky-600 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span style={{ fontSize: "0.875rem", fontWeight: 500 }}>Back</span>
      </button>

      <div className="mb-8">
        <h1 className="text-gray-800 mb-2" style={{ fontSize: "1.75rem", fontWeight: 700 }}>Choose Payment Method</h1>
        <p className="text-gray-500" style={{ fontSize: "0.9rem" }}>Select how you'd like to pay for {description}</p>
      </div>

      {/* Amount Summary */}
      <div className="bg-gradient-to-r from-sky-500 to-sky-600 rounded-2xl p-6 mb-6 text-white">
        <p className="text-sky-100 mb-1" style={{ fontSize: "0.875rem" }}>Amount to Pay</p>
        <p style={{ fontSize: "2.5rem", fontWeight: 800, lineHeight: 1 }}>₱{amount.toLocaleString()}</p>
        <p className="text-sky-100 mt-2" style={{ fontSize: "0.85rem" }}>{description}</p>
      </div>

      {/* Payment Methods */}
      <div className="space-y-3 mb-6">
        {paymentMethods.map((method) => (
          <button
            key={method.id}
            onClick={() => setSelectedMethod(method.id)}
            className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
              selectedMethod === method.id
                ? "border-sky-500 bg-sky-50 shadow-md"
                : "border-gray-200 hover:border-gray-300 bg-white"
            }`}
          >
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 ${method.color} rounded-xl flex items-center justify-center`}>
                <method.icon className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-gray-800" style={{ fontWeight: 600, fontSize: "1rem" }}>{method.name}</h3>
                  {method.popular && (
                    <span className="bg-green-100 text-green-600 px-2 py-0.5 rounded-full" style={{ fontSize: "0.65rem", fontWeight: 600 }}>
                      POPULAR
                    </span>
                  )}
                </div>
                <p className="text-gray-500" style={{ fontSize: "0.8rem" }}>{method.description}</p>
              </div>
              {selectedMethod === method.id && (
                <CheckCircle2 className="w-6 h-6 text-sky-500" />
              )}
            </div>
          </button>
        ))}
      </div>

      {/* Card Details Form (shown when card is selected) */}
      {selectedMethod === "card" && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6">
          <h3 className="text-gray-800 mb-4" style={{ fontWeight: 600, fontSize: "1rem" }}>Card Details</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-gray-700 mb-1.5" style={{ fontSize: "0.875rem", fontWeight: 600 }}>Card Number</label>
              <input
                type="text"
                placeholder="1234 5678 9012 3456"
                value={cardDetails.number}
                onChange={(e) => setCardDetails({ ...cardDetails, number: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent"
                maxLength={19}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 mb-1.5" style={{ fontSize: "0.875rem", fontWeight: 600 }}>Expiry Date</label>
                <input
                  type="text"
                  placeholder="MM/YY"
                  value={cardDetails.expiry}
                  onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent"
                  maxLength={5}
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-1.5" style={{ fontSize: "0.875rem", fontWeight: 600 }}>CVV</label>
                <input
                  type="text"
                  placeholder="123"
                  value={cardDetails.cvv}
                  onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent"
                  maxLength={4}
                />
              </div>
            </div>
            <div>
              <label className="block text-gray-700 mb-1.5" style={{ fontSize: "0.875rem", fontWeight: 600 }}>Cardholder Name</label>
              <input
                type="text"
                placeholder="JUAN DELA CRUZ"
                value={cardDetails.name}
                onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent"
              />
            </div>
          </div>
        </div>
      )}

      {/* Security Notice */}
      <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 flex items-start gap-3">
        <Shield className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-green-800" style={{ fontSize: "0.875rem", fontWeight: 600 }}>Secure Payment</p>
          <p className="text-green-700" style={{ fontSize: "0.8rem" }}>Your payment information is encrypted and secure. We never store your card details.</p>
        </div>
      </div>

      {/* Proceed Button */}
      <button
        onClick={handleProceed}
        disabled={!selectedMethod}
        className={`w-full flex items-center justify-center gap-2 py-4 rounded-xl transition-all ${
          selectedMethod
            ? "bg-sky-500 hover:bg-sky-600 text-white shadow-lg"
            : "bg-gray-200 text-gray-400 cursor-not-allowed"
        }`}
        style={{ fontWeight: 600, fontSize: "1rem" }}
      >
        Proceed to Pay ₱{amount.toLocaleString()}
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}
