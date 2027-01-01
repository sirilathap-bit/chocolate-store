'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { BARS, WEIGHTS, formatINR } from '../data/bars.js';

const COLS = 8;
const ROWS = 4;

export default function HeroSection({
  activeIndex,
  setActiveIndex,
  onAddToBag,
  onAddToBox,
  onExploreBar
}) {
  const [selectedWeightIdx, setSelectedWeightIdx] = useState(0);
  const [wipeState, setWipeState] = useState(null); // { bar, phase: 'in'|'out' }
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0, visible: false });
  const dragStartRef = useRef(null);
  const canvasRef = useRef(null);
  const transitioningRef = useRef(false);

  const bar = BARS[activeIndex];
  const weight = WEIGHTS[selectedWeightIdx];
  const price = Math.round((bar.basePrice * weight.multiplier) / 10) * 10;

  // Atmospheric floating dust / snow / shimmer particles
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

    const count = 58;
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.8 + Math.random() * 2.4,
      vx: -0.18 + Math.random() * 0.36,
      vy: -0.22 + Math.random() * 0.44,
      alpha: 0.14 + Math.random() * 0.48
    }));

    const render = () => {
      ctx.clearRect(0, 0, w, h);
      const isLight = BARS[activeIndex].isLight;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10;
        if (p.y > h + 10) p.y = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = isLight
          ? `rgba(148, 160, 185, ${p.alpha * 0.6})`
          : `rgba(255, 248, 232, ${p.alpha})`;
        ctx.fill();
      }
      animId = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [activeIndex]);

  const goToIndex = (targetIdx) => {
    const normalized = (targetIdx + BARS.length) % BARS.length;
    if (normalized === activeIndex || transitioningRef.current) return;
    transitioningRef.current = true;
    const nextBar = BARS[normalized];

    setWipeState({ bar: nextBar, phase: 'cover' });
    setTimeout(() => {
      setActiveIndex(normalized);
      setWipeState({ bar: nextBar, phase: 'reveal' });
    }, 380);
    setTimeout(() => {
      setWipeState(null);
      transitioningRef.current = false;
    }, 780);
  };

  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setMouseOffset({ x: nx * 18, y: ny * 12 });
    setCursorPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      visible: nx > -0.22 && nx < 0.25 && ny > -0.35 && ny < 0.35
    });
  };

  const handlePointerDown = (e) => {
    if (e.target.closest('button') || e.target.closest('a')) return;
    dragStartRef.current = e.clientX;
  };

  const handlePointerUp = (e) => {
    if (dragStartRef.current === null) return;
    const delta = e.clientX - dragStartRef.current;
    dragStartRef.current = null;
    if (Math.abs(delta) > 55) {
      goToIndex(delta < 0 ? activeIndex + 1 : activeIndex - 1);
    }
  };

  return (
    <section
      id="hero"
      className={`hero-section ${bar.isLight ? 'hero-light' : 'hero-dark'}`}
      style={{ background: bar.bgGradient }}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={() => {
        setMouseOffset({ x: 0, y: 0 });
        setCursorPos((p) => ({ ...p, visible: false }));
      }}
    >
      {/* Floating dust/snow canvas */}
      <canvas ref={canvasRef} className="hero-particles" aria-hidden="true" />

      {/* Center floating chocolate bar render */}
      <div
        className="hero-media-stage"
        style={{
          transform: `translate3d(${mouseOffset.x}px, ${mouseOffset.y}px, 0)`
        }}
      >
        <img
          key={bar.id}
          src={bar.heroImage}
          alt={bar.name}
          className="hero-bar-image"
          style={bar.imageFilter ? { filter: bar.imageFilter } : undefined}
          draggable={false}
        />
      </div>

      {/* Custom floating DRAG circle */}
      <div
        className={`hero-drag-cursor ${cursorPos.visible ? 'visible' : ''}`}
        style={{
          transform: `translate3d(${cursorPos.x - 32}px, ${cursorPos.y - 32}px, 0)`
        }}
      >
        <span>DRAG</span>
      </div>

      {/* Foreground editorial grid */}
      <div className="hero-content">
        <div className="hero-left">
          <div className="hero-eyebrow">
            <span>THE LONG-NIGHT COLLECTION</span>
            <span>WINTER 26</span>
          </div>

          <h1 className="hero-title">
            {bar.titleLines.map((line, i) => (
              <span key={i} className="hero-title-line">
                {line}
              </span>
            ))}
          </h1>

          <p className="hero-tagline">{bar.tagline}</p>
          <p className="hero-desc">{bar.description}</p>

          <button
            type="button"
            className="hero-explore-btn"
            onClick={() => onExploreBar(bar)}
          >
            <span>EXPLORE THE BAR</span>
            <ArrowRight size={14} strokeWidth={1.6} />
          </button>
        </div>

        <div className="hero-right">
          <div className="hero-spec-group">
            <div className="hero-spec-label">CHOCOLATE</div>
            <div className="hero-spec-value">{bar.chocolate}</div>
          </div>

          <div className="hero-spec-group">
            <div className="hero-spec-label">NOTES</div>
            <div className="hero-spec-value">{bar.notes}</div>
          </div>

          <div className="hero-weights" role="group" aria-label="Weight selector">
            {WEIGHTS.map((w, idx) => (
              <button
                key={w.label}
                type="button"
                className={`weight-pill ${idx === selectedWeightIdx ? 'active' : ''}`}
                onClick={() => setSelectedWeightIdx(idx)}
              >
                {w.label}
              </button>
            ))}
          </div>

          <div className="hero-price">{formatINR(price)}</div>

          <div className="hero-actions">
            <button
              type="button"
              className="hero-btn-primary"
              onClick={() =>
                onAddToBag({
                  id: `${bar.id}-${weight.label}`,
                  name: bar.name,
                  subtitle: `${weight.label} · ${bar.chocolate}`,
                  price,
                  qty: 1,
                  image: bar.shopImage || bar.heroImage,
                  accent: bar.sleeveColor
                })
              }
            >
              ADD TO BAG
            </button>
            <button
              type="button"
              className="hero-btn-secondary"
              onClick={() => onAddToBox(bar)}
            >
              ADD TO A WINTER BOX
            </button>
          </div>

          <div className="hero-disclaimer">
            DEMONSTRATION PRICES AND WEIGHTS.
          </div>
        </div>
      </div>

      {/* Bottom controls */}
      <div className="hero-bottom">
        <div className="hero-counter">
          <span className="hero-counter-current">{bar.index}</span>
          <span className="hero-counter-total">/ 06</span>
        </div>

        <div className="hero-dots-wrap">
          <button
            type="button"
            className="hero-arrow-btn"
            aria-label="Previous bar"
            onClick={() => goToIndex(activeIndex - 1)}
          >
            <ArrowLeft size={14} />
          </button>

          <div className="hero-dots">
            {BARS.map((b, idx) => (
              <button
                key={b.id}
                type="button"
                aria-label={`View ${b.name}`}
                className={`hero-dot ${idx === activeIndex ? 'active' : ''}`}
                style={{
                  backgroundColor:
                    idx === activeIndex
                      ? b.isLight
                        ? '#1a2036'
                        : b.accent
                      : b.dotColor
                }}
                onClick={() => goToIndex(idx)}
              />
            ))}
          </div>

          <button
            type="button"
            className="hero-arrow-btn"
            aria-label="Next bar"
            onClick={() => goToIndex(activeIndex + 1)}
          >
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="hero-hint">
          <span>DRAG TO EXPLORE</span>
          <span className="hint-dot">·</span>
          <span>SCROLL TO DISCOVER</span>
        </div>
      </div>

      {/* Signature 3D beveled chocolate tile wipe overlay */}
      {wipeState && (
        <div
          className={`tile-wipe-overlay ${wipeState.phase} ${
            wipeState.bar.marbled ? 'marbled' : ''
          }`}
          style={{
            '--tile-base': wipeState.bar.tileBase,
            '--tile-highlight': wipeState.bar.tileHighlight,
            '--tile-shadow': wipeState.bar.tileShadow
          }}
          aria-hidden="true"
        >
          {Array.from({ length: ROWS * COLS }).map((_, i) => (
            <div key={i} className="choc-tile" />
          ))}
        </div>
      )}
    </section>
  );
}
