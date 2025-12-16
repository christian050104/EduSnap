import React from "react";
import NotificationDropdown from "./NotificationDropdown";

const TopBar: React.FC<{ role: string; userId: number }> = ({ role, userId }) => {
  return (
    <div className="w-full bg-white shadow-sm flex justify-between items-center px-4 py-2">
      <div className="font-semibold text-lg">📚 EduSnap</div>
      <NotificationDropdown />
    </div>
  );
};

export default TopBar;
