import React, { useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import AudioUploader from "./components/AudioUploader.jsx";

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [audioUploaded, setAudioUploaded] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [isAnimating, setIsAnimating] = useState(false);

  const handleUploaded = (data) => {
    setUploadedFileName(data.fileName || "");
    setIsAnimating(true);
    // Add delay to allow fade-out animation to complete (300ms animation + 50ms buffer)
    setTimeout(() => {
      setAudioUploaded(true);
      setIsAnimating(false);
    }, 350);
  };

  return (
    <div className={`app-root ${sidebarOpen ? "with-sidebar" : "without-sidebar"}`}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      {sidebarOpen && <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />}

      <div className="main-layout">
        <button
          className="hamburger"
          onClick={() => setSidebarOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>

        <div className="content">
          <div className="steps-container">
            <div className="step">
              <div className="step-title">
                1. AUDIO FILE INPUT
                {uploadedFileName && (
                  <span className="step-filename fade-in"> • {uploadedFileName}</span>
                )}
              </div>
              <div className="step-divider" />
              {uploadedFileName && !audioUploaded && (
                <div className="step-filename-below fade-in">{uploadedFileName}</div>
              )}
              <div className="glow-wrapper">
                {!audioUploaded ? (
                  <div className={isAnimating ? "upload-panel-wrapper" : ""}>
                    <AudioUploader onUploaded={handleUploaded} fileName={uploadedFileName} />
                  </div>
                ) : null}
              </div>
            </div>

            <div className="step">
              <div className="step-title">2. CHOOSE OUTPUT</div>
              <div className="step-divider" />

              {audioUploaded && (
                <div className="output-buttons fade-in">
                  <button className="output-btn">SUMMARISER</button>
                  <button className="output-btn">TRANSCRIPTER</button>
                  <button className="output-btn">FLASHCARDS</button>
                  <button className="output-btn">YOUTUBE LINK SUGGESTIONS</button>
                </div>
              )}
            </div>

            <div className="step">
              <div className="step-title">3. GENERATE</div>
              <div className="step-divider" />
              {audioUploaded && (
                <div className="generate-row fade-in">
                  <button className="generate-btn">GENERATE</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


