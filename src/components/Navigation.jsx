import React, { useState } from 'react';
import logoImage from '../assets/logo.png';

export default function Navigation() {
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <nav className="site-nav">
            <div className="site-nav-inner">
                <div className="site-nav-brand">
                    <img src={logoImage} alt="DJS NOVA Logo" />
                </div>

                <div className={`site-nav-links ${menuOpen ? 'open' : ''}`}>
                    <a href="#">Features</a>
                    <a href="#" className="active">Events</a>
                    <a href="#">Schedule</a>
                </div>

                <div className="site-nav-actions">
                    <a href="#" className="site-nav-btn">Register Now</a>
                    <button
                        className="site-nav-hamburger"
                        onClick={() => setMenuOpen(o => !o)}
                        aria-label="Toggle menu"
                    >
                        <span /><span /><span />
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            <div className={`site-nav-mobile ${menuOpen ? 'open' : ''}`}>
                <a href="#">Features</a>
                <a href="#" className="active">Events</a>
                <a href="#">Schedule</a>
                <a href="#" className="site-nav-btn">Register Now</a>
            </div>
        </nav>
    );
}
