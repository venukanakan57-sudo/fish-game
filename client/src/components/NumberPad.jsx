import React, { useEffect } from 'react';
import { Lightbulb } from 'lucide-react';
import { sfx } from '../utils/audio';

export const NumberPad = ({
  onSelectDigit,
  disabled,
  eliminatedDigits = [],
  onUseHint,
  score,
  hintDisabled
}) => {
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];

  const handleSelect = (digit) => {
    sfx.playClick();
    onSelectDigit(digit);
  };

  // Listen to keyboard digits (Theme 2: Event-Driven UI inputs)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (disabled) return;
      if (e.key >= '0' && e.key <= '9') {
        const digit = parseInt(e.key, 10);
        if (!eliminatedDigits.includes(digit)) {
          handleSelect(digit);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, eliminatedDigits, onSelectDigit]);

  return (
    <div className="numpad-container">
      <div className="numpad-actions-top">
        <span className="numpad-hint-label">Select your answer:</span>
        <button
          className="hint-powerup-btn"
          onClick={onUseHint}
          disabled={disabled || hintDisabled || score < 50}
          title={score < 50 ? 'Requires 50 points to activate hint' : 'Eliminate 3 wrong digits for 50 pts'}
        >
          <Lightbulb size={16} />
          <span>Hint (-50 pts)</span>
        </button>
      </div>

      <div className="numpad-grid">
        {digits.map((digit) => {
          const isEliminated = eliminatedDigits.includes(digit);
          return (
            <button
              key={digit}
              onClick={() => handleSelect(digit)}
              disabled={disabled || isEliminated}
              className={`numpad-btn ${isEliminated ? 'eliminated' : ''}`}
              aria-label={`Select digit ${digit}`}
            >
              {digit}
            </button>
          );
        })}
      </div>
      <p className="numpad-subtext">Tip: You can also press numbers 0-9 on your keyboard!</p>
    </div>
  );
};
