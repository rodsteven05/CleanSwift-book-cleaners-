import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { LogoutConfirmDialog } from "../LogoutConfirmDialog";
import { 
  Users, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  Shield,
  LogOut,
  Search,
  Filter,
  Download,
  MoreVertical,
  CheckCircle2,
  XCircle,
  Clock,
  Eye
} from "lucide-react";

const mockUsers = [
  { id: 1, name: "Maria Santos", email: "maria@email.com", bookings: 12, spent: 15000, status: "active", joined: "Jan 2026" },
  { id: 2, name: "Juan Dela Cruz", email: "juan@email.com", bookings: 8, spent: 9500, status: "active", joined: "Feb 2026" },
  { id: 3, name: "Ana Reyes", email: "ana@email.com", bookings: 5, spent: 6200, status: "inactive", joined: "Mar 2026" },
  { id: 4, name: "Pedro Garcia", email: "pedro@email.com", bookings: 15, spent: 18900, status: "active", joined: "Dec 2025" },
];

const mockBookings = [
  { id: 1, customer: "Maria Santos", service: "Deep Cleaning", date: "Mar 23, 2026", amount: 1499, status: "confirmed" },
  { id: 2, customer: "Juan Dela Cruz", service: "Basic Cleaning", date: "Mar 24, 2026", amount: 799, status: "pending" },
  { id: 3, customer: "Ana Reyes", service: "Office Cleaning", date: "Mar 25, 2026", amount: 1999, status: "completed" },
  { id: 4, customer: "Pedro Garcia", service: "Move-in/Move-out", date: "Mar 26, 2026", amount: 2299, status: "confirmed" },
];

const mockTransactions = [
  { id: 1, customer: "Maria Santos", amount: 1499, method: "GCash", date: "Mar 22, 2026 10:30 AM", status: "completed" },
  { id: 2, customer: "Juan Dela Cruz", amount: 799, method: "Card", date: "Mar 22, 2026 2:15 PM", status: "completed" },
  { id: 3, customer: "Ana Reyes", amount: 1999, method: "PayMaya", date: "Mar 23, 2026 9:00 AM", status: "pending" },
];

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "bookings" | "transactions">("overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    const admin = localStorage.getItem("cleanswift_admin");
    if (!admin) {
      navigate("/admin/login");
    }
  }, [navigate]);

  const handleLogout = () => {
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
      localStorage.removeItem("cleanswift_admin");
      navigate("/login", { replace: true });
      setShowLogoutConfirm(false);
    } finally {
      setIsLoggingOut(false);
    }
  };

  const stats = [
    { label: "Total Users", value: "2,547", change: "+12%", icon: Users, color: "bg-blue-500" },
    { label: "Active Bookings", value: "156", change: "+8%", icon: Calendar, color: "bg-green-500" },
    { label: "Revenue (MTD)", value: "₱487K", change: "+23%", icon: DollarSign, color: "bg-violet-500" },
    { label: "Growth Rate", value: "18.5%", change: "+5%", icon: TrendingUp, color: "bg-orange-500" },
  ];

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-orange-600 rounded-xl flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-white" style={{ fontSize: "1.1rem", fontWeight: 700 }}>Admin Dashboard</h1>
                <p className="text-slate-400" style={{ fontSize: "0.7rem" }}>CleanSwift Management Portal</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-slate-400 hover:text-white px-4 py-2 rounded-lg hover:bg-slate-700 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span style={{ fontSize: "0.875rem" }}>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="flex gap-2 mb-8 overflow-x-auto">
          {(["overview", "users", "bookings", "transactions"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2.5 rounded-xl capitalize transition-all whitespace-nowrap ${
                activeTab === tab
                  ? "bg-red-500 text-white shadow-lg"
                  : "bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white"
              }`}
              style={{ fontSize: "0.875rem", fontWeight: 600 }}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {stats.map((stat) => (
                <div key={stat.label} className="bg-slate-800 rounded-2xl p-5 border border-slate-700">
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-10 h-10 ${stat.color} rounded-xl flex items-center justify-center`}>
                      <stat.icon className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-green-400" style={{ fontSize: "0.75rem", fontWeight: 600 }}>{stat.change}</span>
                  </div>
                  <p className="text-white mb-1" style={{ fontSize: "1.75rem", fontWeight: 700 }}>{stat.value}</p>
                  <p className="text-slate-400" style={{ fontSize: "0.8rem" }}>{stat.label}</p>
                </div>
              ))}
            </div>

            {/* Charts Placeholder */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
                <h3 className="text-white mb-4" style={{ fontWeight: 700, fontSize: "1.1rem" }}>Revenue Trend</h3>
                <div className="h-64 bg-slate-900/50 rounded-xl flex items-center justify-center">
                  <p className="text-slate-500">Chart visualization</p>
                </div>
              </div>
              <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
                <h3 className="text-white mb-4" style={{ fontWeight: 700, fontSize: "1.1rem" }}>Booking Distribution</h3>
                <div className="h-64 bg-slate-900/50 rounded-xl flex items-center justify-center">
                  <p className="text-slate-500">Chart visualization</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === "users" && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
              <div className="flex gap-2">
                <button className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-4 py-2.5 rounded-xl border border-slate-700 transition-colors">
                  <Filter className="w-4 h-4" />
                  <span style={{ fontSize: "0.875rem" }}>Filter</span>
                </button>
                <button className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-4 py-2.5 rounded-xl border border-slate-700 transition-colors">
                  <Download className="w-4 h-4" />
                  <span style={{ fontSize: "0.875rem" }}>Export</span>
                </button>
              </div>
            </div>

            <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
              <table className="w-full">
                <thead className="bg-slate-900/50">
                  <tr>
                    <th className="text-left px-6 py-4 text-slate-400" style={{ fontSize: "0.75rem", fontWeight: 600 }}>USER</th>
                    <th className="text-left px-6 py-4 text-slate-400" style={{ fontSize: "0.75rem", fontWeight: 600 }}>BOOKINGS</th>
                    <th className="text-left px-6 py-4 text-slate-400" style={{ fontSize: "0.75rem", fontWeight: 600 }}>SPENT</th>
                    <th className="text-left px-6 py-4 text-slate-400" style={{ fontSize: "0.75rem", fontWeight: 600 }}>STATUS</th>
                    <th className="text-left px-6 py-4 text-slate-400" style={{ fontSize: "0.75rem", fontWeight: 600 }}>JOINED</th>
                    <th className="text-left px-6 py-4 text-slate-400" style={{ fontSize: "0.75rem", fontWeight: 600 }}>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {mockUsers.map((user) => (
                    <tr key={user.id} className="border-t border-slate-700 hover:bg-slate-700/30 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-white" style={{ fontSize: "0.875rem", fontWeight: 600 }}>{user.name}</p>
                          <p className="text-slate-400" style={{ fontSize: "0.75rem" }}>{user.email}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-white" style={{ fontSize: "0.875rem" }}>{user.bookings}</td>
                      <td className="px-6 py-4 text-white" style={{ fontSize: "0.875rem", fontWeight: 600 }}>₱{user.spent.toLocaleString()}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full ${
                          user.status === "active" ? "bg-green-500/20 text-green-400" : "bg-slate-600 text-slate-400"
                        }`} style={{ fontSize: "0.75rem", fontWeight: 600 }}>
                          {user.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-400" style={{ fontSize: "0.875rem" }}>{user.joined}</td>
                      <td className="px-6 py-4">
                        <button className="p-2 hover:bg-slate-600 rounded-lg transition-colors">
                          <MoreVertical className="w-4 h-4 text-slate-400" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Bookings Tab */}
        {activeTab === "bookings" && (
          <div>
            <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
              <table className="w-full">
                <thead className="bg-slate-900/50">
                  <tr>
                    <th className="text-left px-6 py-4 text-slate-400" style={{ fontSize: "0.75rem", fontWeight: 600 }}>CUSTOMER</th>
                    <th className="text-left px-6 py-4 text-slate-400" style={{ fontSize: "0.75rem", fontWeight: 600 }}>SERVICE</th>
                    <th className="text-left px-6 py-4 text-slate-400" style={{ fontSize: "0.75rem", fontWeight: 600 }}>DATE</th>
                    <th className="text-left px-6 py-4 text-slate-400" style={{ fontSize: "0.75rem", fontWeight: 600 }}>AMOUNT</th>
                    <th className="text-left px-6 py-4 text-slate-400" style={{ fontSize: "0.75rem", fontWeight: 600 }}>STATUS</th>
                    <th className="text-left px-6 py-4 text-slate-400" style={{ fontSize: "0.75rem", fontWeight: 600 }}>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {mockBookings.map((booking) => (
                    <tr key={booking.id} className="border-t border-slate-700 hover:bg-slate-700/30 transition-colors">
                      <td className="px-6 py-4 text-white" style={{ fontSize: "0.875rem", fontWeight: 600 }}>{booking.customer}</td>
                      <td className="px-6 py-4 text-slate-300" style={{ fontSize: "0.875rem" }}>{booking.service}</td>
                      <td className="px-6 py-4 text-slate-400" style={{ fontSize: "0.875rem" }}>{booking.date}</td>
                      <td className="px-6 py-4 text-white" style={{ fontSize: "0.875rem", fontWeight: 600 }}>₱{booking.amount.toLocaleString()}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full flex items-center gap-1.5 w-fit ${
                          booking.status === "completed" ? "bg-green-500/20 text-green-400" :
                          booking.status === "confirmed" ? "bg-blue-500/20 text-blue-400" :
                          "bg-yellow-500/20 text-yellow-400"
                        }`} style={{ fontSize: "0.75rem", fontWeight: 600 }}>
                          {booking.status === "completed" && <CheckCircle2 className="w-3 h-3" />}
                          {booking.status === "pending" && <Clock className="w-3 h-3" />}
                          {booking.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button className="flex items-center gap-1.5 text-blue-400 hover:text-blue-300 transition-colors">
                          <Eye className="w-4 h-4" />
                          <span style={{ fontSize: "0.75rem", fontWeight: 600 }}>View</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Transactions Tab */}
        {activeTab === "transactions" && (
          <div>
            <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
              <table className="w-full">
                <thead className="bg-slate-900/50">
                  <tr>
                    <th className="text-left px-6 py-4 text-slate-400" style={{ fontSize: "0.75rem", fontWeight: 600 }}>CUSTOMER</th>
                    <th className="text-left px-6 py-4 text-slate-400" style={{ fontSize: "0.75rem", fontWeight: 600 }}>AMOUNT</th>
                    <th className="text-left px-6 py-4 text-slate-400" style={{ fontSize: "0.75rem", fontWeight: 600 }}>METHOD</th>
                    <th className="text-left px-6 py-4 text-slate-400" style={{ fontSize: "0.75rem", fontWeight: 600 }}>DATE & TIME</th>
                    <th className="text-left px-6 py-4 text-slate-400" style={{ fontSize: "0.75rem", fontWeight: 600 }}>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {mockTransactions.map((txn) => (
                    <tr key={txn.id} className="border-t border-slate-700 hover:bg-slate-700/30 transition-colors">
                      <td className="px-6 py-4 text-white" style={{ fontSize: "0.875rem", fontWeight: 600 }}>{txn.customer}</td>
                      <td className="px-6 py-4 text-white" style={{ fontSize: "0.875rem", fontWeight: 700 }}>₱{txn.amount.toLocaleString()}</td>
                      <td className="px-6 py-4 text-slate-300" style={{ fontSize: "0.875rem" }}>{txn.method}</td>
                      <td className="px-6 py-4 text-slate-400" style={{ fontSize: "0.875rem" }}>{txn.date}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full ${
                          txn.status === "completed" ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"
                        }`} style={{ fontSize: "0.75rem", fontWeight: 600 }}>
                          {txn.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <LogoutConfirmDialog
        open={showLogoutConfirm}
        onConfirm={handleConfirmLogout}
        onCancel={handleCancelLogout}
        loading={isLoggingOut}
      />
    </div>
  );
}
