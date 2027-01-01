'use client';

import React, { useState } from 'react';
import { BARS } from '../data/bars.js';
import { VinterlysStar } from './Navbar.jsx';

export default function Footer({ onNavigate }) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() })
      });
      if (res.ok) {
        setSubscribed(true);
        setEmail('');
      }
    } catch {
      // ignore transient network failure
    }
  };

  return (
    <footer className="site-footer">
      {/* Subtle Nordic berry & spruce botanical silhouettes */}
      <div className="footer-botanical footer-botanical-left" aria-hidden="true" />
      <div className="footer-botanical footer-botanical-right" aria-hidden="true" />

      <div className="footer-inner">
        <div className="footer-top">
          <div className="footer-headline-col">
            <h2 className="footer-title">
              Stay in.
              <br />
              Unwrap slowly.
            </h2>
          </div>

          <div className="footer-newsletter-col">
            <p className="footer-newsletter-copy">
              First word on next winter&apos;s bars, the solstice drop and the
              odd lantern. Twice a season, never more.
            </p>
            <form className="footer-form" onSubmit={handleSubmit}>
              <input
                type="email"
                required
                placeholder="Your email address"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSubscribed(false);
                }}
                className="footer-input"
              />
              <button type="submit" className="footer-submit-btn">
                {subscribed ? 'SUBSCRIBED' : 'SUBSCRIBE'}
              </button>
            </form>
          </div>
        </div>

        <div className="footer-links-grid">
          <div>
            <div className="footer-col-title">SHOP</div>
            <ul>
              <li><a href="#shop" onClick={(e) => { e.preventDefault(); onNavigate('shop'); }}>All bars</a></li>
              <li><a href="#the-cut" onClick={(e) => { e.preventDefault(); onNavigate('the-cut'); }}>The six nights</a></li>
              <li><a href="#winter-box" onClick={(e) => { e.preventDefault(); onNavigate('winter-box'); }}>Winter box</a></li>
              <li><a href="#lantern" onClick={(e) => { e.preventDefault(); onNavigate('lantern'); }}>The lantern</a></li>
              <li><a href="#winter-box" onClick={(e) => { e.preventDefault(); onNavigate('winter-box'); }}>Gift cards</a></li>
            </ul>
          </div>

          <div>
            <div className="footer-col-title">ABOUT</div>
            <ul>
              <li><a href="#finale" onClick={(e) => { e.preventDefault(); onNavigate('finale'); }}>Our story</a></li>
              <li><a href="#the-cut" onClick={(e) => { e.preventDefault(); onNavigate('the-cut'); }}>The kitchen</a></li>
              <li><a href="#the-cut" onClick={(e) => { e.preventDefault(); onNavigate('the-cut'); }}>Cocoa we use</a></li>
              <li><a href="#finale" onClick={(e) => { e.preventDefault(); onNavigate('finale'); }}>Journal</a></li>
            </ul>
          </div>

          <div>
            <div className="footer-col-title">HELP</div>
            <ul>
              <li><a href="#shop" onClick={(e) => e.preventDefault()}>Shipping in the cold</a></li>
              <li><a href="#shop" onClick={(e) => e.preventDefault()}>Returns</a></li>
              <li><a href="#shop" onClick={(e) => e.preventDefault()}>Allergens</a></li>
              <li><a href="#shop" onClick={(e) => e.preventDefault()}>Contact</a></li>
            </ul>
          </div>

          <div>
            <div className="footer-col-title">SOCIAL</div>
            <ul>
              <li><a href="#instagram" onClick={(e) => e.preventDefault()}>Instagram</a></li>
              <li><a href="#pinterest" onClick={(e) => e.preventDefault()}>Pinterest</a></li>
              <li><a href="#tiktok" onClick={(e) => e.preventDefault()}>TikTok</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-brand-row">
            <VinterlysStar size={12} color="#e0c07c" />
            <span className="footer-wordmark">VINTERLYS</span>
            <div className="footer-dots">
              {BARS.map((b) => (
                <span
                  key={b.id}
                  style={{ backgroundColor: b.accent }}
                  title={b.name}
                />
              ))}
            </div>
          </div>

          <div className="footer-legal">
            © 2026 VINTERLYS. A CONCEPT BRAND. PRODUCTS, PRICES AND WEIGHTS ARE
            DEMONSTRATION VALUES.
          </div>
        </div>
      </div>
    </footer>
  );
}
