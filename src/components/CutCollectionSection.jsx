'use client';

import React, { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { BARS } from '../data/bars.js';

export default function CutCollectionSection({ onShopBar }) {
  const [cutIndex, setCutIndex] = useState(0);
  const trackRef = useRef(null);

  const handlePrev = () => setCutIndex((i) => (i - 1 + BARS.length) % BARS.length);
  const handleNext = () => setCutIndex((i) => (i + 1) % BARS.length);

  return (
    <section id="the-cut" className="cut-section">
      <div
        ref={trackRef}
        className="cut-track"
        style={{ transform: `translate3d(-${cutIndex * 100}%, 0, 0)` }}
      >
        {BARS.map((bar) => (
          <div
            key={bar.id}
            className={`cut-slide ${bar.isLight ? 'cut-light' : 'cut-dark'}`}
            style={{ background: bar.cutBg }}
          >
            {/* Giant faded editorial serif watermark */}
            <div className="cut-watermark" aria-hidden="true">
              {bar.cutWatermark}
            </div>

            {/* Subtle geometric Nordic horizon / stars line art along bottom */}
            <svg
              className="cut-horizon-art"
              viewBox="0 0 1440 120"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M0 95 L90 78 L160 95 L230 62 L305 95 L420 95 L470 72 L530 95 L680 95 L740 58 L810 95 L960 95 L1030 68 L1110 95 L1250 95 L1320 74 L1440 95"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.9"
                opacity="0.22"
              />
              <line
                x1="0"
                y1="95"
                x2="1440"
                y2="95"
                stroke="currentColor"
                strokeWidth="0.6"
                opacity="0.18"
              />
              {[110, 290, 520, 740, 990, 1210, 1380].map((x, idx) => (
                <text
                  key={idx}
                  x={x}
                  y={42 + (idx % 3) * 14}
                  fontSize="10"
                  fill="currentColor"
                  opacity="0.26"
                >
                  ✦
                </text>
              ))}
            </svg>

            <div className="cut-grid">
              {/* Left editorial column */}
              <div className="cut-left">
                <div className="cut-eyebrow">THE COLLECTION</div>
                <div className="cut-collection-title">
                  Six bars for the longest nights.
                </div>

                <div className="cut-meta">
                  {bar.index} / 06 · THE CUT
                </div>

                <h2 className="cut-bar-title">
                  {bar.titleLines.map((line, idx) => (
                    <span key={idx}>{line}</span>
                  ))}
                </h2>

                <p className="cut-tagline">{bar.tagline}</p>
                <p className="cut-desc">{bar.description}</p>

                <button
                  type="button"
                  className="cut-shop-btn"
                  onClick={() => onShopBar(bar)}
                >
                  <span>SHOP THIS BAR</span>
                  <ArrowRight size={14} strokeWidth={1.6} />
                </button>
              </div>

              {/* Center cross-section render */}
              <div className="cut-center">
                <img
                  src={bar.cutImage}
                  alt={`${bar.name} cross-section`}
                  className="cut-bar-image"
                  style={bar.imageFilter ? { filter: bar.imageFilter } : undefined}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = bar.heroImage;
                  }}
                />
              </div>

              {/* Right annotated callouts */}
              <div className="cut-callouts">
                {bar.layers.map((layer) => (
                  <div key={layer.num} className="cut-callout-row">
                    <span className="callout-line" />
                    <span className="callout-dot" />
                    <span className="callout-num">{layer.num}</span>
                    <span className="callout-label">{layer.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom slide controls */}
      <div className="cut-controls">
        <button
          type="button"
          className="cut-nav-btn"
          aria-label="Previous cut"
          onClick={handlePrev}
        >
          <ArrowLeft size={14} />
        </button>

        <div className="cut-progress-dots">
          {BARS.map((b, i) => (
            <button
              key={b.id}
              type="button"
              aria-label={`Cut ${b.index}: ${b.name}`}
              className={`cut-dot ${i === cutIndex ? 'active' : ''}`}
              onClick={() => setCutIndex(i)}
            />
          ))}
        </div>

        <button
          type="button"
          className="cut-nav-btn"
          aria-label="Next cut"
          onClick={handleNext}
        >
          <ArrowRight size={14} />
        </button>
      </div>
    </section>
  );
}
