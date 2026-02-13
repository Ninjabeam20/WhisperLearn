import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

function FlashcardViewer() {
  const { fileName } = useParams(); // Get filename from URL
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [flashcards, setFlashcards] = useState([]);
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [progress, setProgress] = useState(0); 

 useEffect(() => {
    const fetchFlashcards = async () => {
      try {
        const interval = setInterval(() => {
          setProgress((prev) => (prev >= 90 ? 90 : prev + 10));
        }, 800);

        const res = await fetch("http://localhost:5000/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fileName: decodeURIComponent(fileName),
            option: "FLASHCARDS",
          }),
        });

        const data = await res.json();
        
        clearInterval(interval);
        setProgress(100);

        if (data.success) {
          let parsedCards = [];
          
          // --- ROBUST PARSING FIX ---
          if (Array.isArray(data.result)) {
            // Case A: Backend sent a clean Array (Ideal)
            parsedCards = data.result;
          } else if (typeof data.result === "string") {
            // Case B: Backend sent a String (from Cache or Raw)
            try {
              parsedCards = JSON.parse(data.result);
            } catch (e) {
              console.error("String parse failed, trying cleanup...");
              // Fix potential double-stringification or python noise
              const cleanString = data.result.replace(/```json/g, "").replace(/```/g, "").trim();
              parsedCards = JSON.parse(cleanString);
            }
          }

          // Case C: Validate structure
          if (!Array.isArray(parsedCards) || parsedCards.length === 0) {
             throw new Error("Invalid flashcard format received");
          }

          setFlashcards(parsedCards);
          setTimeout(() => setLoading(false), 500);
        } else {
          setError(data.error || "Failed to generate cards.");
          setLoading(false);
        }
      } catch (err) {
        console.error("Flashcard Error Details:", err);
        setError("Failed to parse flashcards. Please try again or check the dashboard.");
        setLoading(false);
      }
    };

    if (fileName) {
      fetchFlashcards();
    }
  }, [fileName]);

  const handleNext = () => {
    if (currentIndex < flashcards.length - 1) {
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex(currentIndex + 1), 150);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex(currentIndex - 1), 150);
    }
  };

  // --- VIEW 1: LOADING (The "Optimistic" part) ---
  if (loading) {
    return (
      <div className="container" style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh'}}>
        <h2 className="subtitle" style={{marginBottom: '20px'}}>PROCESSING AUDIO...</h2>
        
        {/* Progress Bar from Friend's Code */}
        <div className="progress-container" style={{ width: "300px", height: "10px", background: "rgba(255,255,255,0.1)", borderRadius: "10px", overflow: "hidden" }}>
          <div 
            className="progress-fill" 
            style={{ width: `${progress}%`, height: "100%", background: "#a78bfa", transition: "width 0.3s ease" }}
          ></div>
        </div>
        <span className="progress-text" style={{marginTop: '10px'}}>{progress}%</span>

        <h1 className="generating-title" style={{marginTop: '30px'}}>GENERATING FLASHCARDS...</h1>
        <p className="generating-subtitle" style={{opacity: 0.7}}>
          WE ARE ALMOST THERE, YOU WILL BE ABLE TO SEE YOUR FLASHCARDS IN A FEW SECONDS.
        </p>
      </div>
    );
  }

  // --- VIEW 2: ERROR ---
  if (error) {
    return (
      <div className="container" style={{textAlign: 'center', paddingTop: '100px'}}>
        <h1>Oops!</h1>
        <p style={{color: '#ff9ba3', marginBottom: '20px'}}>{error}</p>
        <button className="back-btn" onClick={() => navigate('/')}>← BACK TO DASHBOARD</button>
      </div>
    );
  }

  // --- VIEW 3: FLASHCARDS (The Result) ---
  return (
    <div className="container" style={{padding: '40px', height: '100vh', overflow: 'hidden'}}>
      <button className="back-btn" onClick={() => navigate('/')} style={{background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '16px'}}>
        ← BACK
      </button>

      <div className="content viewer-content" style={{display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '20px'}}>
        <h1 className="title" style={{marginBottom: '40px', letterSpacing: '0.1em'}}>YOUR FLASHCARDS ARE READY!</h1>

        {flashcards.length > 0 && (
            <div 
              className={`flashcard ${isFlipped ? 'flipped' : ''}`} 
              onClick={() => setIsFlipped(!isFlipped)}
              style={{
                width: '500px', height: '300px', position: 'relative', perspective: '1000px', cursor: 'pointer'
              }}
            >
              {/* INNER CONTAINER FOR FLIP ANIMATION */}
              <div style={{
                position: 'relative', width: '100%', height: '100%', textAlign: 'center', transition: 'transform 0.6s', transformStyle: 'preserve-3d',
                transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
              }}>
                
                {/* FRONT */}
                <div className="flashcard-front" style={{
                  position: 'absolute', width: '100%', height: '100%', backfaceVisibility: 'hidden',
                  background: 'linear-gradient(135deg, #2d1b3d, #1a0f2e)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '20px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '30px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
                }}>
                  <h3>{flashcards[currentIndex].front || flashcards[currentIndex].question}</h3>
                  <div style={{position: 'absolute', bottom: 15, fontSize: '12px', opacity: 0.5}}>(Click to flip)</div>
                </div>

                {/* BACK */}
                <div className="flashcard-back" style={{
                  position: 'absolute', width: '100%', height: '100%', backfaceVisibility: 'hidden',
                  background: '#a78bfa', color: '#1a0f2e', borderRadius: '20px', transform: 'rotateY(180deg)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '30px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
                }}>
                  <p style={{fontSize: '18px', fontWeight: '600'}}>{flashcards[currentIndex].back || flashcards[currentIndex].answer}</p>
                </div>

              </div>
            </div>
        )}

        <div className="navigation-buttons" style={{marginTop: '40px', display: 'flex', gap: '20px'}}>
          <button
            className="nav-btn"
            onClick={(e) => { e.stopPropagation(); handlePrevious(); }}
            disabled={currentIndex === 0}
            style={{padding: '12px 24px', borderRadius: '8px', background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none', cursor: currentIndex === 0 ? 'default' : 'pointer', opacity: currentIndex === 0 ? 0.5 : 1}}
          >
            ← PREVIOUS
          </button>
          <span style={{alignSelf: 'center', opacity: 0.7}}>{currentIndex + 1} / {flashcards.length}</span>
          <button
            className="nav-btn"
            onClick={(e) => { e.stopPropagation(); handleNext(); }}
            disabled={currentIndex === flashcards.length - 1}
            style={{padding: '12px 24px', borderRadius: '8px', background: '#6d28d9', color: 'white', border: 'none', cursor: currentIndex === flashcards.length - 1 ? 'default' : 'pointer', opacity: currentIndex === flashcards.length - 1 ? 0.5 : 1}}
          >
            NEXT →
          </button>
        </div>
      </div>
    </div>
  );
}

export default FlashcardViewer;