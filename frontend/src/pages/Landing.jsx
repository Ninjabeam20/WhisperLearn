import React, { useEffect } from 'react';
import Topbar from '../components/Topbar';
import Hero from '../components/Hero';
import Features from '../components/Features';
import Community from '../components/Community';
import Footer from '../components/Footer';
import '../landing.css'; // Import the specific styles

const Landing = () => {
  useEffect(() => {
    // Scroll reveal logic
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    document.querySelectorAll('.reveal-on-scroll').forEach((el) => observer.observe(el));
  }, []);

  return (
    <div className="landing-page">
      <div className="background-layer" />
      <Topbar />
      <main>
        <section id="hero" className="section hero-section reveal-on-scroll"><Hero /></section>
        <section id="features" className="section reveal-on-scroll"><Features /></section>
        <section id="community" className="section reveal-on-scroll"><Community /></section>
      </main>
      <footer id="contact" className="footer-section reveal-on-scroll"><Footer /></footer>
    </div>
  );
};

export default Landing;