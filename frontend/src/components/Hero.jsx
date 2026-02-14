import React from 'react';

const Hero = () => {
  return (
    <div className="hero-wrapper">
      <div className="hero-card glass-panel">
        <div className="hero-copy">
          <p className="eyebrow">AI-first study workspace</p>
          <h1>Turn any audio into a complete study guide.</h1>
          <p className="hero-subtitle">Upload. Learn. Share.</p>
          <div className="hero-actions">
            <button className="btn btn-primary">Start today &rarr;</button>
            <button
              className="btn btn-secondary"
              onClick={() => {
                const el = document.getElementById('features');
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }}
            >
              View features
            </button>
          </div>
          <p className="hero-note">
            WhisperLearn turns long lectures into summaries, flashcards, and
            shared workspaces in minutes.
          </p>
        </div>
        <div className="hero-visual">
          <div className="hero-visual-header">
            <span className="dot red" />
            <span className="dot yellow" />
            <span className="dot green" />
            <span className="hero-visual-title">Workspace · Study mode</span>
          </div>
          <div className="hero-visual-body">
            <div className="imagePlaceholder">
                <img
                src="/feat.jpeg"
                alt="WhisperLearn app preview"
                className="placeholderImage"
                />
            </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;


