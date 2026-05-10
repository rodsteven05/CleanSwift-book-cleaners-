import { useState } from "react";
import { Link } from "react-router";
import { Star, MessageCircle, Phone, Shield, CheckCircle2, ChevronRight, Award } from "lucide-react";

const CLEANER_IMG = "https://images.unsplash.com/photo-1758273705723-26ef454252ce?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYXBweSUyMGNsZWFuaW5nJTIwc3RhZmYlMjB3b21hbnxlbnwxfHx8fDE3NzM5ODgzNDh8MA&ixlib=rb-4.1.0&q=80&w=400";

const cleaners = [
  { id: 1, name: "Rosa Mendoza", rating: 4.9, jobs: 312, badge: "Top Cleaner", status: "On the way", eta: "15 min", specialties: ["Deep Cleaning", "Office"], img: CLEANER_IMG, verified: true, bio: "5-year professional cleaner with expertise in deep cleaning and eco-friendly products." },
  { id: 2, name: "Carlos Lim", rating: 4.8, jobs: 258, badge: "Verified Pro", status: "Available", eta: "30 min", specialties: ["Basic Cleaning", "Move-out"], img: null, verified: true, bio: "Efficient and detail-oriented. Specializes in quick turnaround cleaning services." },
  { id: 3, name: "Ana Torres", rating: 4.7, jobs: 189, badge: "New Star", status: "Available", eta: "45 min", specialties: ["Basic Cleaning", "Deep Cleaning"], img: null, verified: true, bio: "Friendly and thorough. Customers love my attention to detail and punctuality." },
];

const statusColors: Record<string, string> = {
  "On the way": "bg-green-100 text-green-600",
  "Available": "bg-sky-100 text-sky-600",
  "Busy": "bg-orange-100 text-orange-600",
};

export function CleanerMatchingPage() {
  const [selected, setSelected] = useState(cleaners[0]);
  const [showDetail, setShowDetail] = useState(false);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-gray-800" style={{ fontSize: "1.75rem", fontWeight: 700 }}>Cleaner Matching</h1>
        <p className="text-gray-500 mt-1" style={{ fontSize: "0.9rem" }}>We've matched you with the best available cleaners for your booking.</p>
      </div>

      {/* Assigned Cleaner Banner */}
      <div className="bg-gradient-to-r from-sky-500 to-sky-600 rounded-3xl p-6 text-white mb-8 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-48 opacity-10">
          <div className="w-48 h-48 bg-white rounded-full -translate-y-12 translate-x-12" />
        </div>
        <div className="flex items-start gap-5 relative z-10">
          <div className="relative flex-shrink-0">
            {selected.img ? (
              <img src={selected.img} alt={selected.name} className="w-20 h-20 rounded-2xl object-cover border-3 border-white shadow-lg" style={{ border: "3px solid white" }} />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-white/30 flex items-center justify-center text-white" style={{ fontSize: "2rem", fontWeight: 700 }}>
                {selected.name[0]}
              </div>
            )}
            {selected.verified && (
              <div className="absolute -bottom-2 -right-2 w-7 h-7 bg-green-400 rounded-full flex items-center justify-center border-2 border-white">
                <CheckCircle2 className="w-4 h-4 text-white" />
              </div>
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="bg-white/20 px-3 py-0.5 rounded-full text-yellow-200" style={{ fontSize: "0.7rem", fontWeight: 600 }}>
                ⭐ {selected.badge}
              </span>
              <span className={`px-3 py-0.5 rounded-full ${selected.status === "On the way" ? "bg-green-400/30 text-green-200" : "bg-white/20 text-white"}`} style={{ fontSize: "0.7rem", fontWeight: 600 }}>
                {selected.status}
              </span>
            </div>
            <h2 className="text-white mb-1" style={{ fontSize: "1.4rem", fontWeight: 700 }}>{selected.name}</h2>
            <div className="flex items-center gap-4 text-sky-100" style={{ fontSize: "0.875rem" }}>
              <span className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-yellow-300 text-yellow-300" /> {selected.rating}
              </span>
              <span>{selected.jobs} jobs completed</span>
              {selected.status === "On the way" && <span className="text-green-300">ETA: {selected.eta}</span>}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <button className="flex items-center gap-2 bg-white text-sky-600 px-4 py-2 rounded-xl hover:bg-sky-50 transition-colors" style={{ fontWeight: 600, fontSize: "0.875rem" }}>
              <MessageCircle className="w-4 h-4" /> Chat
            </button>
            <button className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-xl transition-colors" style={{ fontWeight: 600, fontSize: "0.875rem" }}>
              <Phone className="w-4 h-4" /> Call
            </button>
          </div>
        </div>

        {/* Status Track */}
        {selected.status === "On the way" && (
          <div className="mt-5 pt-5 border-t border-white/20">
            <div className="flex items-center gap-3">
              {["Confirmed", "On the Way", "Arrived", "Cleaning", "Done"].map((s, i) => (
                <div key={s} className="flex items-center gap-2 flex-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${i < 2 ? "bg-green-400" : "bg-white/30"}`}>
                    {i < 2 ? <CheckCircle2 className="w-4 h-4 text-white" /> : <span className="text-white" style={{ fontSize: "0.75rem", fontWeight: 700 }}>{i + 1}</span>}
                  </div>
                  <div className="flex-1">
                    <p className="text-white" style={{ fontSize: "0.65rem", fontWeight: i < 2 ? 700 : 400 }}>{s}</p>
                  </div>
                  {i < 4 && <div className={`h-0.5 flex-1 ${i < 1 ? "bg-green-400" : "bg-white/30"}`} />}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Cleaner List */}
      <div className="mb-6">
        <h2 className="text-gray-800 mb-4" style={{ fontWeight: 700, fontSize: "1.1rem" }}>Available Cleaners Near You</h2>
        <div className="space-y-4">
          {cleaners.map((c) => (
            <div
              key={c.id}
              className={`bg-white rounded-2xl p-5 shadow-sm cursor-pointer transition-all hover:shadow-md ${selected.id === c.id ? "ring-2 ring-sky-500" : ""}`}
              onClick={() => setSelected(c)}
            >
              <div className="flex items-start gap-4">
                <div className="relative flex-shrink-0">
                  {c.img ? (
                    <img src={c.img} alt={c.name} className="w-16 h-16 rounded-2xl object-cover" />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center text-white" style={{ fontSize: "1.5rem", fontWeight: 700 }}>
                      {c.name[0]}
                    </div>
                  )}
                  {c.verified && (
                    <div className="absolute -bottom-1.5 -right-1.5 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center border-2 border-white">
                      <Shield className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-gray-800" style={{ fontWeight: 700, fontSize: "1rem" }}>{c.name}</h3>
                        {c.badge === "Top Cleaner" && <Award className="w-4 h-4 text-yellow-500" />}
                      </div>
                      <p className="text-gray-400 mt-0.5" style={{ fontSize: "0.8rem" }}>{c.bio}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-lg flex-shrink-0 ${statusColors[c.status]}`} style={{ fontSize: "0.7rem", fontWeight: 600 }}>
                      {c.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 mt-2">
                    <span className="flex items-center gap-1 text-gray-700" style={{ fontSize: "0.8rem" }}>
                      <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" /> {c.rating}
                    </span>
                    <span className="text-gray-400" style={{ fontSize: "0.8rem" }}>{c.jobs} jobs</span>
                    <span className="text-sky-500" style={{ fontSize: "0.8rem" }}>ETA {c.eta}</span>
                  </div>

                  <div className="flex gap-1.5 mt-2 flex-wrap">
                    {c.specialties.map((sp) => (
                      <span key={sp} className="bg-sky-50 text-sky-600 px-2 py-0.5 rounded-full" style={{ fontSize: "0.7rem", fontWeight: 500 }}>
                        {sp}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {selected.id === c.id && (
                <div className="mt-4 pt-4 border-t border-gray-100 flex gap-3">
                  <Link to="/tracking" className="flex-1 flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-600 text-white py-2.5 rounded-xl transition-colors" style={{ fontWeight: 600, fontSize: "0.875rem" }}>
                    Track Location <ChevronRight className="w-4 h-4" />
                  </Link>
                  <button className="px-4 py-2.5 border border-sky-500 text-sky-600 rounded-xl hover:bg-sky-50 transition-colors" style={{ fontWeight: 600, fontSize: "0.875rem" }}>
                    Chat
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Book with selected */}
      <div className="bg-white rounded-2xl p-5 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-gray-700" style={{ fontWeight: 600 }}>Book with {selected.name}</p>
          <p className="text-gray-400" style={{ fontSize: "0.8rem" }}>ETA: {selected.eta} • {selected.rating}★</p>
        </div>
        <Link to="/book" className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-xl transition-colors" style={{ fontWeight: 600 }}>
          Book Now
        </Link>
      </div>
    </div>
  );
}
