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
    fileName: ""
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

  // --- PDF GENERATION LOGIC ---
  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const maxLineWidth = pageWidth - margin * 2;
    let y = 20;

    // Helper to check for page breaks
    const checkPageBreak = (heightNeeded) => {
        if (y + heightNeeded >= pageHeight - margin) {
            doc.addPage();
            y = 20; // Reset Y to top margin
        }
    };

    // 1. TITLE
    doc.setFontSize(22);
    doc.setTextColor(45, 27, 61); // Dark Purple
    doc.text(data.workspaceName || "Study Guide", margin, y);
    y += 15;
    
    // Line Divider
    doc.setDrawColor(200);
    doc.line(margin, y, pageWidth - margin, y);
    y += 15;

    // 2. SUMMARY SECTION
    if (data.summary) {
        checkPageBreak(40);
        doc.setFontSize(16);
        doc.setTextColor(0);
        doc.setFont(undefined, 'bold');
        doc.text("Summary", margin, y);
        y += 10;

        doc.setFontSize(11);
        doc.setFont(undefined, 'normal');
        doc.setTextColor(60);
        
        // Wrap text
        const lines = doc.splitTextToSize(data.summary, maxLineWidth);
        lines.forEach(line => {
            checkPageBreak(7);
            doc.text(line, margin, y);
            y += 7;
        });
        y += 15;
    }

    // 3. FLASHCARDS SECTION
    if (data.flashcards && data.flashcards.length > 0) {
        checkPageBreak(40);
        doc.setFontSize(16);
        doc.setTextColor(0);
        doc.setFont(undefined, 'bold');
        doc.text("Flashcards", margin, y);
        y += 10;

        data.flashcards.forEach((card, index) => {
            checkPageBreak(25); // Approximate height for one card
            
            // Question
            doc.setFontSize(12);
            doc.setTextColor(0);
            doc.setFont(undefined, 'bold');
            const qText = `Q${index + 1}: ${card.front || card.question}`;
            const qLines = doc.splitTextToSize(qText, maxLineWidth);
            
            qLines.forEach(line => {
                checkPageBreak(6);
                doc.text(line, margin, y);
                y += 6;
            });

            // Answer
            doc.setFont(undefined, 'normal');
            doc.setTextColor(80);
            const aText = `A: ${card.back || card.answer}`;
            const aLines = doc.splitTextToSize(aText, maxLineWidth);
            
            aLines.forEach(line => {
                checkPageBreak(6);
                doc.text(line, margin, y);
                y += 6;
            });
            
            y += 5; // Space between cards
        });
        y += 15;
    }

    // 4. YOUTUBE LINKS
    if (data.youtubeLinks && data.youtubeLinks.length > 0) {
        checkPageBreak(30);
        doc.setFontSize(16);
        doc.setTextColor(0);
        doc.setFont(undefined, 'bold');
        doc.text("Recommended Videos", margin, y);
        y += 10;

        doc.setFontSize(11);
        doc.setFont(undefined, 'normal');
        doc.setTextColor(0, 0, 255); // Blue for links

        data.youtubeLinks.forEach(link => {
            checkPageBreak(8);
            doc.textWithLink(link, margin, y, { url: link });
            y += 8;
        });
        y += 15;
    }

    // 5. TRANSCRIPT SECTION (Start on new page)
    if (data.transcript) {
        doc.addPage();
        y = 20;
        
        doc.setFontSize(16);
        doc.setTextColor(0);
        doc.setFont(undefined, 'bold');
        doc.text("Full Transcript", margin, y);
        y += 10;

        doc.setFontSize(10);
        doc.setFont(undefined, 'normal');
        doc.setTextColor(100); // Greyish for transcript

        const lines = doc.splitTextToSize(data.transcript, maxLineWidth);
        lines.forEach(line => {
            checkPageBreak(5);
            doc.text(line, margin, y);
            y += 5;
        });
    }

    doc.save(`${data.workspaceName || "Study_Guide"}.pdf`);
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