import React, { useEffect, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

import './App.css';
import heroImage from './assets/hero.jpg';
import Navigation from './components/Navigation';

function App() {
  const [isLoaded, setIsLoaded] = useState(false);

  // Track vertical scroll to smoothly fade out elements based on proportion
  const { scrollY } = useScroll();

  // Fades from opacity 1 down to opacity 0 as user scrolls from 0px to 50vh down
  const scrollIndicatorOpacity = useTransform(
    scrollY,
    [0, typeof window !== 'undefined' ? window.innerHeight * 0.5 : 400],
    [1, 0]
  );

  // Initialize Lenis smooth scroll
  useEffect(() => {
    const lenis = new Lenis();

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    // Add load class dynamically to trigger beautiful CSS transitions
    // Use a small delay so browser clearly registers the "before" state
    const timer = setTimeout(() => {
      setIsLoaded(true);
    }, 150);

    return () => clearTimeout(timer);
  }, []);

  return (
    <main className="dark app-container text-foreground bg-background">
      <div className="fixed top-0 w-full z-50">
        <Navigation />
      </div>

      {/* Heroic Section built with premium techy aesthetics */}
      <section className="hero-container">

        {/* Background Layer with scaling/opacity intro */}
        <img
          src={heroImage}
          alt="Event Horizon Background"
          className={`hero-background ${isLoaded ? 'loaded' : ''}`}
        />

        {/* Gradients and lighting effects to give a polished feel overlaying image */}
        <div className="hero-overlay" />
        <div className="hero-glow" />

        {/* Main textual content */}
        <div className={`hero-content ${isLoaded ? 'loaded' : ''}`}>
          <div className="hero-text-glow" />
          <h1 className="hero-title">EVENT HORIZON 3.0</h1>
          <p className={`hero-subtitle ${isLoaded ? 'loaded' : ''}`}>
            Discover The Unknown
          </p>
        </div>

        {/* Scroll Indicator */}
        <div className={`hero-scroll-indicator`} style={{ opacity: isLoaded ? 1 : 0, transition: 'opacity 2s ease-out 2.5s' }}>
          <motion.div style={{ opacity: scrollIndicatorOpacity }}>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', letterSpacing: '0.2em', textTransform: 'uppercase' }}>Scroll</div>
          </motion.div>
        </div>

      </section>

      {/* Spacer to show the smooth scroll indicator effect in reality */}
      <section id="about" style={{ height: '100vh', backgroundColor: 'var(--bg-color)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <h2 style={{ fontFamily: 'Outfit', color: 'var(--text-secondary)', fontWeight: 300, fontSize: '2rem' }}>About The Event</h2>
      </section>
    </main>
  );
}

export default App;
