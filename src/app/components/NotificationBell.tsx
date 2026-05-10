import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Bell, ChevronDown } from "lucide-react";
import { formatNotificationTime, useCustomerNotifications } from "../services/notificationService";

type NotificationBellProps = {
  userId?: string | null;
};

export function NotificationBell({ userId }: NotificationBellProps) {
  const { notifications, unreadCount, markNotificationRead, markAllRead } = useCustomerNotifications(userId);
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleDocumentClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) {
        return;
      }

      if (panelRef.current?.contains(target)) {
        return;
      }

      setIsOpen(false);
    };

    document.addEventListener("mousedown", handleDocumentClick);
    return () => document.removeEventListener("mousedown", handleDocumentClick);
  }, []);

  const handleNotificationClick = async (notificationId: string) => {
    try {
      await markNotificationRead(notificationId);
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllRead();
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    }
  };

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={() => setIsOpen((value) => !value)}
        className="relative flex items-center justify-center p-3 bg-white rounded-xl shadow-sm hover:shadow-md transition-all"
        aria-label="Toggle notifications"
        aria-expanded={isOpen}
      >
        <Bell className="w-5 h-5 text-gray-600" />
        {unreadCount > 0 ? (
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1.5 rounded-full bg-red-500 text-white text-[11px] font-bold flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </button>

      <div
        className={`absolute right-0 mt-3 w-[360px] max-w-[90vw] rounded-2xl bg-white shadow-2xl border border-gray-100 overflow-hidden z-50 transform origin-top-right transition-all duration-200 ${
          isOpen ? "opacity-100 translate-y-0 scale-100 pointer-events-auto" : "opacity-0 -translate-y-2 scale-95 pointer-events-none"
        }`}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <div>
            <p className="text-gray-800 font-semibold">Notifications</p>
            <p className="text-gray-400 text-xs">{unreadCount} unread</p>
          </div>

          {unreadCount > 0 ? (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="text-sky-600 hover:text-sky-700 text-xs font-semibold"
            >
              Mark all as read
            </button>
          ) : null}
        </div>

        <div className="max-h-[380px] overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <Bell className="w-10 h-10 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-700 font-semibold">No notifications yet</p>
              <p className="text-gray-400 text-sm mt-1">Booking updates will appear here in real time.</p>
            </div>
          ) : (
            notifications.map((notification) => {
              const isUnread = !notification.isRead;

              return (
                <button
                  key={notification.id}
                  type="button"
                  onClick={() => handleNotificationClick(notification.id)}
                  className={`w-full text-left px-4 py-3 border-b border-gray-50 transition-colors ${
                    isUnread ? "bg-sky-50/60 hover:bg-sky-50" : "hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`mt-0.5 w-2.5 h-2.5 rounded-full ${isUnread ? "bg-sky-500" : "bg-gray-300"}`} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-gray-800 text-sm font-semibold truncate">
                            {notification.title || "Notification"}
                          </p>
                          <p className="text-gray-500 text-sm mt-0.5 line-clamp-2">{notification.message}</p>
                        </div>
                        <span className="text-gray-400 text-[11px] flex-shrink-0 whitespace-nowrap">
                          {formatNotificationTime(notification.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-3 border-t border-gray-100 bg-gray-50">
          <Link
            to="/notifications"
            onClick={() => setIsOpen(false)}
            className="flex items-center justify-between text-sm font-semibold text-sky-600 hover:text-sky-700"
          >
            View all notifications
            <ChevronDown className="w-4 h-4 rotate-[-90deg]" />
          </Link>
        </div>
      </div>
    </div>
  );
}
