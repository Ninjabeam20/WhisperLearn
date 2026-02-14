import React, { useState, useEffect } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { FiSearch, FiFolder, FiLink, FiPlus } from "react-icons/fi";

export default function Workspaces() {
  const navigate = useNavigate();
  
  // GET TOGGLE FUNCTION FROM PARENT LAYOUT
  const { toggleSidebar } = useOutletContext(); 

  const [searchQuery, setSearchQuery] = useState("");
  const [allWorkspaces, setAllWorkspaces] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch workspaces from backend
 useEffect(() => {
    fetch('http://localhost:5000/api/workspaces', { credentials: 'include' })
      .then(res => {
        if (res.status === 401) {
          navigate('/login'); 
          return null; // Stops here, but passes null to next .then
        }
        return res.json();
      })
      .then(data => {
        if (!data) return; // <--- ADD THIS LINE (Safety Check)

        const workspaces = data.map(workspace => ({
          id: workspace._id,
          name: workspace.workspaceName,
          date: new Date(workspace.createdAt).toLocaleDateString('en-GB').replace(/\//g, '-'),
          badge: null,
          icon: <FiLink />
        }));
        setAllWorkspaces(workspaces);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching workspaces:', err);
        setLoading(false);
      });
  }, []);

  const filteredWorkspaces = allWorkspaces.filter((workspace) =>
    workspace.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="workspaces-page">
      {/* HAMBURGER TRIGGERS PARENT SIDEBAR */}
      <button className="hamburger" onClick={toggleSidebar}>
        <span></span><span></span><span></span>
      </button>

      <div className="workspaces-search-container">
        <div className="workspaces-search-bar">
          <FiSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search..."
            className="workspaces-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="workspaces-main">
        <h1 className="workspaces-welcome">Welcome Back, User</h1>
        <div className="workspaces-divider"></div>

        <h2 className="workspaces-section-title">Your Workspaces</h2>

        {loading ? (
          <div className="workspace-loading"><p>Loading...</p></div>
        ) : filteredWorkspaces.length > 0 ? (
          <div className="workspace-grid">
            {filteredWorkspaces.map((workspace, index) => (
              <div 
                key={index} 
                className="folder-card"
                onClick={() => navigate(`/content/${workspace.id}`)}
              >
                <div className="folder-icon"><FiFolder /></div>
                <div className="folder-name">{workspace.name}</div>
                <div className="folder-date">{workspace.date}</div>
                <div className="folder-link-icon">{workspace.icon}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="workspace-no-results"><p>No workspaces found.</p></div>
        )}
      </div>

      <footer className="workspaces-footer">
        <p>&copy; 2026 WhisperLearn. All rights reserved.</p>
      </footer>

      <button className="fab" onClick={() => navigate('/create')}>
        <FiPlus />
      </button>
    </div>
  );
}