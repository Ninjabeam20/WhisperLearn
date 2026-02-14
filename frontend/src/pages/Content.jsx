import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useOutletContext } from "react-router-dom";
import { FiArrowLeft, FiDownload, FiFileText, FiYoutube, FiBookOpen, FiPlayCircle } from "react-icons/fi";
import jsPDF from "jspdf";

export default function Content() {
  const { folderName } = useParams(); // This is the ID
  const navigate = useNavigate();
  
  // GET TOGGLE FUNCTION FROM PARENT LAYOUT
  const { toggleSidebar } = useOutletContext(); 

  const [data, setData] = useState({
    workspaceName: "", 
    transcript: "", 
    summary: "", 
    flashcards: [], 
    youtubeLinks: [],
    fileName: "" // Critical for linking to Flashcards
  });
  const [loading, setLoading] = useState(true);

  // Fetch data
  useEffect(() => {
    fetch(`http://localhost:5000/api/workspace/${folderName}`, { credentials: 'include' }) 
      .then(res => res.json())
      .then(d => {
        setData(d);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [folderName]);

  const handleViewFlashcards = () => {
    if (data.fileName) {
      navigate(`/flashcards/${encodeURIComponent(data.fileName)}`);
    } else {
      alert("Error: Cannot find source audio for these flashcards.");
    }
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text(data.workspaceName || "Content", 20, 20);
    // You can expand this logic for full PDF export
    doc.save(`${data.workspaceName || "export"}.pdf`);
  };

  if (loading) {
    return (
      <div className="content-page" style={{display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
        <h2>Loading content...</h2>
      </div>
    );
  }

  return (
    <div className="content-page">
      {/* HAMBURGER TRIGGERS PARENT SIDEBAR */}
      <button className="hamburger" onClick={toggleSidebar}>
        <span></span><span></span><span></span>
      </button>

      <div className="content-header">
        <button className="back-button" onClick={() => navigate("/workspaces")}>
          <FiArrowLeft /> Back
        </button>
        <h1 className="content-title">{data.workspaceName}</h1>
        <button className="download-pdf-button" onClick={handleDownloadPDF}>
          <FiDownload /> PDF
        </button>
      </div>

      <div className="content-container">
        
        {/* Transcript */}
        <div className="content-section">
          <div className="content-section-header">
            <FiFileText className="section-icon" />
            <h2 className="content-section-title">Transcript</h2>
          </div>
          <div className="content-display-box" style={{maxHeight: '300px', overflowY: 'auto'}}>
            {data.transcript || <span className="empty-placeholder">No transcript generated.</span>}
          </div>
        </div>

        {/* Summary */}
        <div className="content-section">
          <div className="content-section-header">
            <FiFileText className="section-icon" />
            <h2 className="content-section-title">Summary</h2>
          </div>
          <div className="content-display-box">
            {data.summary || <span className="empty-placeholder">No summary generated.</span>}
          </div>
        </div>

        {/* Flashcards */}
        <div className="content-section">
          <div className="content-section-header">
            <FiBookOpen className="section-icon" />
            <h2 className="content-section-title">Flashcards</h2>
          </div>
          
          <div className="content-display-box" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '120px' }}>
             {data.flashcards && data.flashcards.length > 0 ? (
                <div style={{textAlign: 'center'}}>
                    <p style={{marginBottom: '15px', opacity: 0.8}}>
                        {data.flashcards.length} Cards Available
                    </p>
                    <button 
                      className="flashcard-button" 
                      onClick={handleViewFlashcards}
                      style={{ 
                          display: 'flex', alignItems: 'center', gap: '10px', 
                          margin: '0 auto', width: 'auto', padding: '12px 30px' 
                      }}
                    >
                      <FiPlayCircle size={20} />
                      Practice Flashcards
                    </button>
                </div>
             ) : (
                <span className="empty-placeholder">No flashcards generated yet.</span>
             )}
          </div>
        </div>

        {/* YouTube Links */}
        <div className="content-section">
          <div className="content-section-header">
            <FiYoutube className="section-icon" />
            <h2 className="content-section-title">YouTube Links</h2>
          </div>
          <div className="content-display-box">
            {data.youtubeLinks && data.youtubeLinks.length > 0 ? (
              <div className="yt-links-container">
                {data.youtubeLinks.map((link, index) => (
                  <a 
                    key={index} 
                    href={link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="yt-link"
                    style={{display: 'flex', alignItems: 'center', gap: '8px'}}
                  >
                    <FiYoutube /> {link}
                  </a>
                ))}
              </div>
            ) : (
              <span className="empty-placeholder">No YouTube links found.</span>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}