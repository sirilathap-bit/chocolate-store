'use client';

import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { BARS, WEIGHTS, formatINR } from '../data/bars.js';

export default function ShopSection({ onAddToBag, onAddToBox, onQuickLook }) {
  const [weights, setWeights] = useState(() =>
    Object.fromEntries(BARS.map((b) => [b.id, 0]))
  );
  const [qtys, setQtys] = useState(() =>
    Object.fromEntries(BARS.map((b) => [b.id, 1]))
  );

  const setWeight = (id, idx) =>
    setWeights((prev) => ({ ...prev, [id]: idx }));

  const changeQty = (id, delta) =>
    setQtys((prev) => ({ ...prev, [id]: Math.max(1, prev[id] + delta) }));

  return (
    <section id="shop" className="shop-section">
      <div className="shop-inner">
        <div className="shop-header">
          <div className="shop-eyebrow">THE SHOP</div>
          <p className="shop-subtitle">
            Six bars, three sizes each. Prices and weights are demonstration
            values.
          </p>
        </div>

        <div className="shop-grid">
          {BARS.map((bar) => {
            const wIdx = weights[bar.id] ?? 0;
            const weight = WEIGHTS[wIdx];
            const qty = qtys[bar.id] ?? 1;
            const unitPrice =
              Math.round((bar.basePrice * weight.multiplier) / 10) * 10;

            return (
              <article key={bar.id} className="shop-card">
                <div
                  className="shop-card-media"
                  style={{ '--card-accent': bar.sleeveColor }}
                >
                  <span className="shop-card-index">{bar.index}</span>
                  <div className="shop-card-bg-word" aria-hidden="true">
                    {bar.cutWatermark.toUpperCase()}
                  </div>

                  <img
                    src={bar.shopImage}
                    alt={`${bar.name} chocolate bar`}
                    className="shop-card-img"
                    style={bar.imageFilter ? { filter: bar.imageFilter } : undefined}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = bar.heroImage;
                    }}
                  />

                  <button
                    type="button"
                    className="shop-quick-look"
                    onClick={() => onQuickLook(bar)}
                  >
                    QUICK LOOK
                  </button>
                </div>

                <div className="shop-card-body">
                  <div className="shop-card-head">
                    <h3 className="shop-card-name">{bar.name}</h3>
                    <span className="shop-card-price">
                      {formatINR(unitPrice * qty)}
                    </span>
                  </div>

                  <div className="shop-card-notes">{bar.notes}</div>

                  <div className="shop-card-controls">
                    <div className="shop-weights">
                      {WEIGHTS.map((w, idx) => (
                        <button
                          key={w.label}
                          type="button"
                          className={`shop-weight-pill ${
                            idx === wIdx ? 'active' : ''
                          }`}
                          onClick={() => setWeight(bar.id, idx)}
                        >
                          {w.label}
                        </button>
                      ))}
                    </div>

                    <div className="shop-qty">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => changeQty(bar.id, -1)}
                      >
                        <Minus size={11} />
                      </button>
                      <span>{qty}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => changeQty(bar.id, 1)}
                      >
                        <Plus size={11} />
                      </button>
                    </div>
                  </div>

                  <div className="shop-card-actions">
                    <button
                      type="button"
                      className="shop-btn-primary"
                      onClick={() =>
                        onAddToBag({
                          id: `${bar.id}-${weight.label}`,
                          name: bar.name,
                          subtitle: `${weight.label} · ${bar.chocolate}`,
                          price: unitPrice,
                          qty,
                          image: bar.shopImage || bar.heroImage,
                          accent: bar.sleeveColor
                        })
                      }
                    >
                      ADD TO BAG
                    </button>
                    <button
                      type="button"
                      className="shop-btn-secondary"
                      onClick={() => onAddToBox(bar)}
                    >
                      ADD TO BOX
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
