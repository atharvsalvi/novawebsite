import React, { useEffect, useState, useRef } from 'react';
import Navigation from './components/Navigation';
import heroImage from './assets/hero.jpg';

function lerp(a, b, t) { return a + (b - a) * t; }

export default function WebsiteSection({ visible }) {
    const [loaded, setLoaded] = useState(false);

    // ── Parallax state ──────────────────────────────────────────────────────
    // Current displayed offset (smoothed)
    const current = useRef({ x: 0, y: 0 });
    // Target offset driven by raw mouse position
    const target = useRef({ x: 0, y: 0 });
    const rafRef = useRef(null);
    const [bgStyle, setBgStyle] = useState({});

    // Mouse-over the hero section → compute target offset
    const onMouseMove = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        // Normalise to -1 … +1
        const nx = (e.clientX - cx) / (rect.width / 2);
        const ny = (e.clientY - cy) / (rect.height / 2);
        // Move image opposite to cursor — feel is much more subtle
        target.current = { x: nx * -8, y: ny * -5 };
    };

    // Reset gently when pointer leaves
    const onMouseLeave = () => { target.current = { x: 0, y: 0 }; };

    // RAF loop — smoothly lerps current → target
    useEffect(() => {
        const tick = () => {
            current.current.x = lerp(current.current.x, target.current.x, 0.025);
            current.current.y = lerp(current.current.y, target.current.y, 0.025);
            setBgStyle({
                transform: `translate(${current.current.x}px, ${current.current.y}px)`,
            });
            rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(rafRef.current);
    }, []);

    // ── Trigger CSS enter animations once visible ──────────────────────────
    useEffect(() => {
        if (visible) {
            const t = setTimeout(() => setLoaded(true), 80);
            return () => clearTimeout(t);
        } else {
            setLoaded(false);
        }
    }, [visible]);

    return (
        <div className={`website-overlay ${visible ? 'website-overlay--visible' : ''}`}>

            {/* ── Sticky navbar ─────────────────────────────── */}
            <div className="website-nav-wrap">
                <Navigation />
            </div>

            {/* ── Hero section ──────────────────────────────── */}
            <section
                className="hero-container"
                onMouseMove={onMouseMove}
                onMouseLeave={onMouseLeave}
            >
                {/*
          Parallax wrapper: translates with the mouse.
          The image inside keeps its own CSS scale animation for the load effect.
          Scale(1.12) ensures no edges are revealed during the ±18px shift.
        */}
                <div className="hero-parallax-wrap" style={bgStyle}>
                    <img
                        src={heroImage}
                        alt="Event Horizon Background"
                        className={`hero-background ${loaded ? 'loaded' : ''}`}
                    />
                </div>

                <div className="hero-overlay" />
                <div className="hero-glow" />

                <div className={`hero-content ${loaded ? 'loaded' : ''}`}>
                    <div className="hero-text-glow" />
                    <h1 className="hero-title">EVENT HORIZON 3.0</h1>
                    <p className={`hero-subtitle ${loaded ? 'loaded' : ''}`}>
                        Discover The Unknown
                    </p>
                </div>

                <div
                    className="hero-scroll-indicator"
                    style={{ opacity: loaded ? 1 : 0, transition: 'opacity 2s ease-out 2.5s' }}
                >
                    <span className="hero-scroll-text">Scroll</span>
                </div>
            </section>

            {/* ── About section ─────────────────────────────── */}
            <section className="about-section">
                <h2 className="about-title">About The Event</h2>
            </section>
        </div>
    );
}
