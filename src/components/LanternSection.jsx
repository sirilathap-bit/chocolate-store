'use client';

import React, { useState } from 'react';
import { BARS } from '../data/bars.js';

export default function LanternSection() {
  const [lifted, setLifted] = useState(false);

  return (
    <section id="lantern" className="lantern-section">
      {/* Subtle twinkling stars background */}
      <div className="lantern-stars" aria-hidden="true">
        {Array.from({ length: 48 }).map((_, i) => (
          <span
            key={i}
            className="lantern-star-dot"
            style={{
              left: `${(i * 23 + 11) % 100}%`,
              top: `${(i * 37 + 7) % 100}%`,
              animationDelay: `${(i % 7) * 0.6}s`,
              opacity: 0.14 + (i % 5) * 0.11
            }}
          />
        ))}
      </div>

      <div className="lantern-inner">
        <div className="lantern-left">
          <div className="lantern-eyebrow">THE LANTERN</div>
          <h2 className="lantern-title">
            Some nights need a
            <br />
            little light.
          </h2>
          <p className="lantern-desc">
            A hollow sphere of 70% dark chocolate, brushed with copper. Lift the
            top and twelve bonbons rise out of it.
          </p>
        </div>

        <div className="lantern-right">
          <div
            className={`lantern-stage ${lifted ? 'lifted' : ''}`}
            onMouseEnter={() => setLifted(true)}
            onMouseLeave={() => setLifted(false)}
            onClick={() => setLifted((v) => !v)}
            role="button"
            tabIndex={0}
            aria-label="Toggle chocolate lantern lid"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setLifted((v) => !v);
              }
            }}
          >
            {/* Warm golden ambient light from inside the hollow sphere */}
            <div className="lantern-glow" aria-hidden="true" />

            {/* Sculpted 3D Hollow Dark Chocolate Sphere brushed with Copper & Gold Stars */}
            <svg
              viewBox="0 0 420 420"
              className="lantern-svg"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="chocDomeTop" cx="38%" cy="32%" r="68%">
                  <stop offset="0%" stopColor="#6e4b38" />
                  <stop offset="32%" stopColor="#3c2418" />
                  <stop offset="72%" stopColor="#1e110b" />
                  <stop offset="100%" stopColor="#0d0705" />
                </radialGradient>
                <radialGradient id="chocBowlBottom" cx="36%" cy="55%" r="68%">
                  <stop offset="0%" stopColor="#5d3d2c" />
                  <stop offset="38%" stopColor="#2e1b12" />
                  <stop offset="78%" stopColor="#180e09" />
                  <stop offset="100%" stopColor="#0a0504" />
                </radialGradient>
                <radialGradient id="chocRimInterior" cx="50%" cy="48%" r="55%">
                  <stop offset="0%" stopColor="#7a4c2e" />
                  <stop offset="55%" stopColor="#2f1a10" />
                  <stop offset="100%" stopColor="#140b07" />
                </radialGradient>
                <linearGradient id="copperBrush" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6e3f1f" stopOpacity="0.1" />
                  <stop offset="28%" stopColor="#c47d42" stopOpacity="0.58" />
                  <stop offset="52%" stopColor="#f0bd7d" stopOpacity="0.72" />
                  <stop offset="78%" stopColor="#a66230" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#522c14" stopOpacity="0.1" />
                </linearGradient>
                <clipPath id="topDomeClip">
                  <path d="M70 202 A140 140 0 0 1 350 202 Z" />
                </clipPath>
                <clipPath id="bottomBowlClip">
                  <path d="M70 218 A140 140 0 0 0 350 218 Z" />
                </clipPath>
              </defs>

              {/* Soft shadow beneath the sphere */}
              <ellipse cx="210" cy="368" rx="110" ry="16" fill="#000" opacity="0.55" />

              {/* Bottom Bowl Half */}
              <g className="lantern-bottom-group">
                <ellipse cx="210" cy="218" rx="140" ry="28" fill="url(#chocRimInterior)" stroke="#5c3923" strokeWidth="2" />
                <path d="M70 218 A140 140 0 0 0 350 218 L350 218 C350 236 286 248 210 248 C134 248 70 236 70 218 Z" fill="url(#chocBowlBottom)" />
                {/* Brushed copper streaks on bottom bowl */}
                <g clipPath="url(#bottomBowlClip)">
                  <path d="M55 245 Q210 278 365 240" stroke="url(#copperBrush)" strokeWidth="18" fill="none" opacity="0.55" />
                  <path d="M65 275 Q210 308 355 270" stroke="url(#copperBrush)" strokeWidth="10" fill="none" opacity="0.42" />
                  <path d="M85 305 Q210 332 335 298" stroke="url(#copperBrush)" strokeWidth="7" fill="none" opacity="0.34" />
                  <path d="M110 330 Q210 352 310 326" stroke="#d49654" strokeWidth="3" fill="none" opacity="0.28" />
                </g>
              </g>

              {/* Rising Bonbons between the halves */}
              <g className="lantern-bonbons-svg">
                {[...BARS, ...BARS].slice(0, 7).map((b, i) => {
                  const cx = 132 + i * 26;
                  const cy = 204 + (i % 2 === 0 ? -8 : 6);
                  return (
                    <g
                      key={i}
                      className="lantern-bonbon-item"
                      style={{ '--idx': i }}
                    >
                      <circle cx={cx} cy={cy} r="13" fill={b.bonbonColor} />
                      <circle cx={cx - 3.5} cy={cy - 4} r="4.5" fill={b.bonbonGloss} opacity="0.65" />
                    </g>
                  );
                })}
              </g>

              {/* Top Dome Lid Half (lifts smoothly on hover/click) */}
              <g className="lantern-lid-group">
                <path d="M70 202 A140 140 0 0 1 350 202 C350 218 286 228 210 228 C134 228 70 218 70 202 Z" fill="url(#chocDomeTop)" />
                {/* Brushed copper streaks on top dome */}
                <g clipPath="url(#topDomeClip)">
                  <path d="M60 175 Q210 205 360 165" stroke="url(#copperBrush)" strokeWidth="14" fill="none" opacity="0.6" />
                  <path d="M75 135 Q210 160 345 128" stroke="url(#copperBrush)" strokeWidth="9" fill="none" opacity="0.45" />
                  <path d="M100 98 Q210 120 320 96" stroke="#e3a664" strokeWidth="4" fill="none" opacity="0.32" />
                </g>
                {/* Embossed golden Nordic stars */}
                {[
                  [148, 128, 1],
                  [206, 98, 1.3],
                  [268, 134, 0.9],
                  [182, 166, 0.85],
                  [246, 178, 1.05],
                  [122, 178, 0.72],
                  [294, 176, 0.78]
                ].map(([sx, sy, sc], idx) => (
                  <path
                    key={idx}
                    transform={`translate(${sx},${sy}) scale(${sc})`}
                    d="M0 -7 L1.8 -1.8 L7 0 L1.8 1.8 L0 7 L-1.8 1.8 L-7 0 L-1.8 -1.8 Z"
                    fill="#e6b86a"
                    opacity="0.92"
                  />
                ))}
                {/* Crisp specular edge on rim */}
                <path d="M70 202 C70 218 134 228 210 228 C286 228 350 218 350 202" fill="none" stroke="#c78b50" strokeWidth="1.4" opacity="0.6" />
              </g>
            </svg>

            <div className="lantern-hint">
              {lifted ? 'CLICK OR MOVE AWAY TO CLOSE' : 'HOVER TO LIFT THE LID'}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
