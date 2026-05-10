import { useState } from "react";
import { Bell, CheckCheck, Trash2 } from "lucide-react";
import { Link } from "react-router";
import { useAuth } from "../AuthContext";
import { formatNotificationTime, useCustomerNotifications } from "../../services/notificationService";
import type { NotificationType } from "../../services/notificationService";

type NotifCategory = "All" | "Bookings" | "Cleaner" | "Promotions" | "Account";

function getNotifStyle(type?: NotificationType, title?: string): { icon: string; color: string; dot: string; category: NotifCategory } {
  const t = (title || "").toLowerCase();
  if (type === "cleaner" || t.includes("on the way") || t.includes("arrived") || t.includes("en route") || t.includes("cleaner")) {
    return { icon: "🚗", color: "bg-green-50 border-green-100", dot: "bg-green-500", category: "Cleaner" };
  }
  if (type === "promotion" || t.includes("special") || t.includes("discount") || t.includes("upgrade") || t.includes("offer")) {
    return { icon: "🎉", color: "bg-yellow-50 border-yellow-100", dot: "bg-yellow-500", category: "Promotions" };
  }
  if (type === "payment" || t.includes("payment") || t.includes("paid")) {
    return { icon: "💳", color: "bg-violet-50 border-violet-100", dot: "bg-violet-500", category: "Account" };
  }
  if (t.includes("rate") || t.includes("rating") || t.includes("review")) {
    return { icon: "⭐", color: "bg-yellow-50 border-yellow-100", dot: "bg-yellow-400", category: "Bookings" };
  }
  if (t.includes("loyalt") || t.includes("point") || t.includes("reward")) {
    return { icon: "🎁", color: "bg-violet-50 border-violet-100", dot: "bg-violet-500", category: "Account" };
  }
  if (t.includes("cancel") || t.includes("reject")) {
    return { icon: "❌", color: "bg-red-50 border-red-100", dot: "bg-red-400", category: "Bookings" };
  }
  if (t.includes("complet") || t.includes("done")) {
    return { icon: "✅", color: "bg-green-50 border-green-100", dot: "bg-green-500", category: "Bookings" };
  }
  if (t.includes("account") || t.includes("password") || t.includes("security")) {
    return { icon: "🔒", color: "bg-gray-50 border-gray-100", dot: "bg-gray-400", category: "Account" };
  }
  return { icon: "✅", color: "bg-sky-50 border-sky-100", dot: "bg-sky-500", category: "Bookings" };
}

const categories: NotifCategory[] = ["All", "Bookings", "Cleaner", "Promotions", "Account"];

export function NotificationsPage() {
  const { user } = useAuth();
  const { notifications, loading, unreadCount, markNotificationRead, markAllRead, deleteNotification, deleteAllNotifications } = useCustomerNotifications(user?.uid ?? null);
  const [activeCategory, setActiveCategory] = useState<NotifCategory>("All");

  const enriched = notifications.map((n) => ({
    ...n,
    ...getNotifStyle(n.type, n.title),
  }));

  const filtered = activeCategory === "All"
    ? enriched
    : enriched.filter((n) => n.category === activeCategory);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-gray-800" style={{ fontSize: "1.75rem", fontWeight: 700 }}>Notifications</h1>
          {unreadCount > 0 && (
            <p className="text-sky-500 mt-0.5" style={{ fontSize: "0.875rem" }}>
              {unreadCount} unread notification{unreadCount > 1 ? "s" : ""}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="flex items-center gap-2 bg-sky-50 hover:bg-sky-100 text-sky-600 px-4 py-2.5 rounded-xl transition-colors"
              style={{ fontSize: "0.8rem", fontWeight: 600 }}
            >
              <CheckCheck className="w-4 h-4" /> Mark all read
            </button>
          )}
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
        {categories.map((cat) => {
          const count = cat === "All"
            ? enriched.filter((n) => !n.isRead).length
            : enriched.filter((n) => n.category === cat && !n.isRead).length;
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl whitespace-nowrap transition-all flex-shrink-0 ${
                activeCategory === cat
                  ? "bg-sky-500 text-white shadow-sm"
                  : "bg-white text-gray-500 hover:bg-gray-50 border border-gray-100"
              }`}
              style={{ fontSize: "0.85rem", fontWeight: activeCategory === cat ? 600 : 400 }}
            >
              {cat}
              {count > 0 && (
                <span className={`px-1.5 py-0.5 rounded-full ${activeCategory === cat ? "bg-white text-sky-500" : "bg-red-100 text-red-500"}`} style={{ fontSize: "0.65rem", fontWeight: 700, lineHeight: 1 }}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Notification List */}
      {loading ? (
        <div className="text-center py-20">
          <div className="w-10 h-10 border-4 border-sky-200 border-t-sky-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400" style={{ fontSize: "0.875rem" }}>Loading notifications...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Bell className="w-10 h-10 text-gray-300" />
          </div>
          <p className="text-gray-500" style={{ fontWeight: 600 }}>No notifications</p>
          <p className="text-gray-400 mt-1" style={{ fontSize: "0.875rem" }}>You're all caught up!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Unread Section */}
          {filtered.some((n) => !n.isRead) && (
            <p className="text-gray-400 px-1" style={{ fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>New</p>
          )}

          {filtered.filter((n) => !n.isRead).map((notif) => (
            <div
              key={notif.id}
              className={`relative border rounded-2xl p-5 ${notif.color} cursor-pointer hover:shadow-sm transition-all`}
              onClick={() => { void markNotificationRead(notif.id); }}
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm flex-shrink-0 text-2xl">
                  {notif.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-gray-800" style={{ fontWeight: 700, fontSize: "0.9rem" }}>{notif.title}</p>
                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${notif.dot}`} />
                      </div>
                      <p className="text-gray-600 mt-1" style={{ fontSize: "0.8rem", lineHeight: 1.5 }}>{notif.message}</p>
                      <p className="text-gray-400 mt-1.5" style={{ fontSize: "0.7rem" }}>{formatNotificationTime(notif.createdAt)}</p>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); void deleteNotification(notif.id); }}
                      className="text-gray-300 hover:text-red-400 flex-shrink-0 p-1 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {notif.link && (
                    <Link
                      to={notif.link}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-sky-500 hover:text-sky-600 mt-2 transition-colors"
                      style={{ fontSize: "0.8rem", fontWeight: 600 }}
                    >
                      View details →
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* Read Section */}
          {filtered.some((n) => n.isRead) && (
            <p className="text-gray-400 px-1 mt-4" style={{ fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>Earlier</p>
          )}

          {filtered.filter((n) => n.isRead).map((notif) => (
            <div
              key={notif.id}
              className="relative bg-white border border-gray-100 rounded-2xl p-5 hover:bg-gray-50 transition-all cursor-pointer"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center flex-shrink-0 text-2xl opacity-70">
                  {notif.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-gray-600" style={{ fontWeight: 600, fontSize: "0.875rem" }}>{notif.title}</p>
                      <p className="text-gray-400 mt-1" style={{ fontSize: "0.8rem", lineHeight: 1.5 }}>{notif.message}</p>
                      <p className="text-gray-300 mt-1.5" style={{ fontSize: "0.7rem" }}>{formatNotificationTime(notif.createdAt)}</p>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); void deleteNotification(notif.id); }}
                      className="text-gray-200 hover:text-red-400 flex-shrink-0 p-1 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Clear All */}
      {filtered.length > 0 && (
        <button
          onClick={() => void deleteAllNotifications()}
          className="w-full mt-6 text-center text-gray-400 hover:text-red-400 transition-colors py-3"
          style={{ fontSize: "0.875rem" }}
        >
          Clear all notifications
        </button>
      )}
    </div>
  );
}
