import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

function FlashcardViewer() {
  const location = useLocation();
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flashcards, setFlashcards] = useState([]);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    if (location.state?.flashcards) {
      setFlashcards(location.state.flashcards);
    } else {
      navigate('/generate');
    }
  }, [location, navigate]);

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setIsFlipped(false);
    }
  };

  const handleNext = () => {
    if (currentIndex < flashcards.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setIsFlipped(false);
    }
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  if (flashcards.length === 0) {
    return null;
  }

  return (
    <div className="container">
      <button className="back-btn" onClick={() => navigate('/generate')}>
        ← BACK
      </button>

      <div className="content viewer-content">
        <h1 className="title">YOUR FLASHCARDS ARE READY!</h1>

        <div className="flashcard-stack">
          {[0, 1, 2].map((offset) => {
            const index = currentIndex + offset;
            if (index >= flashcards.length) return null;

            return (
              <div
                key={index}
                className={`flashcard flashcard-${offset} ${offset === 0 && isFlipped ? 'flipped' : ''}`}
                style={{
                  zIndex: 3 - offset,
                }}
                onClick={offset === 0 ? handleFlip : undefined}
              >
                {offset === 0 && (
                  <>
                    <div className="flashcard-content flashcard-front">
                      <h3>{flashcards[index].question}</h3>
                    </div>
                    <div className="flashcard-content flashcard-back">
                      <p>{flashcards[index].answer}</p>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>

        <div className="navigation-buttons">
          <button
            className="nav-btn"
            onClick={handlePrevious}
            disabled={currentIndex === 0}
          >
            ← PREVIOUS
          </button>
          <button
            className="nav-btn"
            onClick={handleNext}
            disabled={currentIndex === flashcards.length - 1}
          >
            NEXT →
          </button>
        </div>
      </div>
    </div>
  );
}

export default FlashcardViewer;
