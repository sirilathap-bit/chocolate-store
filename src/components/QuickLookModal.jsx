'use client';

import React from 'react';
import { X } from 'lucide-react';
import { formatINR } from '../data/bars.js';

export default function QuickLookModal({ bar, onClose, onAddToBag, onAddToBox }) {
  if (!bar) return null;

  return (
    <div className="ql-backdrop" onClick={onClose}>
      <div
        className="ql-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={bar.name}
      >
        <button
          type="button"
          className="ql-close"
          onClick={onClose}
          aria-label="Close quick look"
        >
          <X size={18} />
        </button>

        <div className="ql-media" style={{ background: bar.bgGradient }}>
          <img src={bar.heroImage} alt={bar.name} />
        </div>

        <div className="ql-body">
          <div className="ql-index">{bar.index} / 06 · WINTER 26</div>
          <h3 className="ql-title">{bar.name}</h3>
          <p className="ql-tagline">{bar.tagline}</p>
          <p className="ql-desc">{bar.description}</p>

          <div className="ql-specs">
            <div>
              <span>CHOCOLATE</span>
              <strong>{bar.chocolate}</strong>
            </div>
            <div>
              <span>NOTES</span>
              <strong>{bar.notes}</strong>
            </div>
          </div>

          <div className="ql-price">{formatINR(bar.basePrice)} · 50 g</div>

          <div className="ql-actions">
            <button
              type="button"
              className="shop-btn-primary"
              onClick={() => {
                onAddToBag({
                  id: `${bar.id}-50 g`,
                  name: bar.name,
                  subtitle: `50 g · ${bar.chocolate}`,
                  price: bar.basePrice,
                  qty: 1,
                  image: bar.shopImage || bar.heroImage,
                  accent: bar.sleeveColor
                });
                onClose();
              }}
            >
              ADD TO BAG
            </button>
            <button
              type="button"
              className="shop-btn-secondary"
              onClick={() => {
                onAddToBox(bar);
                onClose();
              }}
            >
              ADD TO WINTER BOX
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
