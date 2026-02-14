import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const scrollToSection = (id) => {
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

const Topbar = () => {
  const [loaded, setLoaded] = useState(false);
    const navigate = useNavigate();

  useEffect(() => {
    const timeout = setTimeout(() => setLoaded(true), 80);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <header className={`topbar ${loaded ? 'topbar-visible' : ''}`}>
      <div className="topbar-inner glass-panel">
        <div className="logo-area">
          <div className="logo-badge" aria-label="WhisperLearn logo">
            <svg
              width="28"
              height="28"
              viewBox="0 0 40 40"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="logoGradient" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#b676ff" />
                  <stop offset="50%" stopColor="#5a32ff" />
                  <stop offset="100%" stopColor="#821b94" />
                </linearGradient>
              </defs>
              <rect
                x="4"
                y="6"
                width="28"
                height="20"
                rx="8"
                fill="url(#logoGradient)"
              />
              <path
                d="M14 24 L12 30 L18 24"
                fill="url(#logoGradient)"
                opacity="0.9"
              />
              <line
                x1="13"
                y1="12"
                x2="13"
                y2="20"
                stroke="#ffffff"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <line
                x1="18"
                y1="11"
                x2="18"
                y2="21"
                stroke="#ffffff"
                strokeWidth="1.5"
                strokeLinecap="round"
                opacity="0.9"
              />
              <line
                x1="23"
                y1="13"
                x2="23"
                y2="19"
                stroke="#ffffff"
                strokeWidth="1.5"
                strokeLinecap="round"
                opacity="0.7"
              />
            </svg>
          </div>
          <span className="logo-text">WhisperLearn</span>
        </div>
        <nav className="nav">
          <button
            className="nav-link"
            onClick={() => scrollToSection('features')}
          >
            Features
          </button>
          <button
            className="nav-link"
            onClick={() => scrollToSection('community')}
          >
            Community
          </button>
          <button
            className="nav-link"
            onClick={() => scrollToSection('contact')}
          >
            Contact
          </button>
          <button
            className="btn btn-primary nav-cta"
            onClick={() => navigate('/login')}          >
            Start today &rarr;
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Topbar;


