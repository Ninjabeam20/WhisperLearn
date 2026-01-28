import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function FlashcardGenerator() {
  const [numCards, setNumCards] = useState('');
  const [audioFile, setAudioFile] = useState(null);
  const [audioName, setAudioName] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAudioFile(file);
      setAudioName(file.name);
    }
  };

  const handleGenerate = async () => {
    if (!numCards || !audioFile) {
      alert('Please enter number of flashcards and upload an audio file');
      return;
    }

    setIsGenerating(true);
    setProgress(0);

    const formData = new FormData();
    formData.append('audio', audioFile);
    formData.append('numCards', numCards);

    try {
      const progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 300);

      const response = await axios.post('/api/generate-flashcards', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      clearInterval(progressInterval);
      setProgress(100);

      setTimeout(() => {
        navigate('/view', { state: { flashcards: response.data.flashcards } });
      }, 500);
    } catch (error) {
      console.error('Error generating flashcards:', error);
      alert('Error generating flashcards. Please try again.');
      setIsGenerating(false);
      setProgress(0);
    }
  };

  return (
    <div className="container">
      <button className="back-btn" onClick={() => window.history.back()}>
        ← BACK
      </button>

      <div className="content">
        {!isGenerating ? (
          <>
            <h1 className="title">
              ENTER <span className="highlight">NUMBER OF FLASHCARDS</span>
            </h1>
            <input
              type="number"
              className="input-field"
              value={numCards}
              onChange={(e) => setNumCards(e.target.value)}
              placeholder="Enter number"
              min="1"
            />

            <h2 className="subtitle">NAME OF AUDIO</h2>
            <div className="file-upload-container">
              <input
                type="file"
                id="audio-upload"
                accept="audio/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
              <label htmlFor="audio-upload" className="file-input">
                {audioName || 'Choose audio file'}
              </label>
            </div>

            <button className="generate-btn" onClick={handleGenerate}>
              GENERATE
            </button>
          </>
        ) : (
          <>
            <h2 className="subtitle">{audioName}</h2>
            <div className="progress-container">
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${progress}%` }}></div>
              </div>
              <span className="progress-text">{progress}%</span>
            </div>
            <h1 className="generating-title">GENERATING...</h1>
            <p className="generating-subtitle">
              WE ARE ALMOST THERE, YOU WILL BE ABLE TO SEE YOUR FLASHCARDS IN A FEW SECONDS.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default FlashcardGenerator;