import { useState, useEffect } from "react";
import { Camera, MapPin, CreditCard, Settings, Star, ChevronRight, Edit3, Shield } from "lucide-react";
import { doc, onSnapshot, updateDoc, collection, query, where, Timestamp } from "firebase/firestore";
import { db, auth } from "../../../firebase";
import { useAuth } from "../AuthContext";

const savedAddresses = [
  { label: "🏠 Home", address: "123 Emerald Ave, Pasig City", default: true },
  { label: "🏢 Office", address: "456 Ayala Ave, Makati City", default: false },
];

const paymentMethods = [
  { icon: "💙", label: "GCash", detail: "+63 912 345 6789", default: true },
  { icon: "💳", label: "Visa Card", detail: "•••• •••• •••• 4242", default: false },
];

const tabs = ["Profile", "Addresses", "Payments", "History", "Settings"];

type FirestoreBooking = {
  id: string;
  serviceType?: string;
  dateTime?: Timestamp | string | null;
  status?: string;
  totalAmount?: number;
  cleanerRating?: number;
  rating?: number;
};

function formatBookingDate(dateTime: Timestamp | string | null | undefined): string {
  if (!dateTime) return "—";
  const date = dateTime instanceof Timestamp ? dateTime.toDate() : new Date(dateTime as string);
  if (isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function formatAmount(amount: number | undefined): string {
  if (amount == null) return "—";
  return `₱${amount.toLocaleString()}`;
}

export function ProfilePage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("Profile");
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [originalForm, setOriginalForm] = useState({ name: "", email: "", phone: "" });
  const [bookings, setBookings] = useState<FirestoreBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const uid = user?.uid;

  useEffect(() => {
    if (!uid) {
      setLoading(false);
      return;
    }
    const userRef = doc(db, "users", uid);
    const unsubscribe = onSnapshot(userRef, (snap) => {
      const data = snap.exists() ? snap.data() : {};
      const name = data.name || data.displayName || user?.name || "";
      const email = data.email || user?.email || "";
      const phone = data.phone || "";
      const next = { name, email, phone };
      setForm(next);
      setOriginalForm(next);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [uid]);

  useEffect(() => {
    if (!uid) return;
    const q = query(collection(db, "bookings"), where("customerId", "==", uid));
    const unsubscribe = onSnapshot(q, (snap) => {
      setBookings(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FirestoreBooking, "id">) })));
    });
    return () => unsubscribe();
  }, [uid]);

  const bookingCount = bookings.length;
  const ratingsGiven = bookings.map((b) => b.cleanerRating ?? b.rating ?? 0).filter((r) => r > 0);
  const avgRating = ratingsGiven.length > 0 ? (ratingsGiven.reduce((a, b) => a + b, 0) / ratingsGiven.length).toFixed(1) : "—";

  const memberSince = (() => {
    const t = auth.currentUser?.metadata.creationTime;
    if (!t) return "—";
    const d = new Date(t);
    return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
  })();

  const avatarInitial = (form.name || user?.name || "?")[0]?.toUpperCase() ?? "?";

  const handleSave = async () => {
    if (!uid) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, "users", uid), { name: form.name, phone: form.phone });
      setEditing(false);
    } catch {
      // silent
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="max-w-3xl mx-auto px-4 py-16 text-center text-gray-400">Loading profile...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      {/* Profile Header */}
      <div className="bg-gradient-to-br from-sky-500 to-sky-600 rounded-3xl p-6 text-white mb-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-10 translate-x-10" />
        <div className="flex items-start gap-5 relative z-10">
          <div className="relative">
            <div className="w-20 h-20 bg-white/30 rounded-2xl flex items-center justify-center" style={{ fontSize: "2.5rem", fontWeight: 700, color: "white" }}>
              {avatarInitial}
            </div>
            <button className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-400 hover:bg-green-500 rounded-full flex items-center justify-center border-2 border-white shadow-md transition-colors">
              <Camera className="w-4 h-4 text-white" />
            </button>
          </div>
          <div className="flex-1">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-white" style={{ fontSize: "1.3rem", fontWeight: 700 }}>{form.name}</h2>
                <p className="text-sky-200" style={{ fontSize: "0.875rem" }}>{form.email}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="bg-white/20 px-3 py-1 rounded-full text-yellow-200" style={{ fontSize: "0.7rem", fontWeight: 600 }}>
                    ⭐ Premium Member
                  </span>
                  <span className="bg-white/20 px-3 py-1 rounded-full" style={{ fontSize: "0.7rem", fontWeight: 600 }}>
                    1,330 pts
                  </span>
                </div>
              </div>
              <button
                onClick={() => setEditing(!editing)}
                className="bg-white/20 hover:bg-white/30 p-2.5 rounded-xl transition-colors"
              >
                <Edit3 className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mt-5 pt-5 border-t border-white/20">
          {[
            { label: "Bookings", value: String(bookingCount) },
            { label: "Avg Rating Given", value: avgRating === "—" ? "—" : `${avgRating}★` },
            { label: "Since", value: memberSince },
          ].map(({ label, value }) => (
            <div key={label} className="text-center">
              <p className="text-white" style={{ fontWeight: 700, fontSize: "1.2rem" }}>{value}</p>
              <p className="text-sky-200" style={{ fontSize: "0.7rem" }}>{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-white rounded-2xl shadow-sm p-1.5 mb-6 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2.5 px-3 rounded-xl whitespace-nowrap transition-all ${
              activeTab === tab
                ? "bg-sky-500 text-white shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
            style={{ fontSize: "0.8rem", fontWeight: activeTab === tab ? 600 : 400, minWidth: "70px" }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "Profile" && (
        <div className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
          <h3 className="text-gray-800" style={{ fontWeight: 700, fontSize: "1rem" }}>Personal Information</h3>
          {[
            { label: "Full Name", key: "name", type: "text", placeholder: "Your full name" },
            { label: "Email Address", key: "email", type: "email", placeholder: "your@email.com" },
            { label: "Phone Number", key: "phone", type: "tel", placeholder: "+63 9XX XXX XXXX" },
          ].map(({ label, key, type, placeholder }) => (
            <div key={key}>
              <label className="block text-gray-600 mb-1.5" style={{ fontSize: "0.8rem" }}>{label}</label>
              <input
                type={type}
                value={form[key as keyof typeof form]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                disabled={!editing}
                placeholder={placeholder}
                className={`w-full border rounded-xl px-4 py-3 transition-colors focus:outline-none focus:ring-2 focus:ring-sky-400 ${
                  editing ? "border-sky-200 bg-white" : "border-gray-100 bg-gray-50 text-gray-700"
                }`}
                style={{ fontSize: "0.9rem" }}
              />
            </div>
          ))}
          {editing && (
            <div className="flex gap-3 pt-2">
              <button onClick={() => { setForm(originalForm); setEditing(false); }} className="flex-1 border border-gray-200 text-gray-600 py-3 rounded-xl hover:bg-gray-50 transition-colors" style={{ fontWeight: 600 }}>
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving} className="flex-1 bg-sky-500 hover:bg-sky-600 disabled:opacity-60 text-white py-3 rounded-xl transition-colors" style={{ fontWeight: 600 }}>
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === "Addresses" && (
        <div className="space-y-4">
          {savedAddresses.map((addr, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm p-5 flex items-start justify-between">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-sky-50 rounded-xl flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-sky-500" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-gray-800" style={{ fontWeight: 600, fontSize: "0.9rem" }}>{addr.label}</p>
                    {addr.default && <span className="bg-green-100 text-green-600 px-2 py-0.5 rounded-full" style={{ fontSize: "0.65rem", fontWeight: 600 }}>Default</span>}
                  </div>
                  <p className="text-gray-500 mt-0.5" style={{ fontSize: "0.8rem" }}>{addr.address}</p>
                </div>
              </div>
              <button className="text-gray-400 hover:text-sky-500">
                <Edit3 className="w-4 h-4" />
              </button>
            </div>
          ))}
          <button className="w-full border-2 border-dashed border-sky-200 text-sky-500 py-4 rounded-2xl hover:bg-sky-50 transition-colors" style={{ fontWeight: 600 }}>
            + Add New Address
          </button>
        </div>
      )}

      {activeTab === "Payments" && (
        <div className="space-y-4">
          {paymentMethods.map((pm, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{pm.icon}</span>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-gray-800" style={{ fontWeight: 600, fontSize: "0.9rem" }}>{pm.label}</p>
                    {pm.default && <span className="bg-green-100 text-green-600 px-2 py-0.5 rounded-full" style={{ fontSize: "0.65rem", fontWeight: 600 }}>Default</span>}
                  </div>
                  <p className="text-gray-400" style={{ fontSize: "0.8rem" }}>{pm.detail}</p>
                </div>
              </div>
              <button className="text-red-400 hover:text-red-500" style={{ fontSize: "0.8rem" }}>Remove</button>
            </div>
          ))}
          <button className="w-full border-2 border-dashed border-sky-200 text-sky-500 py-4 rounded-2xl hover:bg-sky-50 transition-colors" style={{ fontWeight: 600 }}>
            + Add Payment Method
          </button>
        </div>
      )}

      {activeTab === "History" && (
        <div className="space-y-4">
          {bookings.length === 0 && (
            <div className="bg-white rounded-2xl shadow-sm p-8 text-center text-gray-400" style={{ fontSize: "0.9rem" }}>No bookings yet.</div>
          )}
          {bookings.map((b) => {
            const rating = b.cleanerRating ?? b.rating ?? 0;
            const statusLabel = b.status ? b.status.charAt(0).toUpperCase() + b.status.slice(1) : "—";
            const isCompleted = b.status === "completed";
            const isCancelled = b.status === "cancelled" || b.status === "rejected";
            return (
              <div key={b.id} className="bg-white rounded-2xl shadow-sm p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-gray-700" style={{ fontWeight: 600, fontSize: "0.9rem" }}>{b.serviceType || "Cleaning Service"}</p>
                    <p className="text-gray-400" style={{ fontSize: "0.8rem" }}>{formatBookingDate(b.dateTime)} • #{b.id.slice(0, 8).toUpperCase()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sky-600" style={{ fontWeight: 700 }}>{formatAmount(b.totalAmount)}</p>
                    <span
                      className={`px-2 py-0.5 rounded-full ${
                        isCompleted ? "bg-green-100 text-green-600" :
                        isCancelled ? "bg-red-100 text-red-500" :
                        "bg-yellow-100 text-yellow-600"
                      }`}
                      style={{ fontSize: "0.7rem", fontWeight: 600 }}
                    >
                      {statusLabel}
                    </span>
                  </div>
                </div>
                {rating > 0 && (
                  <div className="flex items-center gap-1">
                    <span className="text-gray-400" style={{ fontSize: "0.75rem" }}>Your rating:</span>
                    {[...Array(rating)].map((_, j) => <Star key={j} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />)}
                  </div>
                )}
                {isCompleted && (
                  <button className="mt-2 text-sky-500 hover:text-sky-600" style={{ fontSize: "0.8rem", fontWeight: 500 }}>
                    Book Again →
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {activeTab === "Settings" && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            {[
              { icon: Shield, label: "Privacy & Security", desc: "Manage your account security", color: "text-sky-500 bg-sky-50" },
              { icon: Settings, label: "Preferences", desc: "Notifications, language, theme", color: "text-violet-500 bg-violet-50" },
              { icon: CreditCard, label: "Billing", desc: "Invoices and receipts", color: "text-green-500 bg-green-50" },
            ].map(({ icon: Icon, label, desc, color }, i) => (
              <button key={i} className="w-full flex items-center gap-4 p-5 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0">
                <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 text-left">
                  <p className="text-gray-800" style={{ fontWeight: 600, fontSize: "0.9rem" }}>{label}</p>
                  <p className="text-gray-400" style={{ fontSize: "0.75rem" }}>{desc}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </button>
            ))}
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-5">
            <h4 className="text-gray-700 mb-3" style={{ fontWeight: 600, fontSize: "0.9rem" }}>Notification Preferences</h4>
            {[
              { label: "Booking updates", enabled: true },
              { label: "Promotions & offers", enabled: true },
              { label: "Cleaner tracking", enabled: true },
              { label: "Newsletter", enabled: false },
            ].map((n, i) => (
              <div key={i} className="flex items-center justify-between py-2">
                <span className="text-gray-600" style={{ fontSize: "0.875rem" }}>{n.label}</span>
                <div className={`w-11 h-6 rounded-full relative cursor-pointer ${n.enabled ? "bg-sky-500" : "bg-gray-200"}`}>
                  <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${n.enabled ? "translate-x-6" : "translate-x-1"}`} />
                </div>
              </div>
            ))}
          </div>

         
        </div>
      )}
    </div>
  );
}
