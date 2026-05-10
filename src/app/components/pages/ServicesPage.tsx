import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { CheckCircle2, Star, Users, ChevronRight, ArrowRight, Sparkles, Circle } from "lucide-react";
import { useAuth } from "../AuthContext";

const services = [
  {
    id: "basic",
    title: "Basic Cleaning",
    desc: "Perfect for regular maintenance and everyday freshness.",
    fullDesc: "Our Basic Cleaning service covers all essential cleaning tasks to keep your home fresh and tidy. Ideal for weekly or bi-weekly maintenance.",
    price: "₱799",
    duration: "2-3 hours",
    color: "from-sky-400 to-sky-600",
    icon: "🧹",
    img: "https://images.unsplash.com/photo-1581578949510-fa7315c4c350?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBob3VzZSUyMGNsZWFuaW5nJTIwc2VydmljZXxlbnwxfHx8fDE3NzM5MDQyOTh8MA&ixlib=rb-4.1.0&q=80&w=400",
    features: ["Dusting all surfaces", "Vacuuming & mopping floors", "Bathroom sanitization", "Kitchen cleaning", "Trash removal"],
    cleaners: [
      { name: "Maria Santos", rating: 4.9, jobs: 245, verified: true, img: "https://i.pravatar.cc/150?img=5" },
      { name: "Ana Reyes", rating: 4.8, jobs: 189, verified: true, img: "https://i.pravatar.cc/150?img=9" },
      { name: "Linda Cruz", rating: 5.0, jobs: 156, verified: true, img: "https://i.pravatar.cc/150?img=10" },
    ]
  },
  {
    id: "deep",
    title: "Deep Cleaning",
    desc: "Intensive cleaning for a thoroughly sanitized home.",
    fullDesc: "Our Deep Cleaning service goes beyond the surface, tackling hard-to-reach areas, appliances, and stubborn grime for a completely refreshed space.",
    price: "₱1,499",
    duration: "4-6 hours",
    color: "from-green-400 to-green-600",
    icon: "✨",
    img: "https://images.unsplash.com/photo-1771627278637-10eb2e9857b5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxraXRjaGVuJTIwZGVlcCUyMGNsZWFuaW5nJTIwc3BhcmtsaW5nfGVufDF8fHx8MTc3Mzk4ODM1MXww&ixlib=rb-4.1.0&q=80&w=400",
    features: ["All Basic Cleaning tasks", "Inside appliances (oven, fridge)", "Baseboards & window sills", "Cabinet exteriors", "Detailed bathroom scrubbing"],
    cleaners: [
      { name: "Rosa Martinez", rating: 4.9, jobs: 312, verified: true, img: "https://i.pravatar.cc/150?img=47" },
      { name: "Carmen Lopez", rating: 4.8, jobs: 267, verified: true, img: "https://i.pravatar.cc/150?img=20" },
    ]
  },
  {
    id: "moveinout",
    title: "Move-in/Move-out",
    desc: "Complete property cleaning for moving transitions.",
    fullDesc: "Ensure your property is spotless for the next occupant or ready for you to move in. We clean every corner, leaving the space pristine.",
    price: "₱2,299",
    duration: "6-8 hours",
    color: "from-violet-400 to-violet-600",
    icon: "📦",
    img: "https://images.unsplash.com/photo-1758523671087-b256bbbca475?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3ZpbmclMjBib3hlcyUyMGVtcHR5JTIwYXBhcnRtZW50fGVufDF8fHx8MTc3Mzk4ODM1MXww&ixlib=rb-4.1.0&q=80&w=400",
    features: ["All Deep Cleaning tasks", "Inside all cabinets & closets", "Window cleaning (interior)", "Wall spot cleaning", "Carpet vacuuming"],
    cleaners: [
      { name: "Elena Garcia", rating: 5.0, jobs: 198, verified: true, img: "https://i.pravatar.cc/150?img=32" },
      { name: "Sofia Mendoza", rating: 4.9, jobs: 176, verified: true, img: "https://i.pravatar.cc/150?img=44" },
    ]
  },
  {
    id: "office",
    title: "Office Cleaning",
    desc: "Professional workspace sanitization and maintenance.",
    fullDesc: "Keep your workplace clean, healthy, and productive with our commercial office cleaning service. Perfect for businesses of all sizes.",
    price: "₱1,999",
    duration: "3-5 hours",
    color: "from-amber-400 to-orange-500",
    icon: "🏢",
    img: "https://images.unsplash.com/photo-1622126977176-bf029dbf6ed0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvZmZpY2UlMjBjbGVhbmluZyUyMGNvbW1lcmNpYWwlMjB3b3Jrc3BhY2V8ZW58MXx8fHwxNzczOTg4MzUxfDA&ixlib=rb-4.1.0&q=80&w=400",
    features: ["Desk & workstation sanitization", "Floor vacuuming & mopping", "Restroom deep cleaning", "Break room/kitchen cleaning", "Trash & recycling removal"],
    cleaners: [
      { name: "Carlos Lopez", rating: 4.8, jobs: 234, verified: true, img: "https://i.pravatar.cc/150?img=12" },
      { name: "Miguel Santos", rating: 4.7, jobs: 201, verified: true, img: "https://i.pravatar.cc/150?img=13" },
      { name: "Juan Dela Cruz", rating: 4.9, jobs: 189, verified: true, img: "https://i.pravatar.cc/150?img=14" },
    ]
  },
  {
    id: "carpet",
    title: "Carpet & Upholstery Cleaning",
    desc: "Deep steam cleaning for carpets, rugs, and furniture.",
    fullDesc: "Professional steam cleaning service that removes dirt, stains, and allergens from your carpets and upholstered furniture, leaving them fresh and sanitized.",
    price: "₱1,299",
    duration: "3-4 hours",
    color: "from-purple-400 to-pink-500",
    icon: "🛋️",
    img: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjYXJwZXQlMjBjbGVhbmluZyUyMHNlcnZpY2V8ZW58MXx8fHwxNzM5OTg4MzUxfDA&ixlib=rb-4.1.0&q=80&w=400",
    features: ["Steam cleaning carpets & rugs", "Upholstery deep cleaning", "Stain removal treatment", "Odor elimination", "Fast drying process"],
    cleaners: [
      { name: "Patricia Ramos", rating: 4.9, jobs: 178, verified: true, img: "https://i.pravatar.cc/150?img=26" },
      { name: "Roberto Cruz", rating: 4.8, jobs: 165, verified: true, img: "https://i.pravatar.cc/150?img=33" },
    ]
  },
  {
    id: "window",
    title: "Window Cleaning",
    desc: "Crystal-clear windows inside and out.",
    fullDesc: "Professional window cleaning service for homes and offices. We clean interior and exterior windows, frames, and sills for a streak-free shine.",
    price: "₱899",
    duration: "2-3 hours",
    color: "from-cyan-400 to-blue-500",
    icon: "🪟",
    img: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3aW5kb3clMjBjbGVhbmluZyUyMHNlcnZpY2V8ZW58MXx8fHwxNzM5OTg4MzUxfDA&ixlib=rb-4.1.0&q=80&w=400",
    features: ["Interior & exterior windows", "Window frames & sills", "Streak-free cleaning", "Screen cleaning", "High-rise capable"],
    cleaners: [
      { name: "Daniel Torres", rating: 5.0, jobs: 142, verified: true, img: "https://i.pravatar.cc/150?img=15" },
      { name: "Angela Flores", rating: 4.8, jobs: 134, verified: true, img: "https://i.pravatar.cc/150?img=38" },
      { name: "Ramon Silva", rating: 4.9, jobs: 128, verified: true, img: "https://i.pravatar.cc/150?img=51" },
    ]
  },
  {
    id: "postconstruction",
    title: "Post-Construction Cleaning",
    desc: "Thorough cleanup after renovation or construction work.",
    fullDesc: "Specialized cleaning service to remove construction dust, debris, and residue. We make your newly renovated or constructed space move-in ready.",
    price: "₱2,799",
    duration: "6-10 hours",
    color: "from-orange-400 to-red-500",
    icon: "🏗️",
    img: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb25zdHJ1Y3Rpb24lMjBjbGVhbmluZyUyMHNlcnZpY2V8ZW58MXx8fHwxNzM5OTg4MzUxfDA&ixlib=rb-4.1.0&q=80&w=400",
    features: ["Dust & debris removal", "Paint & adhesive cleanup", "Floor polishing", "Window & fixture cleaning", "Final inspection clean"],
    cleaners: [
      { name: "Victor Gonzales", rating: 4.9, jobs: 156, verified: true, img: "https://i.pravatar.cc/150?img=52" },
      { name: "Isabel Morales", rating: 4.8, jobs: 143, verified: true, img: "https://i.pravatar.cc/150?img=45" },
    ]
  },
  {
    id: "eco",
    title: "Eco-Friendly Cleaning",
    desc: "Green cleaning with environmentally safe products.",
    fullDesc: "Sustainable cleaning service using only eco-friendly, non-toxic products. Perfect for families with children, pets, or anyone concerned about the environment.",
    price: "₱999",
    duration: "2-4 hours",
    color: "from-green-500 to-emerald-600",
    icon: "🌿",
    img: "https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlY28lMjBmcmllbmRseSUyMGNsZWFuaW5nfGVufDF8fHx8MTczOTk4ODM1MXww&ixlib=rb-4.1.0&q=80&w=400",
    features: ["100% eco-friendly products", "Non-toxic & biodegradable", "Safe for kids & pets", "All basic cleaning tasks", "Sustainable practices"],
    cleaners: [
      { name: "Jasmine Rivera", rating: 5.0, jobs: 167, verified: true, img: "https://i.pravatar.cc/150?img=27" },
      { name: "Marco Valdez", rating: 4.9, jobs: 152, verified: true, img: "https://i.pravatar.cc/150?img=59" },
      { name: "Sophia Castillo", rating: 4.8, jobs: 145, verified: true, img: "https://i.pravatar.cc/150?img=41" },
    ]
  },
  {
    id: "disinfection",
    title: "Sanitization & Disinfection",
    desc: "Hospital-grade sanitization for maximum protection.",
    fullDesc: "Professional disinfection service using hospital-grade sanitizers. Ideal for homes, offices, and commercial spaces requiring thorough sanitization.",
    price: "₱1,599",
    duration: "3-4 hours",
    color: "from-blue-500 to-indigo-600",
    icon: "🧴",
    img: "https://images.unsplash.com/photo-1584744982491-665216d95f8b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaXNpbmZlY3Rpb24lMjBzZXJ2aWNlfGVufDF8fHx8MTczOTk4ODM1MXww&ixlib=rb-4.1.0&q=80&w=400",
    features: ["Hospital-grade disinfectants", "High-touch surface sanitization", "Electrostatic spraying", "Virus & bacteria elimination", "Safe for all surfaces"],
    cleaners: [
      { name: "Dr. Emmanuel Santos", rating: 5.0, jobs: 189, verified: true, img: "https://i.pravatar.cc/150?img=68" },
      { name: "Nurse Clara Diaz", rating: 4.9, jobs: 176, verified: true, img: "https://i.pravatar.cc/150?img=49" },
    ]
  },
];

export function ServicesPage() {
  const { isLoggedIn, openAuthModal } = useAuth();
  const servicesSectionRef = useRef<HTMLElement | null>(null);
  const parallaxStateRef = useRef({ currentY: 0, targetY: 0 });
  const [visibleCards, setVisibleCards] = useState<Record<string, boolean>>({});

  const handleBookNow = () => {
    if (!isLoggedIn) openAuthModal("/book");
  };

  useEffect(() => {
    const section = servicesSectionRef.current;
    if (!section) return;

    const updateTarget = () => {
      parallaxStateRef.current.targetY = window.scrollY;
    };

    const animate = () => {
      const state = parallaxStateRef.current;
      state.currentY += (state.targetY - state.currentY) * 0.08;

      const layers = section.querySelectorAll<HTMLElement>("[data-services-parallax]");
      layers.forEach((layer) => {
        const depth = Number(layer.dataset.depth ?? "0.3");
        layer.style.transform = `translate3d(0, ${state.currentY * depth * -0.12}px, 0)`;
      });

      requestAnimationFrame(animate);
    };

    updateTarget();
    window.addEventListener("scroll", updateTarget, { passive: true });
    const frame = requestAnimationFrame(animate);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = (entry.target as HTMLElement).dataset.serviceId;
          if (id) {
            setVisibleCards((current) => (current[id] ? current : { ...current, [id]: true }));
          }
        });
      },
      { threshold: 0.2, rootMargin: "0px 0px -10% 0px" }
    );

    section.querySelectorAll<HTMLElement>("[data-service-card]").forEach((card) => observer.observe(card));

    return () => {
      window.removeEventListener("scroll", updateTarget);
      window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <style>{`
        @keyframes servicesFloat {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(0, -8px, 0); }
        }

        .services-float {
          animation: servicesFloat 8s ease-in-out infinite;
          will-change: transform;
        }
      `}</style>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-sky-500 to-blue-600 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl font-bold mb-4">Our Cleaning Services</h1>
          <p className="text-xl text-sky-100 max-w-3xl mx-auto mb-8">
            Professional cleaning solutions for every need. All services performed by verified, highly-rated professionals with years of experience.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 text-sky-100">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              <span>500+ Verified Cleaners</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              <span>10,000+ Happy Customers</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              <span>4.9★ Average Rating</span>
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section ref={servicesSectionRef} className="relative py-16 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            data-services-parallax
            data-depth="0.18"
            className="absolute -top-20 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-sky-200/40 blur-3xl"
          />
          <div
            data-services-parallax
            data-depth="0.28"
            className="absolute top-40 -left-16 h-56 w-56 rounded-full bg-emerald-200/35 blur-3xl"
          />
          <div
            data-services-parallax
            data-depth="0.36"
            className="absolute bottom-24 -right-20 h-64 w-64 rounded-full bg-violet-200/30 blur-3xl"
          />
          <div
            data-services-parallax
            data-depth="0.42"
            className="absolute inset-x-0 top-20 flex justify-center gap-10 text-sky-200/80"
          >
            {[...Array(5)].map((_, i) => (
              <Sparkles key={i} className="h-5 w-5 services-float" style={{ animationDelay: `${i * 0.35}s` }} />
            ))}
          </div>
          <Circle data-services-parallax data-depth="0.22" className="absolute bottom-10 left-1/4 h-4 w-4 text-white/70 fill-current" />
          <Circle data-services-parallax data-depth="0.32" className="absolute top-28 right-1/4 h-3 w-3 text-white/70 fill-current" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-8">
            {services.map((svc, index) => (
              <div
                key={svc.id}
                data-service-card
                data-service-id={svc.id}
                className="bg-white rounded-3xl shadow-lg hover:shadow-xl overflow-hidden border border-gray-100 will-change-transform"
                style={{
                  opacity: visibleCards[svc.id] ? 1 : 0,
                  transform: visibleCards[svc.id] ? "translate3d(0, 0, 0)" : "translate3d(0, 40px, 0)",
                  transitionProperty: "opacity, transform, box-shadow",
                  transitionDuration: "700ms",
                  transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
                  transitionDelay: `${index * 110}ms`,
                }}
                onMouseEnter={(event) => {
                  if (visibleCards[svc.id]) {
                    event.currentTarget.style.transform = "translate3d(0, -2px, 0) scale(1.03)";
                  }
                }}
                onMouseLeave={(event) => {
                  event.currentTarget.style.transform = visibleCards[svc.id]
                    ? "translate3d(0, 0, 0)"
                    : "translate3d(0, 40px, 0)";
                }}
              >
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-0">
                  {/* Service Image & Info */}
                  <div className="relative h-64 lg:h-auto overflow-hidden">
                    <img src={svc.img} alt={svc.title} className="w-full h-full object-cover" />
                    <div className={`absolute inset-0 bg-gradient-to-br ${svc.color} opacity-70`} />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/25 via-transparent to-white/10" />
                    <div className="absolute inset-0 p-6 flex flex-col justify-between">
                      <div className="services-float">
                        <span className="inline-block bg-white/20 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs font-semibold mb-3">
                          {svc.duration}
                        </span>
                        <h3 className="text-white text-3xl font-bold mb-2">{svc.title}</h3>
                        <p className="text-white/90 text-sm">{svc.fullDesc}</p>
                      </div>
                      <div className="flex items-end justify-between">
                        <div className="services-float" style={{ animationDelay: "0.2s" }}>
                          <p className="text-white/80 text-xs mb-1">Starting from</p>
                          <p className="text-white text-4xl font-bold">{svc.price}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Features & Details */}
                  <div className="p-6 lg:p-8">
                    <h4 className="text-gray-800 font-bold text-lg mb-4">What's Included</h4>
                    <ul className="space-y-2.5">
                      {svc.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                          <span className="text-gray-700 text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <Link
                      to={`/service/${svc.id}`}
                      className="mt-6 w-full flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-600 text-white py-3 rounded-xl transition-all shadow-md hover:shadow-lg font-semibold"
                    >
                      View Details <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>

                  {/* Available Cleaners */}
                  <div className="bg-gray-50 p-6 lg:p-8 border-l border-gray-100">
                    <div className="flex items-center gap-2 mb-5">
                      <Users className="w-5 h-5 text-sky-600" />
                      <h4 className="text-gray-800 font-bold text-lg">Available Cleaners</h4>
                    </div>
                    <div className="space-y-4">
                      {svc.cleaners.map((cleaner, i) => (
                        <div key={i} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-200 hover:border-sky-300 transition-colors">
                          <img
                            src={cleaner.img}
                            alt={cleaner.name}
                            className="w-12 h-12 rounded-full object-cover border-2 border-sky-100"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 mb-0.5">
                              <p className="text-gray-800 font-semibold text-sm truncate">{cleaner.name}</p>
                              {cleaner.verified && (
                                <CheckCircle2 className="w-4 h-4 text-sky-500 flex-shrink-0" />
                              )}
                            </div>
                            <div className="flex items-center gap-3 text-xs">
                              <div className="flex items-center gap-1">
                                <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                                <span className="text-gray-700 font-semibold">{cleaner.rating}</span>
                              </div>
                              <span className="text-gray-500">{cleaner.jobs} jobs</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    {svc.cleaners.length > 2 && (
                      <p className="text-center text-sky-600 text-sm font-semibold mt-4">
                        +{svc.cleaners.length - 2} more available
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* CTA Section */}
          <div className="mt-16 text-center bg-gradient-to-r from-sky-500 to-blue-600 rounded-3xl p-10 text-white">
            <h3 className="text-3xl font-bold mb-3">Ready to Get Started?</h3>
            <p className="text-sky-100 mb-6 max-w-2xl mx-auto">
              Book your first cleaning service today and experience the CleanSwift difference. All our cleaners are verified, insured, and highly rated.
            </p>
            {isLoggedIn ? (
              <Link
                to="/book"
                className="inline-flex items-center gap-2 bg-white text-sky-600 px-8 py-4 rounded-2xl font-bold text-lg hover:bg-gray-50 transition-all shadow-lg hover:shadow-xl"
              >
                Book Now <ArrowRight className="w-5 h-5" />
              </Link>
            ) : (
              <button
                onClick={handleBookNow}
                className="inline-flex items-center gap-2 bg-white text-sky-600 px-8 py-4 rounded-2xl font-bold text-lg hover:bg-gray-50 transition-all shadow-lg hover:shadow-xl"
              >
                Book Now <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
