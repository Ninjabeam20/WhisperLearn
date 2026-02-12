import React, { useState } from "react";
// FIX: Since Dashboard is inside 'components', imports should be sibling files
import Sidebar from "./Sidebar.jsx";
import AudioUploader from "./AudioUploader.jsx";
import { useNavigate } from "react-router-dom"; 

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  
  // Upload State
  const [audioUploaded, setAudioUploaded] = useState(false);
  const [displayFileName, setDisplayFileName] = useState("");
  const [serverFileName, setServerFileName] = useState(""); 
  const [isAnimating, setIsAnimating] = useState(false);

  // Generation State
  const [selectedOption, setSelectedOption] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedOutput, setGeneratedOutput] = useState("");

  const handleUploaded = (data) => {
    setServerFileName(data.fileName);
    setDisplayFileName(data.originalName || data.fileName);
    
    setIsAnimating(true);
    setTimeout(() => {
      setAudioUploaded(true);
      setIsAnimating(false);
    }, 350);
  };

  const handleGenerate = async () => {
    if (!serverFileName || !selectedOption) return;

    // --- CRITICAL ADDITION: REDIRECT TO FLASHCARDS PAGE ---
    if (selectedOption === "FLASHCARDS") {
       // Encode the filename to handle spaces safely
       navigate(`/flashcards/${encodeURIComponent(serverFileName)}`);
       return; // Stop here! The FlashcardViewer will handle the rest.
    }
    // -----------------------------------------------------

    setIsGenerating(true);
    setGeneratedOutput(""); // Reset previous output

    try {
      const res = await fetch("http://localhost:5000/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: serverFileName,
          option: selectedOption,
        }),
      });

      const data = await res.json();
      
      if (data.success) {
        setGeneratedOutput(data.result);
      } else {
        alert("Error: " + data.error);
      }
    } catch (error) {
      console.error(error);
      alert("Failed to connect to server.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className={`app-root ${sidebarOpen ? "with-sidebar" : "without-sidebar"}`}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      {sidebarOpen && <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />}

      <div className="main-layout">
        <button className="hamburger" onClick={() => setSidebarOpen(!sidebarOpen)}>
          <span />
          <span />
          <span />
        </button>

        <div className="content">
          <div className="steps-container">
            
            {/* 1. INPUT */}
            <div className="step">
              <div className="step-title">
                1. AUDIO FILE INPUT
                {displayFileName && <span className="step-filename fade-in"> • {displayFileName}</span>}
              </div>
              <div className="step-divider" />
              {displayFileName && !audioUploaded && (
                <div className="step-filename-below fade-in">{displayFileName}</div>
              )}
              <div className="glow-wrapper">
                {!audioUploaded ? (
                  <div className={isAnimating ? "upload-panel-wrapper" : ""}>
                    <AudioUploader onUploaded={handleUploaded} fileName={displayFileName} />
                  </div>
                ) : null}
              </div>
            </div>

            {/* 2. CHOOSE OUTPUT */}
            <div className="step">
              <div className="step-title">2. CHOOSE OUTPUT</div>
              <div className="step-divider" />
              {audioUploaded && (
                <div className="output-buttons fade-in">
                  {["SUMMARISER", "TRANSCRIPTER", "FLASHCARDS", "YOUTUBE LINK SUGGESTIONS"].map((opt) => (
                    <button
                      key={opt}
                      className={`output-btn ${selectedOption === opt ? "active-btn" : ""}`}
                      onClick={() => setSelectedOption(opt)}
                      style={{
                         borderColor: selectedOption === opt ? "#a78bfa" : "rgba(255,255,255,0.2)",
                         backgroundColor: selectedOption === opt ? "rgba(167, 139, 250, 0.2)" : "transparent"
                      }}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 3. GENERATE */}
            <div className="step">
              <div className="step-title">3. GENERATE</div>
              <div className="step-divider" />
              {audioUploaded && selectedOption && (
                <div className="generate-row fade-in">
                  <button 
                    className="generate-btn" 
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    style={{ opacity: isGenerating ? 0.7 : 1, cursor: isGenerating ? 'wait' : 'pointer'}}
                  >
                    {isGenerating ? "PROCESSING (LOCAL)..." : "GENERATE"}
                  </button>
                </div>
              )}

              {/* OUTPUT DISPLAY */}
              {generatedOutput && selectedOption !== "FLASHCARDS" && (
                <div className="result-container fade-in" style={{ marginTop: 30 }}>
                   <h3 style={{ fontSize: 14, textTransform: 'uppercase', opacity: 0.8 }}>Result:</h3>
                   <div style={{ 
                     background: "rgba(255,255,255,0.05)", 
                     padding: 20, 
                     borderRadius: 12, 
                     border: "1px solid rgba(255,255,255,0.1)",
                     lineHeight: "1.6",
                     whiteSpace: "pre-wrap"
                   }}>
                     {generatedOutput}
                   </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}