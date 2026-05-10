import { useState, useEffect } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router";
import {
  Home,
  LayoutDashboard,
  CalendarCheck,
  User,
  Menu,
  X,
  Star,
  LogIn,
  LogOut,
  ChevronRight,
} from "lucide-react";
import { AuthProvider, useAuth } from "./AuthContext";
import { AuthModal } from "./AuthModal";
import { LogoutConfirmDialog } from "./LogoutConfirmDialog";
import { ChatbaseWidget } from "./chatbase/ChatbaseWidget";

const navLinks = [
  { label: "Home", path: "/" },
  { label: "Services", path: "/service/basic" },
  { label: "Subscription", path: "/subscription" },
  { label: "Dashboard", path: "/dashboard" },
];

const bottomNavItems = [
  { label: "Home", path: "/", icon: Home },
  { label: "Book", path: "/book", icon: CalendarCheck },
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Alerts", path: "/notifications", icon: User },
  { label: "Profile", path: "/profile", icon: User },
];

function LayoutContent() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [prevScrollPos, setPrevScrollPos] = useState(0);
  const [visible, setVisible] = useState(true);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isLoggedIn, user, logout, openAuthModal } = useAuth();

  const isActive = (path: string) => location.pathname === path;

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollPos = window.scrollY;
      
      // Show navbar when scrolling up, hide when scrolling down
      setVisible(prevScrollPos > currentScrollPos || currentScrollPos < 10);
      setPrevScrollPos(currentScrollPos);
      setScrolled(currentScrollPos > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [prevScrollPos]);

  const handleBookNow = () => {
    if (isLoggedIn) {
      navigate("/book");
    } else {
      openAuthModal("/book");
    }
  };

  const handleLogoutClick = () => {
    setShowLogoutConfirm(true);
  };

  const handleCancelLogout = () => {
    if (isLoggingOut) {
      return;
    }
    setShowLogoutConfirm(false);
  };

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);

    try {
      await logout();
      setShowLogoutConfirm(false);
      navigate("/login", { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F9FF] flex flex-col">
      {/* Top Navigation */}
      <header className={`bg-white shadow-sm sticky top-0 z-50 transition-transform duration-300 ${
        visible ? 'translate-y-0' : '-translate-y-full'
      } ${scrolled ? 'shadow-md' : 'shadow-sm'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <img src="/chanlogo.png" alt="CleanSwift" className="h-10 w-auto" />
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-6">
              {navLinks.filter(link => {
                if (user?.role === 'cleaner') return link.path === '/dashboard';
                return link.path !== '/dashboard' || isLoggedIn;
              }).map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`transition-colors ${
                    isActive(link.path)
                      ? "text-sky-600 border-b-2 border-sky-500 pb-0.5"
                      : "text-gray-600 hover:text-sky-600"
                  }`}
                  style={{ fontSize: "0.9rem", fontWeight: 500 }}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Desktop CTA */}
            <div className="hidden md:flex items-center gap-3">
              {isLoggedIn ? (
                <div className="flex items-center gap-2">
                  <Link
                    to="/dashboard"
                    className="flex items-center gap-2 text-gray-700 hover:text-sky-600 px-3 py-2 rounded-xl hover:bg-sky-50 transition-colors"
                    style={{ fontSize: "0.9rem", fontWeight: 500 }}
                  >
                    <div className="w-7 h-7 bg-sky-500 rounded-full flex items-center justify-center text-white" style={{ fontSize: "0.75rem", fontWeight: 700 }}>
                      {user?.name?.[0]?.toUpperCase() ?? "U"}
                    </div>
                    {user?.name}
                  </Link>
                  <button
                    onClick={handleLogoutClick}
                    className="flex items-center gap-1.5 text-gray-500 hover:text-red-500 px-3 py-2 rounded-xl hover:bg-red-50 transition-colors"
                    style={{ fontSize: "0.85rem" }}
                  >
                    <LogOut className="w-4 h-4" /> Logout
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="flex items-center gap-2 border border-sky-500 text-sky-600 hover:bg-sky-50 px-4 py-2 rounded-xl transition-colors"
                  style={{ fontSize: "0.9rem" }}
                >
                  <LogIn className="w-4 h-4" /> Sign In
                </Link>
              )}
              {user?.role !== 'cleaner' && (
                <button
                  onClick={handleBookNow}
                  className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-xl transition-colors"
                  style={{ fontSize: "0.9rem", fontWeight: 500 }}
                >
                  Book Now
                </button>
              )}
            </div>

            {/* Mobile Hamburger */}
            <button
              className="md:hidden p-2 text-gray-600 hover:text-sky-600"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {menuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 px-4 py-4 space-y-3">
            {navLinks.filter(link => {
              if (user?.role === 'cleaner') return link.path === '/dashboard';
              return link.path !== '/dashboard' || isLoggedIn;
            }).map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMenuOpen(false)}
                className={`block py-2 px-3 rounded-xl transition-colors ${
                  isActive(link.path)
                    ? "bg-sky-50 text-sky-600"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="flex gap-2 pt-2">
              {isLoggedIn ? (
                <button
                  onClick={handleLogoutClick}
                  className="flex-1 text-center border border-red-400 text-red-500 py-2 rounded-xl"
                  style={{ fontSize: "0.875rem" }}
                >
                  Logout
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 text-center border border-sky-500 text-sky-600 py-2 rounded-xl"
                >
                  Sign In
                </Link>
              )}
              {user?.role !== 'cleaner' && (
                <button
                  onClick={() => { setMenuOpen(false); handleBookNow(); }}
                  className="flex-1 text-center bg-green-500 text-white py-2 rounded-xl"
                  style={{ fontSize: "0.875rem" }}
                >
                  Book Now
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Page Content */}
      <main className="flex-1 pb-20 md:pb-0">
        <Outlet />
      </main>

      {location.pathname === "/" && <ChatbaseWidget mode="landing" />}
      {(location.pathname === "/dashboard" || location.pathname === "/customer-dashboard") && (
        <ChatbaseWidget mode="dashboard" />
      )}

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50 shadow-lg">
        <div className="flex">
          {bottomNavItems.filter(item => {
            if (user?.role === 'cleaner') return item.path === '/dashboard' || item.path === '/profile';
            const protectedPaths = ['/dashboard', '/profile'];
            return !protectedPaths.includes(item.path) || isLoggedIn;
          }).map(({ label, path, icon: Icon }) => {
            const isBookTab = path === "/book";
            if (isBookTab && !isLoggedIn) {
              return (
                <button
                  key={path}
                  onClick={() => openAuthModal("/book")}
                  className={`flex-1 flex flex-col items-center py-3 gap-1 transition-colors text-gray-400 hover:text-sky-500`}
                >
                  <Icon className="w-5 h-5" />
                  <span style={{ fontSize: "0.65rem", fontWeight: 500 }}>{label}</span>
                </button>
              );
            }
            return (
              <Link
                key={path}
                to={path}
                className={`flex-1 flex flex-col items-center py-3 gap-1 transition-colors ${
                  isActive(path) ? "text-sky-600" : "text-gray-400 hover:text-sky-500"
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive(path) ? "text-sky-600" : ""}`} />
                <span style={{ fontSize: "0.65rem", fontWeight: 500 }}>{label}</span>
                {isActive(path) && (
                  <span className="w-1 h-1 bg-sky-500 rounded-full absolute bottom-1" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      <AuthModal />

      <LogoutConfirmDialog
        open={showLogoutConfirm}
        onConfirm={handleConfirmLogout}
        onCancel={handleCancelLogout}
        loading={isLoggingOut}
      />

      {/* Footer - only on landing page */}
      {location.pathname === "/" && (
        <footer className="bg-gray-900 text-gray-300 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-sky-500 rounded-lg flex items-center justify-center">
                  <Star className="w-4 h-4 text-white fill-white" />
                </div>
                <span className="text-white" style={{ fontSize: "1.1rem", fontWeight: 700 }}>
                  CleanSwift
                </span>
              </div>
              <p className="text-gray-400" style={{ fontSize: "0.875rem" }}>
                Fast. Reliable. Clean. Your trusted home cleaning partner.
              </p>
            </div>
            <div>
              <h4 className="text-white mb-3">Services</h4>
              {["Basic Cleaning", "Deep Cleaning", "Move-in/Out", "Office Cleaning"].map((s) => (
                <Link key={s} to="/service/basic" className="block text-gray-400 hover:text-sky-400 mb-1.5" style={{ fontSize: "0.875rem" }}>
                  {s}
                </Link>
              ))}
            </div>
            <div>
              <h4 className="text-white mb-3">Company</h4>
              {["About Us", "Careers", "Blog", "Press"].map((s) => (
                <a key={s} href="#" className="block text-gray-400 hover:text-sky-400 mb-1.5" style={{ fontSize: "0.875rem" }}>
                  {s}
                </a>
              ))}
            </div>
            <div>
              <h4 className="text-white mb-3">Contact</h4>
              <p className="text-gray-400 mb-1.5" style={{ fontSize: "0.875rem" }}>support@cleanswift.ph</p>
              <p className="text-gray-400 mb-1.5" style={{ fontSize: "0.875rem" }}>+63 912 345 6789</p>
              <p className="text-gray-400" style={{ fontSize: "0.875rem" }}>Metro Manila, Philippines</p>
            </div>
          </div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-500" style={{ fontSize: "0.8rem" }}>© 2026 CleanSwift. All rights reserved.</p>
            <div className="flex gap-4">
              {["Privacy Policy", "Terms of Service", "Cookie Policy"].map((t) => (
                <a key={t} href="#" className="text-gray-500 hover:text-sky-400" style={{ fontSize: "0.8rem" }}>{t}</a>
              ))}
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

export function Layout() {
  return (
    <AuthProvider>
      <LayoutContent />
    </AuthProvider>
  );
}
