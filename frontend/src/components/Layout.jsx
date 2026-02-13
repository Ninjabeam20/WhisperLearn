import React, { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 768);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // Handle Resize Logic
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      // Auto-close on mobile, keep open on desktop
      if (mobile && sidebarOpen) {
        setSidebarOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [sidebarOpen]);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="app-root">
      {/* Mobile Backdrop */}
      {isMobile && sidebarOpen && (
        <div className="sidebar-backdrop" onClick={closeSidebar} />
      )}

      {/* The One Persistent Sidebar */}
      <Sidebar open={sidebarOpen} onClose={closeSidebar} />

      {/* Main Content Area */}
      {/* We apply a margin-left if sidebar is open on desktop to push content */}
      <div 
        className="main-layout" 
        style={{ 
          marginLeft: !isMobile && sidebarOpen ? "300px" : "0",
          transition: "margin-left 0.25s ease-out" 
        }}
      >
        {/* Render child pages here and pass the toggle function down */}
        <Outlet context={{ toggleSidebar }} />
      </div>
    </div>
  );
}