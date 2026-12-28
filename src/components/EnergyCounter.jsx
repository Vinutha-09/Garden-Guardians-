import React from 'react';

export function EnergyCounter({ energy, pulseKey }) {
  return (
    <div className="energy-counter" key={pulseKey} title="Garden Energy (Collect glowing Sun Orbs!)">
      <div className="energy-sun-icon" aria-hidden="true">
        <svg viewBox="0 0 36 36" width="28" height="28">
          <g fill="#f59e0b">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => (
              <polygon key={d} points="18,1 14,9 22,9" transform={`rotate(${d} 18 18)`} />
            ))}
          </g>
          <circle cx="18" cy="18" r="9.5" fill="#fef08a" stroke="#d97706" strokeWidth="2" />
        </svg>
      </div>
      <div className="energy-values">
        <span className="energy-label">ENERGY</span>
        <span className="energy-num">{energy}</span>
      </div>
    </div>
  );
}
