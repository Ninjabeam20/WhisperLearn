import React from 'react';

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <div className="footer glass-panel">
      <div className="footer-columns">
        <div className="footer-column">
          <h3>Product</h3>
          <ul>
            <li>Overview</li>
            <li>Features</li>
            <li>Roadmap</li>
          </ul>
        </div>
        <div className="footer-column">
          <h3>Community</h3>
          <ul>
            <li>Study groups</li>
            <li>Campus partners</li>
            <li>Feedback</li>
          </ul>
        </div>
        <div className="footer-column">
          <h3>Contact</h3>
          <ul>
            <li>Utkarsh Gupta</li>
            <li>Bianca Sawant</li>
            <li>Nihira Neralwar</li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {year} WhisperLearn</span>
      </div>
    </div>
  );
};

export default Footer;


