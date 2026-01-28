import React, { useState } from 'react';

function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button className="menu-btn" onClick={() => setIsOpen(!isOpen)}>
        <div className="hamburger">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </button>
      
      {isOpen && (
        <>
          <div className="sidebar-overlay" onClick={() => setIsOpen(false)}></div>
          <div className="sidebar">
            <div className="sidebar-header">
              <div className="sidebar-avatar"></div>
              <div className="sidebar-user">
                <div className="sidebar-name">John Doe</div>
                <div className="sidebar-email">jdoe123@gmail.com</div>
              </div>
              <button className="sidebar-menu-icon" onClick={() => setIsOpen(false)}>
                <span></span>
                <span></span>
                <span></span>
              </button>
            </div>

            <div className="sidebar-links">
              <button className="sidebar-link">Create a New Workspace</button>
              <button className="sidebar-link">Generate a code</button>
            </div>

            <div className="sidebar-footer">
              <button className="sidebar-settings">
                <span>Settings</span>
                <span className="gear-icon">⚙</span>
              </button>
              <button className="sidebar-signout">
                <span>Sign Out</span>
                <span className="signout-icon">→</span>
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}

export default Sidebar;