'use client';

import React, { useEffect, useRef } from 'react';
import { BARS } from '../data/bars.js';

export default function AuroraFinaleSection({ onBuildBox, onSeeBars }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let w = (canvas.width = canvas.offsetWidth);
    let h = (canvas.height = canvas.offsetHeight);

    const handleResize = () => {
      if (!canvas) return;
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener('resize', handleResize);

    const snow = Array.from({ length: 110 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.7 + Math.random() * 2.2,
      vy: 0.25 + Math.random() * 0.6,
      vx: -0.2 + Math.random() * 0.4,
      a: 0.35 + Math.random() * 0.6
    }));

    let t = 0;
    const render = () => {
      t += 0.008;
      ctx.clearRect(0, 0, w, h);

      // Night sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#092420');
      sky.addColorStop(0.32, '#071b24');
      sky.addColorStop(0.68, '#0c1828');
      sky.addColorStop(1, '#080c17');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Aurora borealis ribbons across the top half
      for (let band = 0; band < 4; band++) {
        ctx.save();
        ctx.beginPath();
        const baseY = h * (0.14 + band * 0.065);
        ctx.moveTo(0, baseY);
        for (let x = 0; x <= w; x += 28) {
          const wave =
            Math.sin(x * 0.0032 + t * (1.1 + band * 0.25) + band) * 34 +
            Math.cos(x * 0.007 - t * 0.8 + band * 2) * 16;
          ctx.lineTo(x, baseY + wave);
        }
        ctx.lineTo(w, 0);
        ctx.lineTo(0, 0);
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, 0, 0, h * 0.48);
        grad.addColorStop(0, 'rgba(54, 214, 152, 0)');
        grad.addColorStop(0.35, `rgba(74, 232, 168, ${0.14 - band * 0.022})`);
        grad.addColorStop(0.7, `rgba(116, 240, 196, ${0.22 - band * 0.03})`);
        grad.addColorStop(1, 'rgba(40, 180, 130, 0)');
        ctx.fillStyle = grad;
        ctx.filter = 'blur(18px)';
        ctx.fill();
        ctx.restore();
      }

      // Snow particles
      for (const s of snow) {
        s.y += s.vy;
        s.x += s.vx + Math.sin(t + s.r) * 0.15;
        if (s.y > h) {
          s.y = -6;
          s.x = Math.random() * w;
        }
        if (s.x > w) s.x = 0;
        if (s.x < 0) s.x = w;

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(235, 245, 255, ${s.a})`;
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <section id="finale" className="finale-section">
      <canvas ref={canvasRef} className="finale-canvas" aria-hidden="true" />

      {/* Dark snow-capped mountain silhouette */}
      <svg
        className="finale-mountains"
        viewBox="0 0 1440 240"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 120 Q240 60 520 115 T1040 85 T1440 125 L1440 240 L0 240 Z"
          fill="#070a12"
          opacity="0.92"
        />
      </svg>

      <div className="finale-content">
        {/* Orbiting chocolate bars + central golden 8-pointed star */}
        <div className="finale-orbit-stage">
          {BARS.map((bar, idx) => (
            <div key={bar.id} className={`finale-orbit-bar orbit-${idx}`}>
              <img
                src={bar.heroImage}
                alt=""
                aria-hidden="true"
                style={bar.imageFilter ? { filter: bar.imageFilter } : undefined}
              />
            </div>
          ))}

          <div className="finale-star-wrap">
            <svg viewBox="0 0 240 240" className="finale-star-svg" aria-label="Vinterlys golden star ornament">
              <defs>
                <linearGradient id="goldFacetLight" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fff2c2" />
                  <stop offset="50%" stopColor="#d8ab5a" />
                  <stop offset="100%" stopColor="#8c6122" />
                </linearGradient>
                <linearGradient id="goldFacetDark" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#9d7130" />
                  <stop offset="60%" stopColor="#5a3a18" />
                  <stop offset="100%" stopColor="#2e1b0a" />
                </linearGradient>
                <radialGradient id="goldCenterOrb" cx="38%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#ffeab0" />
                  <stop offset="45%" stopColor="#b8843a" />
                  <stop offset="100%" stopColor="#422911" />
                </radialGradient>
              </defs>
              {/* 8 faceted star points */}
              {Array.from({ length: 8 }).map((_, i) => (
                <g key={i} transform={`rotate(${i * 45} 120 120)`}>
                  <polygon points="120,12 138,100 120,120" fill="url(#goldFacetLight)" />
                  <polygon points="120,12 102,100 120,120" fill="url(#goldFacetDark)" />
                </g>
              ))}
              <circle cx="120" cy="120" r="24" fill="url(#goldCenterOrb)" stroke="#f5d58c" strokeWidth="1" />
            </svg>
          </div>
        </div>

        {/* Chiseled metallic gold VINTERLYS wordmark */}
        <h2 className="finale-wordmark">VINTERLYS</h2>

        <p className="finale-tagline-main">Chocolate for the long nights.</p>
        <p className="finale-tagline-sub">
          Made slowly in a cold country. Unwrapped slowly somewhere warm.
        </p>

        <div className="finale-actions">
          <button
            type="button"
            className="finale-btn-primary"
            onClick={onBuildBox}
          >
            BUILD A WINTER BOX
          </button>
          <button
            type="button"
            className="finale-btn-secondary"
            onClick={onSeeBars}
          >
            SEE ALL SIX BARS
          </button>
        </div>
      </div>
    </section>
  );
}
