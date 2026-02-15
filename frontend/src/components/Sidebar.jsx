import React from "react";
import { useNavigate } from "react-router-dom";

export default function Sidebar({ open, onClose }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      // Call backend to destroy session
      const res = await fetch("http://localhost:5000/auth/logout", {
        method: "GET",
        credentials: "include", // Important for cookies
      });
      
      const data = await res.json();
      
      if (data.success) {
        // Redirect to Login Page
        navigate("/login");
      }
    } catch (error) {
      console.error("Logout failed", error);
      // Fallback redirect even if server fails
      navigate("/login");
    }
  };

  return (
    <div className={`sidebar ${open ? "sidebar-open" : ""}`}>
      <div className="sidebar-header">
        <div className="sidebar-avatar" />
        <div className="sidebar-user">
          <div className="sidebar-name">John Doe</div>
          <div className="sidebar-email">jdoe123@gmail.com</div>
        </div>
        {/* Close Button (X icon style matches your CSS) */}
        <button className="sidebar-menu-icon" onClick={onClose} style={{cursor: 'pointer'}}>
          <span style={{transform: 'rotate(45deg) translate(2px, 2px)'}}/>
          <span style={{transform: 'rotate(-45deg) translate(2px, -2px)'}}/>
        </button>
      </div>

      <div className="sidebar-links">
        {/* 2. New Workspace Button -> Goes to Audio Generator */}
        <button 
          className="sidebar-link" 
          onClick={() => {
            navigate('/create');
            onClose(); // Close sidebar on mobile after clicking
          }}
        >
          Create a New Workspace
        </button>
        
        <button className="sidebar-link">Generate a code</button>
      </div>

      <div className="sidebar-footer">
        <button className="sidebar-settings">
          <span>Settings</span>
          <span className="gear-icon">⚙️</span>
        </button>
        
        {/* 1. Sign Out Button -> Logs out */}
        <button className="sidebar-signout" onClick={handleLogout}>
          <span>Sign Out</span>
          <span className="signout-icon">↪</span>
        </button>
      </div>
    </div>
  );
}