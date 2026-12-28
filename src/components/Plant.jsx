import React from 'react';

// Original cartoon SVG portraits matching the Canvas characters
export function Plant({ type, size = 48, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      className={className}
      aria-hidden="true"
    >
      {type === 'sunflower' && (
        <g transform="translate(40 42)">
          <ellipse cx="-14" cy="24" rx="14" ry="6" fill="#2d8a3e" transform="rotate(-18 -14 24)" />
          <ellipse cx="14" cy="24" rx="14" ry="6" fill="#2d8a3e" transform="rotate(18 14 24)" />
          <path d="M0 24 Q-2 10 0 -2" stroke="#1b6b28" strokeWidth="7" strokeLinecap="round" fill="none" />
          <g transform="translate(0 -6)">
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, idx) => (
              <ellipse
                key={deg}
                rx="6.2"
                ry="11"
                cy="-18"
                fill={idx % 2 === 0 ? '#ffb703' : '#ffd166'}
                stroke="#b45309"
                strokeWidth="1.2"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle r="15" fill="#7c4a24" stroke="#3d2514" strokeWidth="2" />
            <ellipse cx="-8" cy="3" rx="3.2" ry="1.8" fill="#fb7185" opacity="0.6" />
            <ellipse cx="8" cy="3" rx="3.2" ry="1.8" fill="#fb7185" opacity="0.6" />
            <circle cx="-5.5" cy="-2" r="2.9" fill="#1e293b" />
            <circle cx="5.5" cy="-2" r="2.9" fill="#1e293b" />
            <circle cx="-6.3" cy="-3.2" r="1.2" fill="#fff" />
            <circle cx="4.7" cy="-3.2" r="1.2" fill="#fff" />
            <path d="M-5.5 3.5 Q0 9 5.5 3.5" stroke="#ffe8a3" strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>
        </g>
      )}

      {type === 'peashooter' && (
        <g transform="translate(38 44)">
          <ellipse cx="-14" cy="22" rx="14" ry="6" fill="#166534" transform="rotate(-16 -14 22)" />
          <ellipse cx="14" cy="22" rx="14" ry="6" fill="#166534" transform="rotate(16 14 22)" />
          <path d="M-2 22 Q-8 8 -2 -6" stroke="#15803d" strokeWidth="7" strokeLinecap="round" fill="none" />
          <g transform="translate(0 -8)">
            <path d="M-12 -2 Q-30 -14 -24 2 Q-18 8 -8 3 Z" fill="#16a34a" stroke="#14532d" strokeWidth="1.8" />
            <rect x="8" y="-8" width="22" height="15" rx="5" fill="#4ade80" stroke="#14532d" strokeWidth="2" />
            <ellipse cx="29" cy="-0.5" rx="6" ry="10" fill="#4ade80" stroke="#14532d" strokeWidth="2" />
            <ellipse cx="30" cy="-0.5" rx="3.2" ry="6.5" fill="#052e16" />
            <circle r="17" fill="#4ade80" stroke="#14532d" strokeWidth="2" />
            <ellipse cx="-5" cy="-19" rx="9" ry="4.5" fill="#22c55e" stroke="#14532d" strokeWidth="1.6" transform="rotate(-24 -5 -19)" />
            <circle cx="4" cy="-3" r="3" fill="#1e293b" />
            <circle cx="11.5" cy="-3" r="2.8" fill="#1e293b" />
            <circle cx="4.8" cy="-4.2" r="1.2" fill="#fff" />
            <circle cx="12.2" cy="-4.2" r="1.1" fill="#fff" />
            <path d="M1 -9 L14 -7.5" stroke="#14532d" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        </g>
      )}

      {type === 'iceflower' && (
        <g transform="translate(40 42)">
          <ellipse cx="-14" cy="24" rx="14" ry="6" fill="#0369a1" transform="rotate(-18 -14 24)" />
          <ellipse cx="14" cy="24" rx="14" ry="6" fill="#0369a1" transform="rotate(18 14 24)" />
          <path d="M0 24 Q-2 10 0 -2" stroke="#0284c7" strokeWidth="7" strokeLinecap="round" fill="none" />
          <g transform="translate(0 -6)">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => (
              <path
                key={deg}
                d="M0 -8 L-7 -20 L0 -29 L7 -20 Z"
                fill={idx % 2 === 0 ? '#bae6fd' : '#7dd3fc'}
                stroke="#0369a1"
                strokeWidth="1.3"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle r="15" fill="#7dd3fc" stroke="#075985" strokeWidth="2" />
            <circle cx="-5" cy="-2" r="2.9" fill="#0f172a" />
            <circle cx="5.5" cy="-2" r="2.9" fill="#0f172a" />
            <circle cx="-4.3" cy="-3.2" r="1.2" fill="#fff" />
            <circle cx="6.2" cy="-3.2" r="1.2" fill="#fff" />
            <path d="M-4 4 Q0 8 4 4" stroke="#0c4a6e" strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>
        </g>
      )}

      {type === 'thornwall' && (
        <g transform="translate(40 42)">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <path
              key={deg}
              d="M-5 -21 L0 -32 L5 -21 Z"
              fill="#365314"
              transform={`rotate(${deg})`}
            />
          ))}
          <rect x="-22" y="-22" width="44" height="46" rx="16" fill="#785432" stroke="#2d1c0e" strokeWidth="2.5" />
          <path d="M-21 -16 Q0 -30 21 -16 Q12 -8 0 -13 Q-12 -8 -21 -16 Z" fill="#65a30d" stroke="#365314" strokeWidth="1.8" />
          <circle cx="-8" cy="-2" r="3.4" fill="#1e293b" />
          <circle cx="8" cy="-2" r="3.4" fill="#1e293b" />
          <circle cx="-9" cy="-3.4" r="1.4" fill="#fff" />
          <circle cx="7" cy="-3.4" r="1.4" fill="#fff" />
          <path d="M-7 9 Q0 14 7 9" stroke="#2d1c0e" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </g>
      )}

      {type === 'bombberry' && (
        <g transform="translate(40 45)">
          <ellipse cx="-8" cy="-19" rx="10" ry="5" fill="#15803d" transform="rotate(-26 -8 -19)" />
          <ellipse cx="8" cy="-19" rx="10" ry="5" fill="#15803d" transform="rotate(26 8 -19)" />
          <path d="M0 -19 Q5 -30 13 -31" stroke="#78350f" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <circle cx="13" cy="-31" r="6" fill="#fde047" />
          <circle cx="13" cy="-31" r="2.8" fill="#fff" />
          <circle r="21" fill="#e11d48" stroke="#4c0519" strokeWidth="2.4" />
          <ellipse cx="-8" cy="-8" rx="5" ry="3" fill="#fff" opacity="0.4" transform="rotate(-35 -8 -8)" />
          <path d="M-11 -6 L-3 -2 M11 -6 L3 -2" stroke="#2b020d" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="-6.5" cy="1.5" r="2.9" fill="#1e293b" />
          <circle cx="6.5" cy="1.5" r="2.9" fill="#1e293b" />
          <circle cx="-7.2" cy="0.4" r="1.1" fill="#fff" />
          <circle cx="5.8" cy="0.4" r="1.1" fill="#fff" />
          <path d="M-7 8 Q0 14 7 8" stroke="#ffe4e6" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </g>
      )}

      {type === 'fireflower' && (
        <g transform="translate(40 42)">
          <ellipse cx="-14" cy="24" rx="14" ry="6" fill="#7c2d12" transform="rotate(-18 -14 24)" />
          <ellipse cx="14" cy="24" rx="14" ry="6" fill="#ea580c" transform="rotate(18 14 24)" />
          <path d="M0 24 Q-2 10 0 -2" stroke="#9a3412" strokeWidth="7" strokeLinecap="round" fill="none" />
          <g transform="translate(0 -6)">
            {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg, idx) => (
              <path
                key={deg}
                d="M-6 -12 Q0 -30 6 -12 Z"
                fill={idx % 2 === 0 ? '#ea580c' : '#facc15'}
                stroke="#7c2d12"
                strokeWidth="1.2"
                transform={`rotate(${deg})`}
              />
            ))}
            <rect x="10" y="-7" width="15" height="12" rx="4" fill="#fb923c" stroke="#7c2d12" strokeWidth="1.8" />
            <circle cx="24" cy="-1" r="4" fill="#fef08a" />
            <circle r="15.5" fill="#fb923c" stroke="#7c2d12" strokeWidth="2" />
            <path d="M-9 -8 L-1 -5 M10 -8 L2 -5" stroke="#7c2d12" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="-4" cy="-1.5" r="2.9" fill="#1e293b" />
            <circle cx="6.5" cy="-1.5" r="2.9" fill="#1e293b" />
            <circle cx="-3.3" cy="-2.7" r="1.1" fill="#fff" />
            <circle cx="7.2" cy="-2.7" r="1.1" fill="#fff" />
          </g>
        </g>
      )}
    </svg>
  );
}
