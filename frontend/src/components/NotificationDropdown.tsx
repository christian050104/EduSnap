import React, { useState } from "react";
import { useNotifications } from "../context/NotificationContext";
import { Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";

const NotificationDropdown: React.FC = () => {
  const { notifications, unreadCount, markAsRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="relative">
      <button
        className="relative p-2 rounded-full hover:bg-gray-100"
        onClick={() => setOpen(!open)}
      >
        <Bell className="w-6 h-6 text-gray-700" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white shadow-lg rounded-lg border border-gray-200 z-50">
          <div className="p-3 font-semibold border-b">Notifikasi</div>
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 && (
              <div className="p-4 text-gray-500 text-sm text-center">
                Belum ada notifikasi
              </div>
            )}

            {notifications.map((n) => (
              <div
                key={n.id}
                className={`p-3 border-b hover:bg-gray-50 cursor-pointer ${
                  n.isRead ? "text-gray-500" : "text-gray-900 font-medium"
                }`}
                onClick={() => {
                  markAsRead(n.id);
                  if (n.link) navigate(n.link);
                }}
              >
                <div className="text-sm">{n.title}</div>
                <div className="text-xs text-gray-600 truncate">{n.message}</div>
                <div className="text-[10px] text-gray-400 mt-1">
                  {new Date(n.createdAt).toLocaleString("id-ID")}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;
