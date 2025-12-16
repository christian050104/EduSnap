import React from "react";
import GuruSidebar from "../guru/GuruSidebar";

const COLORS = {
  bg: "#f9fafb",
};

interface GuruLayoutProps {
  children: React.ReactNode;
}

const GuruLayout: React.FC<GuruLayoutProps> = ({ children }) => {
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: COLORS.bg }}>
      <GuruSidebar />
      <main
        style={{
          flex: 1,
          padding: "32px 48px",
          fontFamily: "Poppins, Inter, Segoe UI, Arial, sans-serif",
          overflowY: "auto",
        }}
      >
        {children}
      </main>
    </div>
  );
};

export default GuruLayout;
