import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import { addDoc, collection, getDocs, getFirestore, serverTimestamp } from "firebase/firestore";
import { CheckCircle2, ChevronRight, ChevronLeft, CreditCard } from "lucide-react";
import { useAuth } from "../AuthContext";
import { app, auth } from "../../../firebase";
import { AddressMapPicker } from "../booking/AddressMapPicker";

const db = getFirestore(app);

const services = [
  { id: "basic", title: "Basic Cleaning", price: 799, duration: "2–3 hrs", icon: "🧹" },
  { id: "deep", title: "Deep Cleaning", price: 1499, duration: "4–6 hrs", icon: "✨" },
  { id: "moveinout", title: "Move-in/Move-out", price: 2299, duration: "5–8 hrs", icon: "📦" },
  { id: "office", title: "Office Cleaning", price: 1999, duration: "3–5 hrs", icon: "🏢" },
];

const timeSlots = ["8:00 AM", "10:00 AM", "12:00 PM", "2:00 PM", "4:00 PM", "6:00 PM"];
const stepLabels = ["Service", "Date & Time", "Address", "Review"];

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

type AddressDetails = {
  fullAddress: string;
  street: string;
  barangay: string;
  city: string;
  province: string;
  zipCode: string;
  latitude: number;
  longitude: number;
  notes?: string;
};

type CleanerRecord = {
  id: string;
  name?: string;
  fullName?: string;
  email?: string;
  status?: string;
  isAvailable?: boolean;
  rating?: number;
};

function parseTimeSlot(dateDay: number, slot: string, yr: number, monthIdx: number) {
  const [timePart, meridiem] = slot.split(" ");
  const [hourText, minuteText] = timePart.split(":");
  let hour = Number(hourText);
  const minute = Number(minuteText);

  if (meridiem === "PM" && hour !== 12) {
    hour += 12;
  }
  if (meridiem === "AM" && hour === 12) {
    hour = 0;
  }

  return new Date(yr, monthIdx, dateDay, hour, minute, 0, 0);
}

function formatAddress(address: AddressDetails) {
  return [address.fullAddress, address.city, address.province, address.zipCode].filter(Boolean).join(", ");
}

export function BookingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const now = new Date();
  const year = now.getFullYear();
  const monthIdx = now.getMonth();
  const monthName = MONTH_NAMES[monthIdx];
  const today = now.getDate();
  const daysInMonth = Array.from(
    { length: new Date(year, monthIdx + 1, 0).getDate() },
    (_, i) => i + 1
  );

  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState("basic");
  const [selectedDate, setSelectedDate] = useState<number | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [recurring, setRecurring] = useState(false);
  const [address, setAddress] = useState<AddressDetails>({
    fullAddress: "",
    street: "",
    barangay: "",
    city: "",
    province: "",
    zipCode: "",
    latitude: 14.5995,
    longitude: 120.9842,
    notes: "",
  });
  const [addressValid, setAddressValid] = useState(false);
  const [availableCleaners, setAvailableCleaners] = useState<CleanerRecord[]>([]);
  const [selectedCleanerId, setSelectedCleanerId] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const svc = services.find((service) => service.id === selectedService) ?? services[0];

  useEffect(() => {
    const loadAvailableCleaners = async () => {
      try {
        const snapshot = await getDocs(collection(db, "cleaners"));
        const nextCleaners = snapshot.docs
          .map((docSnap) => ({
            id: docSnap.id,
            ...(docSnap.data() as Omit<CleanerRecord, "id">),
          }))
          .filter((cleaner) => cleaner.status === "approved" && cleaner.isAvailable === true);

        setAvailableCleaners(nextCleaners);
      } catch (listenerError) {
        console.error("Failed to load available cleaners:", listenerError);
      }
    };

    void loadAvailableCleaners();
  }, []);

  const selectedCleaner = availableCleaners.find((cleaner) => cleaner.id === selectedCleanerId) ?? null;

  const canNext = () => {
    if (step === 1) return !!selectedService;
    if (step === 2) return !!selectedDate && !!selectedTime;
    if (step === 3) return addressValid && !!address.street && !!address.city;
    return true;
  };

  const addressSummary = useMemo(() => formatAddress(address), [address]);

  const handleConfirm = async () => {
    if (!selectedDate || !selectedTime || !address.street || !address.city) {
      setError("Please complete your booking details before continuing.");
      return;
    }

    setSubmitting(true);
    setError("");

    const bookingDateTime = parseTimeSlot(selectedDate, selectedTime, year, monthIdx);
    const locationAddress = addressSummary;
    const totalAmount = svc.price + 50 - (recurring ? Math.round(svc.price * 0.1) : 0);
    const firebaseUser = auth.currentUser;

    if (!firebaseUser) {
      setSubmitting(false);
      setError("Please sign in again before saving your booking.");
      return;
    }

    try {
      const bookingPayload = {
        customerId: firebaseUser.uid,
        customerName: user?.name || firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "Guest Customer",
        customerEmail: firebaseUser.email || user?.email || "",
        serviceType: svc.title,
        serviceId: svc.id,
        servicePrice: svc.price,
        totalAmount,
        duration: svc.duration,
        recurring,
        dateTime: bookingDateTime.toISOString(),
        locationAddress,
        location: locationAddress,
        coordinates: {
          lat: address.latitude,
          lng: address.longitude,
        },
        status: selectedCleaner ? ("assigned" as const) : ("pending" as const),
        cleanerId: selectedCleaner?.id ?? null,
        assignedCleanerId: selectedCleaner?.id ?? null,
        assignedCleanerName: selectedCleaner?.fullName || selectedCleaner?.name || null,
        assignedCleanerEmail: selectedCleaner?.email || null,
        selectedCleanerId: selectedCleaner?.id ?? null,
        selectedCleanerName: selectedCleaner?.fullName || selectedCleaner?.name || null,
        selectedCleanerEmail: selectedCleaner?.email || null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const bookingDoc = await addDoc(collection(db, "bookings"), bookingPayload);

      navigate("/payment", {
        state: {
          bookingId: bookingDoc.id,
          booking: bookingPayload,
        },
      });
    } catch (bookingError) {
      console.error("Failed to save booking:", bookingError);
      const message =
        bookingError instanceof Error
          ? bookingError.message
          : typeof bookingError === "string"
            ? bookingError
            : "Unknown booking save error";

      navigate("/payment", {
        state: {
          bookingId: `temp-${Date.now()}`,
          booking: {
            customerId: firebaseUser.uid,
            customerName: user?.name || firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "Guest Customer",
            customerEmail: firebaseUser.email || user?.email || "",
            serviceType: svc.title,
            serviceId: svc.id,
            servicePrice: svc.price,
            totalAmount,
            duration: svc.duration,
            recurring,
            dateTime: bookingDateTime.toISOString(),
            locationAddress,
            location: locationAddress,
            coordinates: {
              lat: address.latitude,
              lng: address.longitude,
            },
            status: selectedCleaner ? "assigned" : "pending",
            cleanerId: selectedCleaner?.id ?? null,
            assignedCleanerId: selectedCleaner?.id ?? null,
            assignedCleanerName: selectedCleaner?.fullName || selectedCleaner?.name || null,
            assignedCleanerEmail: selectedCleaner?.email || null,
            selectedCleanerId: selectedCleaner?.id ?? null,
            selectedCleanerName: selectedCleaner?.fullName || selectedCleaner?.name || null,
            selectedCleanerEmail: selectedCleaner?.email || null,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        },
      });

      setError(`We couldn't save your booking to the database, so we continued with a temporary booking. ${message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-gray-800 mb-2" style={{ fontSize: "1.75rem", fontWeight: 700 }}>Book a Cleaning</h1>
        <p className="text-gray-500" style={{ fontSize: "0.9rem" }}>Just a few steps away from a spotless home.</p>
      </div>

      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          {stepLabels.map((label, index) => (
            <div key={label} className="flex flex-col items-center flex-1">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center mb-1 transition-all ${
                  step > index + 1
                    ? "bg-green-500 text-white"
                    : step === index + 1
                    ? "bg-sky-500 text-white shadow-lg shadow-sky-200"
                    : "bg-gray-200 text-gray-400"
                }`}
                style={{ fontWeight: 700, fontSize: "0.875rem" }}
              >
                {step > index + 1 ? <CheckCircle2 className="w-5 h-5" /> : index + 1}
              </div>
              <span className={`hidden sm:block ${step === index + 1 ? "text-sky-600" : "text-gray-400"}`} style={{ fontSize: "0.7rem", fontWeight: step === index + 1 ? 600 : 400 }}>
                {label}
              </span>
            </div>
          ))}
        </div>
        <div className="h-1.5 bg-gray-200 rounded-full">
          <div
            className="h-1.5 bg-gradient-to-r from-sky-500 to-green-500 rounded-full transition-all duration-500"
            style={{ width: `${((step - 1) / 3) * 100}%` }}
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm p-6 min-h-[400px]">
        {step === 1 && (
          <div>
            <h2 className="text-gray-800 mb-5" style={{ fontWeight: 700, fontSize: "1.2rem" }}>Choose Your Service</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {services.map((service) => (
                <button
                  key={service.id}
                  onClick={() => setSelectedService(service.id)}
                  className={`p-4 rounded-2xl border-2 text-left transition-all ${
                    selectedService === service.id
                      ? "border-sky-500 bg-sky-50 shadow-sm"
                      : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <span className="text-3xl">{service.icon}</span>
                  <h3 className="text-gray-800 mt-2" style={{ fontWeight: 600, fontSize: "1rem" }}>{service.title}</h3>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-gray-400" style={{ fontSize: "0.8rem" }}>{service.duration}</span>
                    <span className="text-sky-600" style={{ fontWeight: 700, fontSize: "1rem" }}>₱{service.price.toLocaleString()}</span>
                  </div>
                  {selectedService === service.id && (
                    <div className="flex items-center gap-1 mt-2 text-sky-500" style={{ fontSize: "0.75rem", fontWeight: 600 }}>
                      <CheckCircle2 className="w-3.5 h-3.5" /> Selected
                    </div>
                  )}
                </button>
              ))}
            </div>

            <div className="border border-gray-100 rounded-2xl p-4 bg-gray-50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-700" style={{ fontWeight: 600, fontSize: "0.9rem" }}>Recurring Booking</p>
                  <p className="text-gray-400" style={{ fontSize: "0.8rem" }}>Get 10% off for recurring weekly/monthly bookings</p>
                </div>
                <button
                  onClick={() => setRecurring(!recurring)}
                  className={`w-12 h-6 rounded-full transition-colors ${recurring ? "bg-sky-500" : "bg-gray-300"}`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${recurring ? "translate-x-6" : "translate-x-0.5"}`} />
                </button>
              </div>
              {recurring && (
                <div className="mt-3 flex gap-2">
                  {["Weekly", "Bi-weekly", "Monthly"].map((frequency) => (
                    <button key={frequency} className="px-3 py-1.5 bg-sky-500 text-white rounded-lg" style={{ fontSize: "0.75rem", fontWeight: 600 }}>
                      {frequency}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="text-gray-800 mb-5" style={{ fontWeight: 700, fontSize: "1.2rem" }}>Choose Date & Time</h2>

            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <p className="text-gray-700" style={{ fontWeight: 600 }}>{monthName} {year}</p>
                <div className="flex gap-2">
                  <button className="p-1.5 rounded-lg hover:bg-gray-100">
                    <ChevronLeft className="w-4 h-4 text-gray-500" />
                  </button>
                  <button className="p-1.5 rounded-lg hover:bg-gray-100">
                    <ChevronRight className="w-4 h-4 text-gray-500" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1 mb-2">
                {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
                  <div key={day} className="text-center text-gray-400 py-1" style={{ fontSize: "0.75rem", fontWeight: 600 }}>
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {daysInMonth.map((day) => (
                  <button
                    key={day}
                    disabled={day < today}
                    onClick={() => setSelectedDate(day)}
                    className={`aspect-square rounded-xl flex items-center justify-center transition-all ${
                      day < today
                        ? "text-gray-300 cursor-not-allowed"
                        : selectedDate === day
                        ? "bg-sky-500 text-white shadow-md"
                        : day === today
                        ? "bg-sky-100 text-sky-600 hover:bg-sky-200"
                        : "hover:bg-gray-100 text-gray-700"
                    }`}
                    style={{ fontSize: "0.85rem", fontWeight: selectedDate === day ? 700 : 400 }}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-gray-700 mb-3" style={{ fontWeight: 600 }}>Available Time Slots</p>
              <div className="grid grid-cols-3 gap-2">
                {timeSlots.map((slot) => (
                  <button
                    key={slot}
                    onClick={() => setSelectedTime(slot)}
                    className={`py-3 rounded-xl border-2 transition-all ${
                      selectedTime === slot
                        ? "border-sky-500 bg-sky-500 text-white"
                        : "border-gray-100 hover:border-sky-200 text-gray-700"
                    }`}
                    style={{ fontSize: "0.875rem", fontWeight: 500 }}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h2 className="text-gray-800 mb-5" style={{ fontWeight: 700, fontSize: "1.2rem" }}>Enter Address</h2>
            <AddressMapPicker value={address} onChange={setAddress} onValidityChange={setAddressValid} />
          </div>
        )}

        {step === 4 && (
          <div>
            <h2 className="text-gray-800 mb-5" style={{ fontWeight: 700, fontSize: "1.2rem" }}>Review & Confirm</h2>

            <div className="mb-6">
              <div className="flex items-center justify-between gap-3 mb-3">
                <div>
                  <p className="text-gray-700" style={{ fontWeight: 600, fontSize: "0.9rem" }}>Choose a Cleaner (Optional)</p>
                  <p className="text-gray-400" style={{ fontSize: "0.8rem" }}>Select one cleaner for an assigned booking or leave it blank for first-accept mode.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCleanerId("")}
                  className="text-sky-500 hover:text-sky-600 text-sm font-semibold"
                >
                  No preference
                </button>
              </div>

              {availableCleaners.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50 px-4 py-5 text-center text-gray-500" style={{ fontSize: "0.875rem" }}>
                  No cleaners are currently available. Your booking will be sent to available cleaners once it is saved.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                  {availableCleaners.map((cleaner) => {
                    const isSelected = selectedCleanerId === cleaner.id;

                    return (
                      <button
                        key={cleaner.id}
                        type="button"
                        onClick={() => setSelectedCleanerId(cleaner.id)}
                        className={`text-left rounded-2xl border-2 p-4 transition-all ${
                          isSelected ? "border-sky-500 bg-sky-50 shadow-sm" : "border-gray-100 bg-white hover:border-gray-200"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="text-gray-800" style={{ fontWeight: 700, fontSize: "0.95rem" }}>
                              {cleaner.fullName || cleaner.name || "Unnamed cleaner"}
                            </h3>
                            <p className="text-gray-500 mt-1" style={{ fontSize: "0.8rem" }}>{cleaner.email || "No email"}</p>
                          </div>
                          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                            Available
                          </span>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-sm">
                          <span className="text-gray-500">Rating</span>
                          <span className="font-semibold text-gray-800">{typeof cleaner.rating === "number" ? cleaner.rating.toFixed(1) : "—"}</span>
                        </div>
                        {isSelected && (
                          <p className="mt-3 text-sky-600 text-sm font-semibold">Selected for this booking</p>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-3 mb-6">
              {[
                { icon: "🧹", label: "Service", value: svc.title },
                { icon: "📅", label: "Date", value: selectedDate ? `${monthName} ${selectedDate}, ${year}` : "Not selected" },
                { icon: "🕐", label: "Time", value: selectedTime ?? "Not selected" },
                { icon: "📍", label: "Address", value: addressSummary || "Not selected" },
                { icon: "🔄", label: "Frequency", value: recurring ? "Weekly (recurring)" : "One-time" },
              ].map(({ icon, label, value }) => (
                <div key={label} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                  <span className="text-2xl">{icon}</span>
                  <div>
                    <p className="text-gray-400" style={{ fontSize: "0.75rem" }}>{label}</p>
                    <p className="text-gray-800" style={{ fontSize: "0.95rem", fontWeight: 600 }}>{value}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border border-sky-100 bg-sky-50 rounded-2xl p-4">
              <div className="flex justify-between mb-2">
                <span className="text-gray-600" style={{ fontSize: "0.9rem" }}>{svc.title}</span>
                <span className="text-gray-800" style={{ fontWeight: 600 }}>₱{svc.price.toLocaleString()}</span>
              </div>
              {recurring && (
                <div className="flex justify-between mb-2">
                  <span className="text-green-600" style={{ fontSize: "0.9rem" }}>Recurring discount (10%)</span>
                  <span className="text-green-600" style={{ fontWeight: 600 }}>–₱{Math.round(svc.price * 0.1).toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between mb-2">
                <span className="text-gray-600" style={{ fontSize: "0.9rem" }}>Service fee</span>
                <span className="text-gray-800" style={{ fontWeight: 600 }}>₱50</span>
              </div>
              <div className="border-t border-sky-200 pt-2 mt-2 flex justify-between">
                <span className="text-gray-800" style={{ fontWeight: 700 }}>Total</span>
                <span className="text-sky-600" style={{ fontWeight: 800, fontSize: "1.2rem" }}>
                  ₱{(svc.price + 50 - (recurring ? Math.round(svc.price * 0.1) : 0)).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-4 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-red-600" style={{ fontSize: "0.875rem", fontWeight: 500 }}>
          {error}
        </div>
      )}

      <div className="flex items-center justify-between mt-6">
        {step > 1 ? (
          <button
            onClick={() => setStep(step - 1)}
            className="flex items-center gap-2 border border-gray-200 text-gray-600 hover:bg-gray-50 px-5 py-3 rounded-xl transition-colors"
            style={{ fontWeight: 500 }}
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </button>
        ) : (
          <Link
            to="/"
            className="flex items-center gap-2 border border-gray-200 text-gray-600 hover:bg-gray-50 px-5 py-3 rounded-xl transition-colors"
            style={{ fontWeight: 500 }}
          >
            <ChevronLeft className="w-4 h-4" /> Cancel
          </Link>
        )}

        {step < 4 ? (
          <button
            onClick={() => setStep(step + 1)}
            disabled={!canNext() || submitting}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl transition-all ${
              canNext() && !submitting
                ? "bg-sky-500 hover:bg-sky-600 text-white"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
            style={{ fontWeight: 600 }}
          >
            Continue <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={handleConfirm}
            disabled={submitting}
            className={`flex items-center gap-2 px-8 py-3 rounded-xl transition-colors ${
              submitting ? "bg-gray-300 text-gray-500 cursor-not-allowed" : "bg-green-500 hover:bg-green-600 text-white"
            }`}
            style={{ fontWeight: 600 }}
          >
            <CreditCard className="w-4 h-4" /> {submitting ? "Saving Booking..." : "Proceed to Payment"}
          </button>
        )}
      </div>
    </div>
  );
}
