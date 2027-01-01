'use client';

import React from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { formatINR } from '../data/bars.js';

export default function BagDrawer({ open, items, checkoutMsg, onCheckout, onClose, onUpdateQty, onRemove }) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <>
      <div
        className={`bag-backdrop ${open ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`bag-drawer ${open ? 'open' : ''}`}
        aria-label="Shopping bag"
      >
        <div className="bag-header">
          <div>
            <div className="bag-eyebrow">YOUR SELECTION</div>
            <h3 className="bag-title">Bag ({items.reduce((s, i) => s + i.qty, 0)})</h3>
          </div>
          <button
            type="button"
            className="bag-close-btn"
            aria-label="Close bag"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="bag-items">
          {items.length === 0 ? (
            <div className="bag-empty">
              Your bag is quiet for now. Add a bar or build a winter box.
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="bag-item">
                <div
                  className="bag-item-thumb"
                  style={{ backgroundColor: item.accent || '#1f263e' }}
                >
                  {item.image && <img src={item.image} alt={item.name} />}
                </div>
                <div className="bag-item-info">
                  <div className="bag-item-name">{item.name}</div>
                  <div className="bag-item-sub">{item.subtitle}</div>
                  <div className="bag-item-row">
                    <div className="bag-qty-ctrl">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, -1)}
                        aria-label="Decrease"
                      >
                        <Minus size={11} />
                      </button>
                      <span>{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, 1)}
                        aria-label="Increase"
                      >
                        <Plus size={11} />
                      </button>
                    </div>
                    <span className="bag-item-price">
                      {formatINR(item.price * item.qty)}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className="bag-remove-btn"
                  aria-label="Remove item"
                  onClick={() => onRemove(item.id)}
                >
                  <X size={14} />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="bag-footer">
          <div className="bag-subtotal-row">
            <span>Subtotal</span>
            <strong>{formatINR(subtotal)}</strong>
          </div>
          <button
            type="button"
            className="bag-checkout-btn"
            disabled={items.length === 0}
            onClick={onCheckout}
          >
            PLACE ORDER
          </button>
          {checkoutMsg && (
            <div className="bag-order-msg">{checkoutMsg}</div>
          )}
          <div className="bag-demo-note">
            Demonstration prices and weights.
          </div>
        </div>
      </aside>
    </>
  );
}
