import React from "react";

export default function Sidebar({ open, onClose }) {
  return (
    <div className={`sidebar ${open ? "sidebar-open" : ""}`}>
      <div className="sidebar-header">
        <div className="sidebar-avatar" />
        <div className="sidebar-user">
          <div className="sidebar-name">John Doe</div>
          <div className="sidebar-email">jdoe123@gmail.com</div>
        </div>
        <button className="sidebar-menu-icon" onClick={onClose}>
          <span />
          <span />
        </button>
      </div>

      <div className="sidebar-links">
        <button className="sidebar-link">Create a New Workspace</button>
        <button className="sidebar-link">Generate a code</button>
      </div>

      <div className="sidebar-footer">
        <button className="sidebar-settings">
          <span>Settings</span>
          <span className="gear-icon">⚙️</span>
        </button>
        <button className="sidebar-signout">
          <span>Sign Out</span>
          <span className="signout-icon">↪</span>
        </button>
      </div>
    </div>
  );
}


