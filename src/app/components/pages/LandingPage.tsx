import { type MouseEvent, useEffect, useRef } from "react";
import { Link } from "react-router";
import {
  Star,
  ArrowRight,
  CheckCircle2,
  Users,
  Shield,
  Clock,
  ChevronRight,
  Quote,
  Sparkles,
  Gift,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "../AuthContext";

const HERO_IMG = "https://images.unsplash.com/photo-1648475235027-21cd0ed83671?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjbGVhbiUyMG1vZGVybiUyMGhvbWUlMjBpbnRlcmlvciUyMGxpdmluZyUyMHJvb218ZW58MXx8fHwxNzczOTg4MzQ3fDA&ixlib=rb-4.1.0&q=80&w=1080";
const CLEANER_IMG = "https://images.unsplash.com/photo-1581578949510-fa7315c4c350?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBob3VzZSUyMGNsZWFuaW5nJTIwc2VydmljZXxlbnwxfHx8fDE3NzM5MDQyOTh8MA&ixlib=rb-4.1.0&q=80&w=1080";

const services = [
  {
    id: "basic",
    title: "Basic Cleaning",
    desc: "Perfect for regular maintenance and everyday freshness.",
    fullDesc: "Our Basic Cleaning service covers all essential cleaning tasks to keep your home fresh and tidy. Ideal for weekly or bi-weekly maintenance.",
    price: "₱799",
    duration: "2-3 hours",
    color: "from-sky-400 to-sky-600",
    icon: "",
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
    icon: "",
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
    icon: "",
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

const steps = [
  { step: "1", title: "Book", desc: "Choose your service, date, time, and address in just a few taps.", icon: "", color: "bg-sky-100 text-sky-600" },
  { step: "2", title: "Clean", desc: "A verified professional cleaner arrives and gets to work.", icon: "", color: "bg-green-100 text-green-600" },
  { step: "3", title: "Relax", desc: "Enjoy your spotless home while we handle everything.", icon: "", color: "bg-violet-100 text-violet-600" },
  { step: "2", title: "Clean", desc: "A verified professional cleaner arrives and gets to work.", icon: "🧽", color: "bg-green-100 text-green-600" },
  { step: "3", title: "Relax", desc: "Enjoy your spotless home while we handle everything.", icon: "😌", color: "bg-violet-100 text-violet-600" },
];

const testimonials = [
  { name: "Maria Santos", role: "Homeowner, QC", rating: 5, text: "CleanSwift is amazing! The cleaners are professional and thorough. My house has never looked better. Booking is so easy through the app!" },
  { name: "James Reyes", role: "Office Manager, BGC", rating: 5, text: "We use CleanSwift for our office every week. Reliable, punctual, and they do a fantastic job. Highly recommend the Pro plan!" },
  { name: "Anna Cruz", role: "Condo Owner, Makati", rating: 4, text: "Booked a move-out cleaning and they did a wonderful job. Got my full security deposit back. Will definitely use again!" },
];

const stats = [
  { value: "10K+", label: "Happy Clients" },
  { value: "500+", label: "Verified Cleaners" },
  { value: "4.9★", label: "Average Rating" },
  { value: "50K+", label: "Bookings Done" },
];

export function LandingPage() {
  const { isLoggedIn, openAuthModal } = useAuth();
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroImageWrapRef = useRef<HTMLDivElement | null>(null);
  const heroCardRef = useRef<HTMLDivElement | null>(null);
  const heroGlowTopRef = useRef<HTMLDivElement | null>(null);
  const heroGlowBottomRef = useRef<HTMLDivElement | null>(null);
  const heroBadgeRef = useRef<HTMLDivElement | null>(null);
  const heroStatsRef = useRef<HTMLDivElement | null>(null);
  const heroMotionRef = useRef({
    currentX: 0,
    currentY: 0,
    targetX: 0,
    targetY: 0,
    currentScrollY: 0,
    targetScrollY: 0,
  });
  const heroFrameRef = useRef<number | null>(null);
  const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

  useEffect(() => {
    const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;
    const updateScrollTarget = () => {
      heroMotionRef.current.targetScrollY = window.scrollY;
    };

    updateScrollTarget();
    window.addEventListener("scroll", updateScrollTarget, { passive: true });

    const animate = (timestamp: number) => {
      const state = heroMotionRef.current;

      state.currentX = lerp(state.currentX, state.targetX, 0.08);
      state.currentY = lerp(state.currentY, state.targetY, 0.08);
      state.currentScrollY = lerp(state.currentScrollY, state.targetScrollY, 0.06);

      const section = heroSectionRef.current;
      const rect = section?.getBoundingClientRect();
      const viewportHeight = window.innerHeight || 1;
      const scrollProgress = rect ? clamp(1 - rect.top / viewportHeight, 0, 1) : 0;
      const sectionDepth = (scrollProgress - 0.5) * 2;
      const scrollWave = scrollProgress * 2 - 1;
      const scrollShift = state.currentScrollY;
      const time = timestamp / 1000;

      const glowFloat = Math.sin(time * 0.55) * 2;
      const cardFloat = Math.sin(time * 1.1) * 4;
      const badgeFloat = Math.cos(time * 1.25) * 3;

      if (heroGlowTopRef.current) {
        heroGlowTopRef.current.style.transform = `translate3d(${state.currentX * 10}px, ${state.currentY * 8 + glowFloat + scrollShift * 0.03 + scrollWave * 18}px, 0)`;
      }
      if (heroGlowBottomRef.current) {
        heroGlowBottomRef.current.style.transform = `translate3d(${state.currentX * -8}px, ${state.currentY * -6 - glowFloat - scrollShift * 0.025 - scrollWave * 14}px, 0)`;
      }
      if (heroImageWrapRef.current) {
        heroImageWrapRef.current.style.transform = `translate3d(${state.currentX * 18}px, ${state.currentY * 12 + scrollShift * 0.09 + scrollWave * -44}px, 0) scale(1.03) rotateX(${state.currentY * -4}deg) rotateY(${state.currentX * 6}deg)`;
      }
      if (heroCardRef.current) {
        heroCardRef.current.style.transform = `translate3d(${state.currentX * -28}px, ${state.currentY * -18 + cardFloat + scrollShift * 0.12 + scrollWave * 52}px, 0) rotateX(${state.currentY * 3}deg) rotateY(${state.currentX * -4}deg)`;
      }
      if (heroBadgeRef.current) {
        heroBadgeRef.current.style.transform = `translate3d(${state.currentX * 24}px, ${state.currentY * -16 + badgeFloat + scrollShift * 0.1 + scrollWave * 38}px, 0) rotateX(${state.currentY * 2}deg) rotateY(${state.currentX * 3}deg)`;
      }
      if (heroStatsRef.current) {
        heroStatsRef.current.style.transform = `translate3d(${state.currentX * -18}px, ${state.currentY * 10 + cardFloat * 0.6 + scrollShift * 0.085 + scrollWave * 28}px, 0) rotateX(${state.currentY * 2}deg) rotateY(${state.currentX * -3}deg)`;
      }

      heroFrameRef.current = window.requestAnimationFrame(animate);
    };

    heroFrameRef.current = window.requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("scroll", updateScrollTarget);
      if (heroFrameRef.current) window.cancelAnimationFrame(heroFrameRef.current);
    };
  }, []);

  const handleHeroMove = (event: MouseEvent<HTMLElement>) => {
    const section = heroSectionRef.current;
    if (!section) return;

    const rect = section.getBoundingClientRect();
    const x = clamp((event.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5);
    const y = clamp((event.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5);

    heroMotionRef.current.targetX = x;
    heroMotionRef.current.targetY = y;
  };

  const resetHeroMove = () => {
    heroMotionRef.current.targetX = 0;
    heroMotionRef.current.targetY = 0;
  };

  const handleBookNow = () => {
    if (!isLoggedIn) openAuthModal("/book");
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            (e.target as HTMLElement).classList.add("visible");
          }
        });
      },
      { threshold: 0.12 }
    );
    const targets = document.querySelectorAll(".scroll-3d");
    targets.forEach((el) => observer.observe(el));

    const cleanerImgEl = document.querySelector<HTMLElement>(".parallax-img");
    const onScroll = () => {
      if (!cleanerImgEl) return;
      const rect = cleanerImgEl.getBoundingClientRect();
      const progress = clamp((window.innerHeight - rect.top) / window.innerHeight, 0, 1);
      cleanerImgEl.style.transform = `scale(1.08) translateY(${(progress - 0.5) * -28}px)`;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div className="overflow-x-hidden">
      <section className="relative overflow-hidden bg-gradient-to-b from-[#03071a] via-[#05101f] to-[#060d1a] py-24">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-1/2 h-[700px] w-[1000px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-600/10 blur-[140px]" />
          <div className="absolute right-0 top-0 h-96 w-96 rounded-full bg-indigo-500/10 blur-3xl" />
          <div className="absolute bottom-0 left-0 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
          <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.02) 1px,transparent 1px)', backgroundSize: '28px 28px' }} />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-sky-500/20 bg-sky-500/10 px-5 py-2 text-sm font-semibold text-sky-300">
            <Sparkles className="h-4 w-4" /> Smart Cleaning Platform
          </div>
          <h2 className="mb-4 text-5xl font-black tracking-tight text-white sm:text-6xl">
            Experience Smart{" "}
            <span className="bg-gradient-to-r from-sky-400 to-emerald-400 bg-clip-text text-transparent">Cleaning</span>
          </h2>
          <p className="mx-auto mb-20 max-w-xl text-lg text-slate-400">Book, track, and manage cleaning services in real-time with ease.</p>
          <div className="relative flex items-end justify-center" style={{ perspective: '1400px', height: '580px' }}>
            {/* Left phone */}
            <div className="absolute" style={{ left: 'calc(50% - 290px)', bottom: 0, transform: 'perspective(1400px) rotateY(30deg) rotateX(6deg) rotateZ(-3deg) translateZ(-100px)', filter: 'drop-shadow(-20px 40px 60px rgba(0,0,0,0.8))' }}>
              <div style={{ width: '216px', height: '452px', borderRadius: '42px', background: 'linear-gradient(150deg,#1c1c1e,#2a2a2e)', border: '2px solid rgba(255,255,255,0.1)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12)', position: 'relative', opacity: 0.65 }}>
                <div style={{ position:'absolute',left:'-3px',top:'88px',width:'3px',height:'30px',background:'#3a3a3c',borderRadius:'2px 0 0 2px' }} />
                <div style={{ position:'absolute',left:'-3px',top:'128px',width:'3px',height:'30px',background:'#3a3a3c',borderRadius:'2px 0 0 2px' }} />
                <div style={{ position:'absolute',right:'-3px',top:'108px',width:'3px',height:'54px',background:'#3a3a3c',borderRadius:'0 2px 2px 0' }} />
                <div style={{ position:'absolute',inset:'7px',borderRadius:'37px',overflow:'hidden',background:'#000' }}>
                  <div style={{ position:'absolute',top:'12px',left:'50%',transform:'translateX(-50%)',width:'10px',height:'10px',background:'#111',borderRadius:'50%',zIndex:10 }} />
                  <div style={{ width:'100%',height:'100%',background:'linear-gradient(160deg,#0f172a,#1e293b)',display:'flex',flexDirection:'column',padding:'38px 14px 14px' }}>
                    <div style={{ color:'#94a3b8',fontSize:'10px',marginBottom:'4px' }}>Services</div>
                    <div style={{ color:'#fff',fontSize:'13px',fontWeight:700,marginBottom:'12px' }}>Book Cleaning</div>
                    <div style={{ background:'linear-gradient(135deg,#0ea5e9,#0284c7)',borderRadius:'14px',padding:'12px',marginBottom:'8px',boxShadow:'0 6px 20px rgba(14,165,233,0.3)' }}>
                      <div style={{ color:'#bae6fd',fontSize:'9px' }}>Basic Cleaning</div>
                      <div style={{ color:'#fff',fontSize:'13px',fontWeight:700 }}>₱799</div>
                      <div style={{ color:'rgba(255,255,255,0.6)',fontSize:'9px',marginTop:'2px' }}>2–3 hours</div>
                    </div>
                    <div style={{ background:'rgba(255,255,255,0.05)',borderRadius:'14px',padding:'12px',marginBottom:'8px',border:'1px solid rgba(255,255,255,0.07)' }}>
                      <div style={{ color:'#a7f3d0',fontSize:'9px' }}>Deep Cleaning</div>
                      <div style={{ color:'#fff',fontSize:'13px',fontWeight:700 }}>₱1,499</div>
                    </div>
                    <div style={{ marginTop:'auto',background:'linear-gradient(135deg,#22c55e,#16a34a)',borderRadius:'12px',padding:'9px',textAlign:'center',color:'#fff',fontSize:'11px',fontWeight:700,boxShadow:'0 4px 16px rgba(34,197,94,0.3)' }}>Book Now</div>
                  </div>
                  <div style={{ position:'absolute',inset:0,background:'linear-gradient(130deg,rgba(255,255,255,0.07) 0%,transparent 50%)',pointerEvents:'none' }} />
                </div>
              </div>
            </div>
            {/* Center phone */}
            <div className="relative" style={{ zIndex: 10, transform: 'perspective(1400px) rotateX(8deg) translateY(-30px)', filter: 'drop-shadow(0 70px 90px rgba(0,0,0,0.9)) drop-shadow(0 0 50px rgba(14,165,233,0.18))' }}>
              <div style={{ width: '262px', height: '548px', borderRadius: '50px', background: 'linear-gradient(160deg,#242428,#1a1a1e)', border: '2px solid rgba(255,255,255,0.18)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22), inset 0 -1px 0 rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.04)', position: 'relative' }}>
                <div style={{ position:'absolute',left:'-4px',top:'112px',width:'4px',height:'34px',background:'#3a3a3c',borderRadius:'2px 0 0 2px' }} />
                <div style={{ position:'absolute',left:'-4px',top:'158px',width:'4px',height:'34px',background:'#3a3a3c',borderRadius:'2px 0 0 2px' }} />
                <div style={{ position:'absolute',right:'-4px',top:'132px',width:'4px',height:'66px',background:'#3a3a3c',borderRadius:'0 2px 2px 0' }} />
                <div style={{ position:'absolute',bottom:'14px',left:'50%',transform:'translateX(-50%)',width:'90px',height:'4px',background:'rgba(255,255,255,0.25)',borderRadius:'2px' }} />
                <div style={{ position:'absolute',inset:'9px',borderRadius:'43px',overflow:'hidden',background:'#000' }}>
                  <div style={{ position:'absolute',top:'14px',left:'50%',transform:'translateX(-50%)',width:'13px',height:'13px',background:'#141414',borderRadius:'50%',zIndex:10,boxShadow:'0 0 0 2px rgba(0,0,0,0.5)' }} />
                  <div style={{ width:'100%',height:'100%',background:'linear-gradient(160deg,#06101e 0%,#0d1b2e 50%,#071524 100%)',display:'flex',flexDirection:'column',padding:'44px 16px 22px' }}>
                    <div style={{ color:'#38bdf8',fontSize:'11px',fontWeight:600,marginBottom:'2px',letterSpacing:'0.08em' }}>CLEANSWIFT</div>
                    <div style={{ color:'#fff',fontSize:'17px',fontWeight:800,marginBottom:'16px' }}>Dashboard</div>
                    <div style={{ background:'linear-gradient(135deg,#0ea5e9 0%,#0369a1 100%)',borderRadius:'18px',padding:'15px',marginBottom:'10px',boxShadow:'0 10px 30px rgba(14,165,233,0.35)' }}>
                      <div style={{ color:'rgba(255,255,255,0.65)',fontSize:'10px',marginBottom:'4px' }}>Next Booking</div>
                      <div style={{ color:'#fff',fontSize:'14px',fontWeight:700 }}>Basic Cleaning</div>
                      <div style={{ color:'#bae6fd',fontSize:'10px',marginTop:'4px',display:'flex',alignItems:'center',gap:'4px' }}>Today 2:00 PM · Confirmed ✓</div>
                    </div>
                    <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:'8px',marginBottom:'10px' }}>
                      <div style={{ background:'rgba(255,255,255,0.06)',borderRadius:'14px',padding:'11px',border:'1px solid rgba(255,255,255,0.09)' }}>
                        <div style={{ color:'#34d399',fontSize:'9px',marginBottom:'3px' }}>Rating</div>
                        <div style={{ color:'#fff',fontSize:'14px',fontWeight:700 }}>4.9 ★</div>
                      </div>
                      <div style={{ background:'rgba(255,255,255,0.06)',borderRadius:'14px',padding:'11px',border:'1px solid rgba(255,255,255,0.09)' }}>
                        <div style={{ color:'#34d399',fontSize:'9px',marginBottom:'3px' }}>Bookings</div>
                        <div style={{ color:'#fff',fontSize:'14px',fontWeight:700 }}>12</div>
                      </div>
                    </div>
                    <div style={{ background:'rgba(255,255,255,0.04)',borderRadius:'14px',padding:'11px',border:'1px solid rgba(255,255,255,0.07)',marginBottom:'10px' }}>
                      <div style={{ color:'#94a3b8',fontSize:'9px',marginBottom:'7px' }}>Cleaner on the way</div>
                      <div style={{ height:'6px',background:'rgba(255,255,255,0.08)',borderRadius:'3px',overflow:'hidden' }}>
                        <div style={{ width:'65%',height:'100%',background:'linear-gradient(90deg,#0ea5e9,#22c55e)',borderRadius:'3px' }} />
                      </div>
                    </div>
                    <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:'7px',marginTop:'auto' }}>
                      <div style={{ background:'linear-gradient(135deg,#22c55e,#16a34a)',borderRadius:'12px',padding:'10px',textAlign:'center',color:'#fff',fontSize:'11px',fontWeight:700,boxShadow:'0 4px 14px rgba(34,197,94,0.3)' }}>Book</div>
                      <div style={{ background:'rgba(255,255,255,0.07)',borderRadius:'12px',padding:'10px',textAlign:'center',color:'#94a3b8',fontSize:'11px',fontWeight:600,border:'1px solid rgba(255,255,255,0.07)' }}>Track</div>
                    </div>
                  </div>
                  <div style={{ position:'absolute',inset:0,background:'linear-gradient(130deg,rgba(255,255,255,0.08) 0%,transparent 48%)',pointerEvents:'none' }} />
                </div>
              </div>
            </div>
            {/* Right phone */}
            <div className="absolute" style={{ right: 'calc(50% - 290px)', bottom: 0, transform: 'perspective(1400px) rotateY(-30deg) rotateX(6deg) rotateZ(3deg) translateZ(-100px)', filter: 'drop-shadow(20px 40px 60px rgba(0,0,0,0.8))' }}>
              <div style={{ width: '216px', height: '452px', borderRadius: '42px', background: 'linear-gradient(150deg,#1c1c1e,#2a2a2e)', border: '2px solid rgba(255,255,255,0.1)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12)', position: 'relative', opacity: 0.65 }}>
                <div style={{ position:'absolute',left:'-3px',top:'88px',width:'3px',height:'30px',background:'#3a3a3c',borderRadius:'2px 0 0 2px' }} />
                <div style={{ position:'absolute',left:'-3px',top:'128px',width:'3px',height:'30px',background:'#3a3a3c',borderRadius:'2px 0 0 2px' }} />
                <div style={{ position:'absolute',right:'-3px',top:'108px',width:'3px',height:'54px',background:'#3a3a3c',borderRadius:'0 2px 2px 0' }} />
                <div style={{ position:'absolute',inset:'7px',borderRadius:'37px',overflow:'hidden',background:'#000' }}>
                  <div style={{ position:'absolute',top:'12px',left:'50%',transform:'translateX(-50%)',width:'10px',height:'10px',background:'#111',borderRadius:'50%',zIndex:10 }} />
                  <div style={{ width:'100%',height:'100%',background:'linear-gradient(160deg,#0c1a0e,#122018)',display:'flex',flexDirection:'column',padding:'38px 14px 14px' }}>
                    <div style={{ color:'#86efac',fontSize:'10px',marginBottom:'4px' }}>Live Tracking</div>
                    <div style={{ color:'#fff',fontSize:'13px',fontWeight:700,marginBottom:'12px' }}>Cleaner Nearby</div>
                    <div style={{ flex:1,background:'rgba(255,255,255,0.04)',borderRadius:'14px',marginBottom:'8px',position:'relative',overflow:'hidden',border:'1px solid rgba(255,255,255,0.06)' }}>
                      <div style={{ position:'absolute',inset:0,background:'radial-gradient(circle at 50% 50%,rgba(34,197,94,0.14) 0%,transparent 70%)' }} />
                      <div style={{ position:'absolute',top:'35%',left:'42%',width:'18px',height:'18px',background:'#22c55e',borderRadius:'50%',boxShadow:'0 0 0 5px rgba(34,197,94,0.22),0 0 0 10px rgba(34,197,94,0.08)' }} />
                      <div style={{ position:'absolute',top:'55%',left:'55%',width:'10px',height:'10px',background:'#38bdf8',borderRadius:'50%',boxShadow:'0 0 0 3px rgba(56,189,248,0.2)' }} />
                    </div>
                    <div style={{ background:'rgba(255,255,255,0.06)',borderRadius:'12px',padding:'10px',border:'1px solid rgba(255,255,255,0.07)' }}>
                      <div style={{ color:'#86efac',fontSize:'9px',marginBottom:'2px' }}>ETA</div>
                      <div style={{ color:'#fff',fontSize:'12px',fontWeight:700 }}>8 min away</div>
                    </div>
                  </div>
                  <div style={{ position:'absolute',inset:0,background:'linear-gradient(130deg,rgba(255,255,255,0.07) 0%,transparent 50%)',pointerEvents:'none' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        @keyframes heroPulseFloat {
          0%, 100% {
            transform: translate3d(0, 0, 0);
          }
          50% {
            transform: translate3d(0, -6px, 0);
          }
        }

        @keyframes heroPulseFloatBadge {
          0%, 100% {
            transform: translate3d(0, 0, 0);
          }
          50% {
            transform: translate3d(0, -4px, 0);
          }
        }

        .hero-parallax-float {
          animation: heroPulseFloat 7s ease-in-out infinite;
          will-change: transform;
        }

        .hero-parallax-float--badge {
          animation: heroPulseFloatBadge 8.5s ease-in-out infinite;
          will-change: transform;
        }

        .scroll-3d {
          opacity: 0;
          transform: perspective(800px) translateY(48px) rotateX(14deg) scale(0.97);
          transition: opacity 0.7s cubic-bezier(0.22,1,0.36,1), transform 0.7s cubic-bezier(0.22,1,0.36,1);
          will-change: transform, opacity;
        }
        .scroll-3d.visible {
          opacity: 1;
          transform: perspective(800px) translateY(0) rotateX(0deg) scale(1);
        }

        .parallax-img {
          transition: transform 0.1s linear;
          will-change: transform;
        }
      `}</style>
      {/* Hero Section */}
      <section
        ref={heroSectionRef}
        onMouseMove={handleHeroMove}
        onMouseLeave={resetHeroMove}
        className="relative bg-gradient-to-br from-sky-50 via-white to-green-50 pt-20 pb-24 overflow-hidden lg:min-h-[125vh]"
        style={{ perspective: "1200px" }}
      >
        <div
          ref={heroGlowTopRef}
          className="absolute top-0 right-0 w-96 h-96 bg-sky-200/30 rounded-full blur-3xl -z-0"
          style={{ willChange: "transform" }}
        />
        <div
          ref={heroGlowBottomRef}
          className="absolute bottom-0 left-0 w-96 h-96 bg-green-200/30 rounded-full blur-3xl -z-0"
          style={{ willChange: "transform" }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            <div className="text-left">
              <div className="inline-flex items-center gap-2 bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 px-5 py-2.5 rounded-full mb-8 shadow-sm">
                <Sparkles className="w-5 h-5" />
                <span style={{ fontSize: "0.9rem", fontWeight: 700 }}>Trusted by 10,000+ Happy Customers</span>
              </div>
              <h1 className="text-gray-800 mb-6" style={{ fontSize: "clamp(2.75rem, 5.5vw, 4.5rem)", fontWeight: 900, lineHeight: 1.05, letterSpacing: "-0.02em" }}>
                Your Home, <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-500 via-blue-500 to-green-500">Spotless</span> & Fresh
              </h1>
              <p className="text-gray-600 mb-10 max-w-xl" style={{ fontSize: "1.2rem", lineHeight: 1.75 }}>
                Professional cleaning services at your fingertips. Book trusted cleaners in seconds and enjoy a sparkling home without lifting a finger.
              </p>
              <div className="flex flex-wrap gap-4">
                {isLoggedIn ? (
                  <Link
                    to="/book"
                    className="flex items-center gap-2 bg-green-500 hover:bg-green-400 text-white px-8 py-4 rounded-2xl transition-all hover:shadow-lg hover:-translate-y-0.5"
                    style={{ fontWeight: 600, fontSize: "1rem" }}
                  >
                    Book a Cleaning <ArrowRight className="w-5 h-5" />
                  </Link>
                ) : (
                  <button
                    onClick={handleBookNow}
                    className="flex items-center gap-2 bg-green-500 hover:bg-green-400 text-white px-8 py-4 rounded-2xl transition-all hover:shadow-lg hover:-translate-y-0.5"
                    style={{ fontWeight: 600, fontSize: "1rem" }}
                  >
                    Book a Cleaning <ArrowRight className="w-5 h-5" />
                  </button>
                )}
                <Link
                  to="/service/basic"
                  className="flex items-center gap-2 bg-white hover:bg-gray-50 text-sky-600 px-8 py-4 rounded-2xl transition-all shadow-lg hover:shadow-xl border-2 border-white"
                  style={{ fontWeight: 700, fontSize: "1rem" }}
                >
                  See Services <ChevronRight className="w-5 h-5" />
                </Link>
              </div>
              <div className="flex items-center gap-6 mt-8">
                <div className="flex -space-x-2">
                  {["M", "J", "A", "R"].map((l, i) => (
                    <div key={i} className="w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center text-sky-600 border-2 border-sky-100" style={{ fontSize: "0.85rem", fontWeight: 700 }}>
                      {l}
                    </div>
                  ))}
                </div>
                <div>
                  <div className="flex text-yellow-400 mb-1">
                    {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-yellow-400 drop-shadow" />)}
                  </div>
                  <p className="text-gray-800 font-semibold bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full shadow-sm" style={{ fontSize: "0.85rem" }}>4.9/5 from 2,000+ reviews</p>
                </div>
              </div>
            </div>
            <div className="hidden lg:block relative lg:sticky lg:top-24 self-start">
              <div
                ref={heroGlowTopRef}
                className="absolute -top-8 -right-6 w-56 h-56 rounded-full bg-sky-300/25 blur-3xl"
                style={{ willChange: "transform" }}
              />
              <div
                ref={heroGlowBottomRef}
                className="absolute -bottom-10 -left-10 w-64 h-64 rounded-full bg-green-300/25 blur-3xl"
                style={{ willChange: "transform" }}
              />
              <div
                ref={heroImageWrapRef}
                className="relative rounded-[2rem] overflow-hidden shadow-[0_24px_80px_rgba(15,23,42,0.18)] transition-transform duration-200 ease-out border border-white/70 bg-white/80"
                style={{ height: "480px", willChange: "transform" }}
              >
                <img src={HERO_IMG} alt="Clean home" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/30 via-slate-900/5 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-white/30 via-white/10 to-transparent" />
                <div className="absolute inset-0 ring-1 ring-white/30 rounded-[2rem]" />
              </div>

              <div
                ref={heroBadgeRef}
                className="absolute top-6 left-6 bg-white/90 backdrop-blur-md rounded-2xl shadow-lg px-4 py-3 flex items-center gap-3 border border-white/70 transition-transform duration-200 ease-out"
                style={{ willChange: "transform" }}
              >
                <div className="hero-parallax-float hero-parallax-float--badge flex items-center gap-3">
                  <div className="w-10 h-10 bg-sky-100 rounded-xl flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-sky-500" />
                  </div>
                  <div>
                    <p className="text-gray-800" style={{ fontSize: "0.8rem", fontWeight: 700 }}>Live booking</p>
                    <p className="text-gray-500" style={{ fontSize: "0.7rem" }}>Smooth pointer depth</p>
                  </div>
                </div>
              </div>

              <div
                ref={heroStatsRef}
                className="absolute top-10 right-6 bg-white/90 backdrop-blur-md rounded-2xl shadow-lg px-4 py-3 flex items-center gap-3 border border-white/70 transition-transform duration-200 ease-out"
                style={{ willChange: "transform" }}
              >
                <div className="flex flex-col gap-1">
                  <p className="text-gray-800" style={{ fontSize: "0.8rem", fontWeight: 700 }}>4.9★ Rating</p>
                  <p className="text-gray-500" style={{ fontSize: "0.7rem" }}>500+ verified cleaners</p>
                </div>
                <div className="h-10 w-px bg-gray-200" />
                <div className="text-right">
                  <p className="text-gray-800" style={{ fontSize: "0.8rem", fontWeight: 700 }}>2 min</p>
                  <p className="text-gray-500" style={{ fontSize: "0.7rem" }}>Average booking</p>
                </div>
              </div>

              {/* Floating card */}
              <div
                ref={heroCardRef}
                className="absolute -bottom-4 -left-8 bg-white rounded-2xl shadow-xl p-4 flex items-center gap-3 transition-transform duration-200 ease-out border border-white/70"
                style={{ willChange: "transform" }}
              >
                <div className="hero-parallax-float flex items-center gap-3">
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-green-500" />
                  </div>
                  <div>
                    <p className="text-gray-800" style={{ fontSize: "0.875rem", fontWeight: 600 }}>Booking Confirmed!</p>
                    <p className="text-gray-500" style={{ fontSize: "0.75rem" }}>Today, 2:00 PM • Basic Cleaning</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white py-12 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s, i) => (
              <div key={s.label} className="text-center scroll-3d" style={{ transitionDelay: `${i * 0.1}s` }}>
                <p className="text-sky-600" style={{ fontSize: "2.5rem", fontWeight: 900, lineHeight: 1 }}>{s.value}</p>
                <p className="text-gray-700 mt-2" style={{ fontSize: "0.95rem", fontWeight: 600 }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-sky-500 mb-2" style={{ fontSize: "0.875rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em" }}>How It Works</p>
            <h2 className="text-gray-800" style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)", fontWeight: 700 }}>3 Simple Steps</h2>
            <p className="text-gray-500 mt-3 max-w-2xl mx-auto" style={{ fontSize: "1rem", lineHeight: 1.6 }}>
              Get your home sparkling clean in just a few clicks
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Step 1 - Book */}
            <div className="relative flex flex-col items-center text-center scroll-3d" style={{ transitionDelay: "0s" }}>
              <div className="relative mb-6">
                <div className="w-32 h-32 bg-sky-100 rounded-3xl flex items-center justify-center">
                  <span className="text-5xl">📅</span>
                </div>
                <div className="absolute -top-2 -right-2 w-10 h-10 bg-sky-500 rounded-full flex items-center justify-center text-white font-bold shadow-lg">
                  1
                </div>
              </div>
              <h3 className="text-gray-800 font-bold text-xl mb-2">Book</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Choose your service, date, time, and address in just a few taps.
              </p>
            </div>

            {/* Step 2 - Clean */}
            <div className="relative flex flex-col items-center text-center scroll-3d" style={{ transitionDelay: "0.13s" }}>
              <div className="relative mb-6">
                <div className="w-32 h-32 bg-green-100 rounded-3xl flex items-center justify-center">
                  <span className="text-5xl">🧽</span>
                </div>
                <div className="absolute -top-2 -right-2 w-10 h-10 bg-sky-500 rounded-full flex items-center justify-center text-white font-bold shadow-lg">
                  2
                </div>
              </div>
              <h3 className="text-gray-800 font-bold text-xl mb-2">Clean</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                A verified professional cleaner arrives and gets to work.
              </p>
            </div>

            {/* Step 3 - Relax */}
            <div className="relative flex flex-col items-center text-center scroll-3d" style={{ transitionDelay: "0.26s" }}>
              <div className="relative mb-6">
                <div className="w-32 h-32 bg-violet-100 rounded-3xl flex items-center justify-center">
                  <span className="text-5xl">😌</span>
                </div>
                <div className="absolute -top-2 -right-2 w-10 h-10 bg-sky-500 rounded-full flex items-center justify-center text-white font-bold shadow-lg">
                  3
                </div>
              </div>
              <h3 className="text-gray-800 font-bold text-xl mb-2">Relax</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Enjoy your spotless home while we handle everything.
              </p>
            </div>
          </div>
          <div className="text-center mt-16">
            {isLoggedIn ? (
              <Link to="/book" className="inline-flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white px-8 py-4 rounded-2xl transition-all shadow-lg hover:shadow-xl" style={{ fontWeight: 600, fontSize: "1.05rem" }}>
                Get Started <ArrowRight className="w-5 h-5" />
              </Link>
            ) : (
              <button onClick={handleBookNow} className="inline-flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white px-8 py-4 rounded-2xl transition-all shadow-lg hover:shadow-xl" style={{ fontWeight: 600, fontSize: "1.05rem" }}>
                Get Started <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Trust Features */}
      <section className="py-16 bg-gradient-to-br from-sky-50 to-green-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Shield, color: "text-sky-500 bg-sky-100", title: "Verified Cleaners", desc: "All cleaners undergo background checks and rigorous training before joining our team." },
              { icon: Clock, color: "text-green-500 bg-green-100", title: "On-Time Guarantee", desc: "We value your time. Our cleaners arrive on schedule or you get a discount on next booking." },
              { icon: Users, color: "text-violet-500 bg-violet-100", title: "Dedicated Support", desc: "24/7 customer support ready to assist you with any questions or concerns." },
            ].map(({ icon: Icon, color, title, desc }, i) => (
              <div key={title} className="bg-white rounded-2xl p-6 shadow-sm flex gap-4 items-start scroll-3d" style={{ transitionDelay: `${i * 0.13}s` }}>
                <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-gray-800 mb-1.5" style={{ fontWeight: 600 }}>{title}</h3>
                  <p className="text-gray-500" style={{ fontSize: "0.875rem", lineHeight: 1.6 }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cleaner Photo Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="relative rounded-3xl overflow-hidden shadow-xl scroll-3d" style={{ height: "420px" }}>
              <img src={CLEANER_IMG} alt="Professional cleaner" className="w-full h-full object-cover parallax-img" style={{ transform: "scale(1.08)" }} />
            </div>
            <div>
              <p className="text-sky-500 mb-2" style={{ fontSize: "0.875rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em" }}>Our Cleaners</p>
              <h2 className="text-gray-800 mb-4" style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)", fontWeight: 700 }}>
                Professionals You Can Trust
              </h2>
              <p className="text-gray-500 mb-6" style={{ lineHeight: 1.8 }}>
                Every CleanSwift cleaner is carefully vetted, trained, and insured. We match you with the best cleaner for your specific needs.
              </p>
              {[
                "Background-verified and trained",
                "Rated by thousands of customers",
                "Equipped with professional tools",
                "Punctual and respectful",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 mb-3">
                  <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span className="text-gray-600" style={{ fontSize: "0.9rem" }}>{item}</span>
                </div>
              ))}
              <Link to="/cleaner" className="inline-flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white px-6 py-3 rounded-xl mt-6 transition-colors" style={{ fontWeight: 600 }}>
                Meet Our Team <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-[#F0F9FF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-sky-500 mb-2" style={{ fontSize: "0.875rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em" }}>Testimonials</p>
            <h2 className="text-gray-800" style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)", fontWeight: 700 }}>What Our Customers Say</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-sm relative scroll-3d" style={{ transitionDelay: `${i * 0.13}s` }}>
                <Quote className="w-8 h-8 text-sky-200 absolute top-4 right-4" />
                <div className="flex text-yellow-400 mb-3">
                  {[...Array(t.rating)].map((_, j) => <Star key={j} className="w-4 h-4 fill-yellow-400" />)}
                </div>
                <p className="text-gray-600 mb-4" style={{ fontSize: "0.9rem", lineHeight: 1.7 }}>"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-sky-400 to-sky-600 rounded-full flex items-center justify-center text-white" style={{ fontWeight: 700 }}>
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="text-gray-800" style={{ fontSize: "0.875rem", fontWeight: 600 }}>{t.name}</p>
                    <p className="text-gray-400" style={{ fontSize: "0.75rem" }}>{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Subscription Preview */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-sky-500 mb-2" style={{ fontSize: "0.875rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em" }}>Subscription Plans</p>
            <h2 className="text-gray-800" style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)", fontWeight: 700 }}>Save More with a Plan</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              { name: "Free", price: "Pay-per-use", color: "border-gray-200", badge: "", features: ["Access to all services", "Standard booking", "Email support"] },
              { name: "Premium", price: "₱499/mo", color: "border-sky-500 ring-2 ring-sky-500", badge: "Popular", features: ["10% off every booking", "Priority booking", "24/7 chat support", "Free rescheduling"] },
              { name: "Pro", price: "₱999/mo", color: "border-green-500", badge: "", features: ["Weekly cleaning included", "Dedicated cleaner", "20% off extras", "Priority support", "Loyalty rewards"] },
            ].map((plan, i) => (
              <div key={plan.name} className={`bg-white rounded-2xl border-2 ${plan.color} p-6 relative scroll-3d`} style={{ transitionDelay: `${i * 0.13}s` }}>
                {plan.badge && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-sky-500 text-white px-4 py-1 rounded-full" style={{ fontSize: "0.75rem", fontWeight: 600 }}>
                    {plan.badge}
                  </span>
                )}
                <h3 className="text-gray-800 mb-1" style={{ fontWeight: 700, fontSize: "1.1rem" }}>{plan.name}</h3>
                <p className="text-sky-600 mb-4" style={{ fontSize: "1.3rem", fontWeight: 800 }}>{plan.price}</p>
                {plan.features.map((f) => (
                  <div key={f} className="flex items-center gap-2 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                    <span className="text-gray-600" style={{ fontSize: "0.875rem" }}>{f}</span>
                  </div>
                ))}
                <Link to="/subscription" className="mt-4 block text-center bg-sky-500 hover:bg-sky-600 text-white py-2.5 rounded-xl transition-colors" style={{ fontWeight: 600, fontSize: "0.9rem" }}>
                  Get Started
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Extra Features */}
      <section className="py-16 bg-gradient-to-br from-sky-600 to-sky-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: RefreshCw, title: "Recurring Bookings", desc: "Set up weekly or monthly cleanings and never worry about scheduling again." },
              { icon: Gift, title: "Loyalty Rewards", desc: "Earn points on every booking. Redeem them for discounts and free services." },
              { icon: Users, title: "Refer & Earn", desc: "Share CleanSwift with friends and earn ₱200 credit for every successful referral." },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-white mb-1.5" style={{ fontWeight: 600 }}>{title}</h3>
                  <p className="text-sky-100" style={{ fontSize: "0.875rem", lineHeight: 1.6 }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-20 bg-[#F0F9FF]">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-gray-800 mb-4" style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)", fontWeight: 700 }}>
            Ready for a Cleaner Home?
          </h2>
          <p className="text-gray-500 mb-8" style={{ lineHeight: 1.7 }}>
            Book your first cleaning today and experience the CleanSwift difference. First-time customers get 20% off!
          </p>
          {isLoggedIn ? (
            <Link to="/book" className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-10 py-4 rounded-2xl transition-all hover:shadow-lg" style={{ fontWeight: 700, fontSize: "1.1rem" }}>
              Book a Cleaning <ArrowRight className="w-5 h-5" />
            </Link>
          ) : (
            <button onClick={handleBookNow} className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-10 py-4 rounded-2xl transition-all hover:shadow-lg" style={{ fontWeight: 700, fontSize: "1.1rem" }}>
              Book a Cleaning <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
