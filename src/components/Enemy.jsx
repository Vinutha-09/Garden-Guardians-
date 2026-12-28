import React from 'react';

// Original cartoon SVG enemy portraits for the Encyclopedia, Level Selector, and UI
export function Enemy({ type, size = 48, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      className={className}
      aria-hidden="true"
    >
      {type === 'goblin' && (
        <g transform="translate(40 44)">
          <rect x="-14" y="0" width="28" height="22" rx="8" fill="#a16207" stroke="#422006" strokeWidth="2" />
          <rect x="-14" y="12" width="28" height="4" fill="#fde68a" />
          <path d="M-12 -12 L-25 -18 L-12 -4 Z" fill="#65a30d" stroke="#365314" strokeWidth="1.8" />
          <path d="M12 -12 L25 -18 L12 -4 Z" fill="#65a30d" stroke="#365314" strokeWidth="1.8" />
          <ellipse cx="0" cy="-10" rx="15" ry="13.5" fill="#84cc16" stroke="#365314" strokeWidth="2" />
          <circle cx="-6" cy="-12" r="3.6" fill="#fef08a" />
          <circle cx="4" cy="-12" r="3.6" fill="#fef08a" />
          <circle cx="-7" cy="-12" r="1.8" fill="#0f172a" />
          <circle cx="3" cy="-12" r="1.8" fill="#0f172a" />
          <path d="M-5 -4 A5 4.5 0 0 0 4 -4 Z" fill="#1f2937" />
          <rect x="-3" y="-4" width="2.5" height="2.5" fill="#fff" />
          <rect x="1" y="-4" width="2.5" height="2.5" fill="#fff" />
        </g>
      )}

      {type === 'runner' && (
        <g transform="translate(38 44) rotate(-8)">
          <path d="M6 -6 Q24 -12 34 -4 Q24 4 6 2 Z" fill="#ef4444" />
          <ellipse cx="0" cy="6" rx="12" ry="14" fill="#dc2626" stroke="#450a0a" strokeWidth="2" />
          <circle cx="-2" cy="-11" r="12" fill="#f87171" stroke="#450a0a" strokeWidth="2" />
          <path d="M-13 -14 Q0 -32 22 -24 Q10 -12 9 -10 Z" fill="#b91c1c" stroke="#450a0a" strokeWidth="1.8" />
          <ellipse cx="-7" cy="-11" rx="3.8" ry="2.8" fill="#fef08a" />
          <ellipse cx="1.5" cy="-11" rx="3.5" ry="2.6" fill="#fef08a" />
          <circle cx="-8" cy="-11" r="1.6" fill="#0f172a" />
          <circle cx="0.5" cy="-11" r="1.6" fill="#0f172a" />
        </g>
      )}

      {type === 'troll' && (
        <g transform="translate(40 46)">
          <rect x="-22" y="-12" width="44" height="32" rx="12" fill="#64748b" stroke="#1e293b" strokeWidth="2.4" />
          <ellipse cx="-21" cy="-5" rx="8" ry="10" fill="#78350f" stroke="#1e293b" strokeWidth="2" />
          <ellipse cx="21" cy="-5" rx="8" ry="10" fill="#78350f" stroke="#1e293b" strokeWidth="2" />
          <circle cx="0" cy="-19" r="15" fill="#94a3b8" stroke="#1e293b" strokeWidth="2.2" />
          <path d="M-17 -22 A17 17 0 0 1 17 -22 Z" fill="#334155" stroke="#0f172a" strokeWidth="2" />
          <circle cx="-6" cy="-16" r="3" fill="#fbbf24" />
          <circle cx="5" cy="-16" r="3" fill="#fbbf24" />
          <path d="M-8 -8 L-5 -13 L-2 -8 M2 -8 L5 -13 L8 -8" fill="#fff" />
        </g>
      )}

      {type === 'shield' && (
        <g transform="translate(43 44)">
          <rect x="-12" y="0" width="25" height="22" rx="8" fill="#a16207" stroke="#422006" strokeWidth="2" />
          <ellipse cx="0" cy="-10" rx="14" ry="12.5" fill="#84cc16" stroke="#365314" strokeWidth="2" />
          <circle cx="-5" cy="-12" r="3" fill="#fef08a" />
          <circle cx="4" cy="-12" r="3" fill="#fef08a" />
          <circle cx="-6" cy="-12" r="1.5" fill="#0f172a" />
          <circle cx="3" cy="-12" r="1.5" fill="#0f172a" />
          <path d="M-24 -18 L-6 -18 L-6 8 Q-15 24 -24 8 Z" fill="#2563eb" stroke="#92400e" strokeWidth="3.5" />
          <circle cx="-15" cy="-4" r="4.8" fill="#fbbf24" />
        </g>
      )}

      {type === 'bat' && (
        <g transform="translate(40 42)">
          <path d="M-6 -2 Q-22 -22 -34 -6 Q-24 6 -20 12 Q-14 4 -8 10 Z" fill="#6b21a8" stroke="#3b0764" strokeWidth="2" />
          <path d="M6 -2 Q22 -22 34 -6 Q24 6 20 12 Q14 4 8 10 Z" fill="#6b21a8" stroke="#3b0764" strokeWidth="2" />
          <path d="M-9 -10 L-13 -24 L-2 -14 Z" fill="#7e22ce" stroke="#3b0764" strokeWidth="1.8" />
          <path d="M9 -10 L13 -24 L2 -14 Z" fill="#7e22ce" stroke="#3b0764" strokeWidth="1.8" />
          <ellipse cx="0" cy="0" rx="13" ry="15" fill="#a855f7" stroke="#3b0764" strokeWidth="2" />
          <circle cx="-5" cy="-3" r="3.4" fill="#fde047" />
          <circle cx="4" cy="-3" r="3.4" fill="#fde047" />
          <circle cx="-5.5" cy="-3" r="1.4" fill="#0f172a" />
          <circle cx="3.5" cy="-3" r="1.4" fill="#0f172a" />
          <path d="M-4 5 L-2 9 L0 5 M1 5 L3 9 L5 5" fill="#fff" />
        </g>
      )}

      {type === 'boss' && (
        <g transform="translate(40 49)">
          <rect x="-24" y="-20" width="48" height="36" rx="12" fill="#5c2b0e" stroke="#1c0a00" strokeWidth="2.4" />
          <path d="M0 -12 L8 -2 L0 8 L-8 -2 Z" fill="#e879f9" stroke="#fff" strokeWidth="1.5" />
          <circle cx="0" cy="-26" r="16" fill="#5c2b0e" stroke="#1c0a00" strokeWidth="2.4" />
          <path d="M-12 -38 L-24 -52 M12 -38 L24 -52" stroke="#92400e" strokeWidth="5" strokeLinecap="round" />
          <path d="M-12 -37 L-9 -46 L-4 -40 L0 -49 L4 -40 L9 -46 L12 -37 Z" fill="#fbbf24" stroke="#92400e" strokeWidth="1.4" />
          <ellipse cx="-6" cy="-28" rx="4.2" ry="2.8" fill="#ff4d6d" />
          <ellipse cx="6" cy="-28" rx="4.2" ry="2.8" fill="#ff4d6d" />
          <rect x="-8" y="-20" width="16" height="5" rx="2.5" fill="#1c0a00" />
        </g>
      )}
    </svg>
  );
}
