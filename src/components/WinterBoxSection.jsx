'use client';

import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { BARS, BOX_SIZES, formatINR } from '../data/bars.js';

const STEPS = [
  { id: 1, num: '01', label: 'Size' },
  { id: 2, num: '02', label: 'Fill' },
  { id: 3, num: '03', label: 'Wrap' },
  { id: 4, num: '04', label: 'Note' },
  { id: 5, num: '05', label: 'Close' }
];

export default function WinterBoxSection({ prefilledBar, onClearPrefill, onAddBoxToBag }) {
  const [step, setStep] = useState(1);
  const [selectedSizeId, setSelectedSizeId] = useState('dozen');
  const [filledSlots, setFilledSlots] = useState([]);
  const [wrapId, setWrapId] = useState('polar-night');
  const [recipient, setRecipient] = useState('');
  const [message, setMessage] = useState('');
  const [addedFeedback, setAddedFeedback] = useState(false);

  const selectedSize = BOX_SIZES.find((s) => s.id === selectedSizeId) || BOX_SIZES[2];
  const selectedWrap = BARS.find((b) => b.id === wrapId) || BARS[0];

  React.useEffect(() => {
    if (prefilledBar) {
      setStep(2);
      setFilledSlots((prev) => {
        if (prev.length >= selectedSize.count) return prev;
        return [...prev, prefilledBar.id];
      });
      onClearPrefill?.();
    }
  }, [prefilledBar, selectedSize.count, onClearPrefill]);

  const handleSizeChange = (sizeId) => {
    setSelectedSizeId(sizeId);
    const nextSize = BOX_SIZES.find((s) => s.id === sizeId);
    setFilledSlots((prev) => prev.slice(0, nextSize.count));
  };

  const handleToggleFlavor = (barId) => {
    if (filledSlots.length < selectedSize.count) {
      setFilledSlots((prev) => [...prev, barId]);
    }
  };

  const handleSlotClick = (idx) => {
    if (idx < filledSlots.length) {
      setFilledSlots((prev) => prev.filter((_, i) => i !== idx));
    }
  };

  const handleAddCompleteBox = () => {
    onAddBoxToBag({
      id: `winter-box-${selectedSize.id}-${Date.now()}`,
      name: `Winter Box · ${selectedSize.name}`,
      subtitle: `${selectedSize.count} bonbons · ${selectedWrap.name} wrap`,
      price: selectedSize.price,
      qty: 1,
      image: selectedSize.image,
      accent: selectedWrap.sleeveColor
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2200);
  };

  const nextStep = () => {
    if (step < 5) setStep(step + 1);
    else handleAddCompleteBox();
  };

  return (
    <section id="winter-box" className="winter-box-section">
      <div className="wb-inner">
        <div className="wb-left">
          <div className="wb-eyebrow">BUILD A WINTER BOX</div>
          <h2 className="wb-title">
            Fill a box for
            <br />
            someone&apos;s long night.
          </h2>
          <p className="wb-desc">
            Pick a size, fill it bonbon by bonbon, wrap it in a colour of the
            night and write the tag.
          </p>

          {/* Step Tabs */}
          <div className="wb-steps" role="tablist">
            {STEPS.map((s) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={step === s.id}
                className={`wb-step-pill ${step === s.id ? 'active' : ''}`}
                onClick={() => setStep(s.id)}
              >
                <span className="wb-step-num">{s.num}</span>
                <span>{s.label}</span>
              </button>
            ))}
          </div>

          {/* Step Body */}
          <div className="wb-panel">
            {step === 1 && (
              <div className="wb-size-list">
                {BOX_SIZES.map((sz) => {
                  const active = sz.id === selectedSizeId;
                  return (
                    <button
                      key={sz.id}
                      type="button"
                      className={`wb-size-card ${active ? 'active' : ''}`}
                      onClick={() => handleSizeChange(sz.id)}
                    >
                      <div className="wb-size-left">
                        <div
                          className="wb-dot-grid"
                          style={{
                            gridTemplateColumns: `repeat(${sz.cols}, 1fr)`
                          }}
                          aria-hidden="true"
                        >
                          {Array.from({ length: sz.count }).map((_, i) => (
                            <span key={i} className="wb-mini-dot" />
                          ))}
                        </div>
                        <span className="wb-size-name">{sz.name}</span>
                      </div>

                      <div className="wb-size-right">
                        <span className="wb-size-count">
                          {sz.count} BONBONS
                        </span>
                        <span className="wb-size-price">
                          {formatINR(sz.price)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {step === 2 && (
              <div className="wb-fill-panel">
                <div className="wb-subhead">
                  Choose bonbons ({filledSlots.length} / {selectedSize.count})
                </div>
                <div className="wb-flavor-grid">
                  {BARS.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      className="wb-flavor-btn"
                      onClick={() => handleToggleFlavor(b.id)}
                      disabled={filledSlots.length >= selectedSize.count}
                    >
                      <span
                        className="wb-flavor-swatch"
                        style={{
                          background: `radial-gradient(circle at 35% 30%, ${b.bonbonGloss}, ${b.bonbonColor})`
                        }}
                      />
                      <span>{b.name}</span>
                    </button>
                  ))}
                </div>
                <div className="wb-help-note">
                  Click a flavor to add. Click any filled cavity to remove.
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="wb-wrap-panel">
                <div className="wb-subhead">Choose a colour of the night</div>
                <div className="wb-wrap-grid">
                  {BARS.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      className={`wb-wrap-btn ${wrapId === b.id ? 'active' : ''}`}
                      onClick={() => setWrapId(b.id)}
                    >
                      <span
                        className="wb-wrap-swatch"
                        style={{ backgroundColor: b.sleeveColor }}
                      />
                      <span>{b.name.split(' ')[0]}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="wb-note-panel">
                <label className="wb-input-label">
                  To
                  <input
                    type="text"
                    placeholder="Recipient name"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    className="wb-input"
                  />
                </label>
                <label className="wb-input-label">
                  Message
                  <textarea
                    rows={3}
                    placeholder="For the longest night of the year..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="wb-input wb-textarea"
                  />
                </label>
              </div>
            )}

            {step === 5 && (
              <div className="wb-close-panel">
                <div className="wb-summary-row">
                  <span>Box Size</span>
                  <strong>
                    {selectedSize.name} ({selectedSize.count} bonbons)
                  </strong>
                </div>
                <div className="wb-summary-row">
                  <span>Filled</span>
                  <strong>
                    {filledSlots.length} of {selectedSize.count} chosen
                  </strong>
                </div>
                <div className="wb-summary-row">
                  <span>Wrap</span>
                  <strong>{selectedWrap.name}</strong>
                </div>
                {recipient && (
                  <div className="wb-summary-row">
                    <span>Gift tag</span>
                    <strong>To: {recipient}</strong>
                  </div>
                )}
                <button
                  type="button"
                  className="wb-add-btn"
                  onClick={handleAddCompleteBox}
                >
                  {addedFeedback ? (
                    <>
                      <Check size={15} /> ADDED TO BAG
                    </>
                  ) : (
                    `ADD WINTER BOX · ${formatINR(selectedSize.price)}`
                  )}
                </button>
              </div>
            )}
          </div>

          <div className="wb-footer">
            <span className="wb-step-status">
              STEP {step} OF 5 · {formatINR(selectedSize.price)}
            </span>
            <button
              type="button"
              className="wb-next-btn"
              aria-label="Next step"
              onClick={nextStep}
            >
              <ArrowRight size={15} />
            </button>
          </div>
        </div>

        {/* Right: 3D Molded Chocolate Box Preview */}
        <div className="wb-right">
          <div
            className="wb-tray-stage"
            style={{
              '--wrap-color': selectedWrap.sleeveColor
            }}
          >
            <div className={`wb-tray-box size-${selectedSize.id}`}>
              <div
                className="wb-cavity-grid"
                style={{
                  gridTemplateColumns: `repeat(${selectedSize.cols}, 1fr)`,
                  gridTemplateRows: `repeat(${selectedSize.rows}, 1fr)`
                }}
              >
                {Array.from({ length: selectedSize.count }).map((_, i) => {
                  const flavorId = filledSlots[i];
                  const flavor = BARS.find((b) => b.id === flavorId);
                  return (
                    <button
                      key={i}
                      type="button"
                      className={`wb-cavity ${flavor ? 'filled' : ''}`}
                      onClick={() => handleSlotClick(i)}
                      aria-label={
                        flavor ? `${flavor.name} bonbon (click to remove)` : 'Empty slot'
                      }
                    >
                      {flavor && (
                        <span
                          className="wb-bonbon-dome"
                          style={{
                            background: `radial-gradient(circle at 34% 28%, ${flavor.bonbonGloss}, ${flavor.bonbonColor} 65%, #16100e 100%)`
                          }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
              {step === 3 && (
                <div
                  className="wb-ribbon-preview"
                  style={{ backgroundColor: selectedWrap.sleeveColor }}
                >
                  <span>{selectedWrap.name}</span>
                </div>
              )}
              {step === 4 && (recipient || message) && (
                <div className="wb-tag-preview">
                  <div className="wb-tag-to">To {recipient || '...'}</div>
                  <div className="wb-tag-msg">{message || 'Warmest wishes'}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
