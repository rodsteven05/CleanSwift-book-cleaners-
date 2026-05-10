import { Link, useParams } from "react-router";
import { CheckCircle2, Star, Clock, Shield, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useAuth } from "../AuthContext";

const services = [
  {
    id: "basic",
    title: "Basic Cleaning",
    desc: "Perfect for regular maintenance and everyday freshness.",
    price: "₱799",
    color: "from-sky-400 to-sky-600",
    icon: "🧹",
    img: "https://images.unsplash.com/photo-1581578949510-fa7315c4c350?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBob3VzZSUyMGNsZWFuaW5nJTIwc2VydmljZXxlbnwxfHx8fDE3NzM5MDQyOTh8MA&ixlib=rb-4.1.0&q=80&w=400",
  },
  {
    id: "deep",
    title: "Deep Cleaning",
    desc: "Intensive cleaning for a thoroughly sanitized home.",
    price: "₱1,499",
    color: "from-green-400 to-green-600",
    icon: "✨",
    img: "https://images.unsplash.com/photo-1771627278637-10eb2e9857b5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxraXRjaGVuJTIwZGVlcCUyMGNsZWFuaW5nJTIwc3BhcmtsaW5nfGVufDF8fHx8MTc3Mzk4ODM1MXww&ixlib=rb-4.1.0&q=80&w=400",
  },
  {
    id: "moveinout",
    title: "Move-in/Move-out",
    desc: "Complete property cleaning for moving transitions.",
    price: "₱2,299",
    color: "from-violet-400 to-violet-600",
    icon: "📦",
    img: "https://images.unsplash.com/photo-1758523671087-b256bbbca475?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3ZpbmclMjBib3hlcyUyMGVtcHR5JTIwYXBhcnRtZW50fGVufDF8fHx8MTc3Mzk4ODM1MXww&ixlib=rb-4.1.0&q=80&w=400",
  },
  {
    id: "office",
    title: "Office Cleaning",
    desc: "Professional workspace sanitization and maintenance.",
    price: "₱1,999",
    color: "from-amber-400 to-orange-500",
    icon: "🏢",
    img: "https://images.unsplash.com/photo-1622126977176-bf029dbf6ed0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvZmZpY2UlMjBjbGVhbmluZyUyMGNvbW1lcmNpYWwlMjB3b3Jrc3BhY2V8ZW58MXx8fHwxNzczOTg4MzUxfDA&ixlib=rb-4.1.0&q=80&w=400",
  },
];

const serviceData: Record<string, {
  title: string;
  emoji: string;
  price: string;
  duration: string;
  desc: string;
  img: string;
  includes: string[];
  extras: { name: string; price: string }[];
  gradient: string;
}> = {
  basic: {
    title: "Basic Cleaning",
    emoji: "🧹",
    price: "₱799",
    duration: "2–3 hrs",
    desc: "Our Basic Cleaning is perfect for regular maintenance. Keep your home fresh and tidy with our efficient, affordable service designed for everyday needs.",
    img: "https://images.unsplash.com/photo-1581578949510-fa7315c4c350?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBob3VzZSUyMGNsZWFuaW5nJTIwc2VydmljZXxlbnwxfHx8fDE3NzM5MDQyOTh8MA&ixlib=rb-4.1.0&q=80&w=1080",
    includes: ["Sweeping and mopping all floors", "Dusting furniture and surfaces", "Cleaning bathroom (sink, toilet, shower)", "Kitchen surface wipe-down", "Taking out trash", "Vacuuming carpets and rugs"],
    extras: [{ name: "Inside fridge", price: "+₱150" }, { name: "Inside oven", price: "+₱200" }, { name: "Window cleaning", price: "+₱250" }],
    gradient: "from-sky-500 to-sky-600",
  },
  deep: {
    title: "Deep Cleaning",
    emoji: "✨",
    price: "₱1,499",
    duration: "4–6 hrs",
    desc: "A comprehensive top-to-bottom cleaning of your entire home. Ideal for spring cleaning, before/after events, or when you just want a thorough refresh.",
    img: "https://images.unsplash.com/photo-1771627278637-10eb2e9857b5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxraXRjaGVuJTIwZGVlcCUyMGNsZWFuaW5nJTIwc3BhcmtsaW5nfGVufDF8fHx8MTc3Mzk4ODM1MXww&ixlib=rb-4.1.0&q=80&w=1080",
    includes: ["All basic cleaning tasks", "Inside appliances (fridge, oven)", "Cabinet wipe-down inside & out", "Bathroom deep scrub & sanitize", "Baseboards and moldings", "Light fixtures and ceiling fans", "Behind and under furniture"],
    extras: [{ name: "Laundry service", price: "+₱300" }, { name: "Balcony cleaning", price: "+₱200" }, { name: "Upholstery cleaning", price: "+₱500" }],
    gradient: "from-green-500 to-green-600",
  },
  moveinout: {
    title: "Move-in/Move-out",
    emoji: "📦",
    price: "₱2,299",
    duration: "5–8 hrs",
    desc: "Ensure your property is spotless before handing over keys or settling in. Our move cleaning is thorough and designed to meet landlord standards.",
    img: "https://images.unsplash.com/photo-1758523671087-b256bbbca475?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3ZpbmclMjBib3hlcyUyMGVtcHR5JTIwYXBhcnRtZW50fGVufDF8fHx8MTc3Mzk4ODM1MXww&ixlib=rb-4.1.0&q=80&w=1080",
    includes: ["All deep cleaning tasks", "Wall spot cleaning", "Grout scrubbing", "All windows inside & out", "Closet interiors", "Garage/utility area", "Full appliance cleaning", "Security deposit protection report"],
    extras: [{ name: "Carpet shampoo", price: "+₱800" }, { name: "Pest spray", price: "+₱400" }, { name: "Painting touch-up", price: "+₱1,200" }],
    gradient: "from-violet-500 to-violet-600",
  },
  office: {
    title: "Office Cleaning",
    emoji: "🏢",
    price: "₱1,999",
    duration: "3–5 hrs",
    desc: "Professional cleaning for offices and commercial spaces. Keep your workspace productive, hygienic, and welcoming for employees and clients.",
    img: "https://images.unsplash.com/photo-1622126977176-bf029dbf6ed0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvZmZpY2UlMjBjbGVhbmluZyUyMGNvbW1lcmNpYWwlMjB3b3Jrc3BhY2V8ZW58MXx8fHwxNzczOTg4MzUxfDA&ixlib=rb-4.1.0&q=80&w=1080",
    includes: ["Reception and lobby cleaning", "Workstation and desk wipe-down", "Meeting room sanitizing", "Kitchen/pantry area", "Restroom cleaning & sanitizing", "Floor sweeping, mopping, or vacuuming", "Trash collection and disposal"],
    extras: [{ name: "Server room cleaning", price: "+₱500" }, { name: "Exterior windows", price: "+₱600" }, { name: "Cafeteria deep clean", price: "+₱800" }],
    gradient: "from-amber-500 to-orange-500",
  },
};

const reviews = [
  { name: "Liza P.", rating: 5, text: "Excellent service! The team was professional and thorough.", date: "Mar 10, 2026" },
  { name: "Ben A.", rating: 5, text: "Worth every peso. My place looks brand new!", date: "Feb 28, 2026" },
  { name: "Grace T.", rating: 4, text: "Very good cleaning. Arrived on time and was efficient.", date: "Feb 15, 2026" },
];

export function ServiceDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const svc = serviceData[id ?? "basic"] ?? serviceData["basic"];
  const { isLoggedIn, openAuthModal } = useAuth();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back */}
      <Link to="/" className="inline-flex items-center gap-2 text-gray-500 hover:text-sky-600 mb-6 transition-colors">
        <ChevronLeft className="w-4 h-4" />
        <span style={{ fontSize: "0.875rem" }}>Back to Home</span>
      </Link>

      {/* Hero Image - Full Width */}
      <div className="relative rounded-3xl overflow-hidden shadow-lg mb-8" style={{ height: "400px" }}>
        <img src={svc.img} alt={svc.title} className="w-full h-full object-cover" />
        <div className={`absolute inset-0 bg-gradient-to-t ${svc.gradient} opacity-50`} />
        <div className="absolute bottom-8 left-8 text-white">
          <span className="text-5xl mb-3 block">{svc.emoji}</span>
          <h1 className="mb-3" style={{ fontSize: "2.5rem", fontWeight: 700, color: "white" }}>{svc.title}</h1>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full" style={{ fontSize: "0.9rem" }}>
              <Clock className="w-4 h-4" /> {svc.duration}
            </span>
            <span className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full" style={{ fontSize: "0.9rem" }}>
              <Star className="w-4 h-4 fill-yellow-300 text-yellow-300" /> 4.9 (240 reviews)
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="text-gray-800 mb-3" style={{ fontWeight: 700, fontSize: "1.1rem" }}>About This Service</h2>
            <p className="text-gray-600" style={{ lineHeight: 1.8, fontSize: "0.95rem" }}>{svc.desc}</p>
          </div>

          {/* What's Included */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="text-gray-800 mb-4" style={{ fontWeight: 700, fontSize: "1.1rem" }}>What's Included</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {svc.includes.map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-600" style={{ fontSize: "0.875rem" }}>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Add-ons */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="text-gray-800 mb-4" style={{ fontWeight: 700, fontSize: "1.1rem" }}>Optional Add-ons</h2>
            <div className="space-y-3">
              {svc.extras.map((e, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <input type="checkbox" className="w-4 h-4 rounded accent-sky-500" />
                    <span className="text-gray-700" style={{ fontSize: "0.875rem" }}>{e.name}</span>
                  </div>
                  <span className="text-sky-600" style={{ fontWeight: 600, fontSize: "0.875rem" }}>{e.price}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Reviews */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-gray-800" style={{ fontWeight: 700, fontSize: "1.1rem" }}>Customer Reviews</h2>
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                <span className="text-gray-700" style={{ fontWeight: 700 }}>4.9</span>
                <span className="text-gray-400" style={{ fontSize: "0.8rem" }}>(240)</span>
              </div>
            </div>
            <div className="space-y-4">
              {reviews.map((r, i) => (
                <div key={i} className="border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-sky-100 rounded-full flex items-center justify-center text-sky-600" style={{ fontWeight: 700, fontSize: "0.8rem" }}>
                        {r.name[0]}
                      </div>
                      <span className="text-gray-700" style={{ fontWeight: 600, fontSize: "0.875rem" }}>{r.name}</span>
                    </div>
                    <span className="text-gray-400" style={{ fontSize: "0.75rem" }}>{r.date}</span>
                  </div>
                  <div className="flex text-yellow-400 mb-1">
                    {[...Array(r.rating)].map((_, j) => <Star key={j} className="w-3.5 h-3.5 fill-yellow-400" />)}
                  </div>
                  <p className="text-gray-600" style={{ fontSize: "0.875rem" }}>{r.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Booking Card */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
            <div className="text-center mb-5">
              <p className="text-gray-400" style={{ fontSize: "0.875rem" }}>Starting from</p>
              <p className="text-sky-600" style={{ fontSize: "2.5rem", fontWeight: 800, lineHeight: 1.1 }}>{svc.price}</p>
              <p className="text-gray-400" style={{ fontSize: "0.8rem" }}>per cleaning</p>
            </div>

            <div className="space-y-3 mb-5">
              <div className="flex items-center gap-2 p-3 bg-sky-50 rounded-xl">
                <Clock className="w-4 h-4 text-sky-500" />
                <div>
                  <p className="text-gray-700" style={{ fontSize: "0.8rem", fontWeight: 600 }}>Duration</p>
                  <p className="text-gray-500" style={{ fontSize: "0.75rem" }}>{svc.duration}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 p-3 bg-green-50 rounded-xl">
                <Shield className="w-4 h-4 text-green-500" />
                <div>
                  <p className="text-gray-700" style={{ fontSize: "0.8rem", fontWeight: 600 }}>100% Satisfaction</p>
                  <p className="text-gray-500" style={{ fontSize: "0.75rem" }}>Free re-clean if not happy</p>
                </div>
              </div>
            </div>

            {isLoggedIn ? (
              <Link
                to="/book"
                className="w-full flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-600 text-white py-4 rounded-xl transition-colors"
                style={{ fontWeight: 600, fontSize: "1rem" }}
              >
                Book Now <ArrowRight className="w-5 h-5" />
              </Link>
            ) : (
              <button
                onClick={() => openAuthModal("/book")}
                className="w-full flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-600 text-white py-4 rounded-xl transition-colors"
                style={{ fontWeight: 600, fontSize: "1rem" }}
              >
                Book Now <ArrowRight className="w-5 h-5" />
              </button>
            )}
            <p className="text-center text-gray-400 mt-3" style={{ fontSize: "0.75rem" }}>No booking fees. Cancel anytime.</p>

            <div className="mt-5 pt-5 border-t border-gray-100">
              <p className="text-gray-600 text-center mb-3" style={{ fontSize: "0.8rem" }}>Have questions?</p>
              <button className="w-full border border-sky-500 text-sky-600 hover:bg-sky-50 py-3 rounded-xl transition-colors" style={{ fontWeight: 600, fontSize: "0.9rem" }}>
                Chat with Support
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Services Section - Preview */}
      <section className="py-20 bg-[#F0F9FF] mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-sky-500 mb-2" style={{ fontSize: "0.875rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em" }}>Our Services</p>
            <h2 className="text-gray-800" style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)", fontWeight: 700 }}>Choose Your Clean</h2>
            <p className="text-gray-500 mt-3 max-w-xl mx-auto">From quick tidying to deep sanitization, we have a cleaning service for every need and budget.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.slice(0, 4).map((svc) => (
              <Link key={svc.id} to={`/service/${svc.id}`} className="group bg-white rounded-2xl shadow-sm hover:shadow-md overflow-hidden transition-all hover:-translate-y-1">
                <div className="relative h-44 overflow-hidden">
                  <img src={svc.img} alt={svc.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  <div className={`absolute inset-0 bg-gradient-to-t ${svc.color} opacity-60`} />
                  <span className="absolute top-4 left-4 text-3xl">{svc.icon}</span>
                  <span className="absolute bottom-4 right-4 bg-white/90 text-gray-800 px-3 py-1 rounded-full" style={{ fontSize: "0.875rem", fontWeight: 700 }}>
                    {svc.price}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="text-gray-800 mb-1" style={{ fontSize: "1rem", fontWeight: 600 }}>{svc.title}</h3>
                  <p className="text-gray-500" style={{ fontSize: "0.8rem", lineHeight: 1.5 }}>{svc.desc}</p>
                  <div className="flex items-center gap-1 mt-3 text-sky-500" style={{ fontSize: "0.8rem", fontWeight: 600 }}>
                    Book Now <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link 
              to="/services"
              className="inline-flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white px-8 py-4 rounded-2xl transition-all shadow-lg hover:shadow-xl"
              style={{ fontWeight: 600, fontSize: "1.05rem" }}
            >
              View All Services <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
