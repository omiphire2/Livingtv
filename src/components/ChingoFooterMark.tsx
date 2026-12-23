'use client';

import { useState } from 'react';

type LetterSpec = {
  char: string;
  mode: 'runner' | 'chute';
  delayMs: number;
  dropX: string;
  shuffleX: string;
};

const LETTERS: LetterSpec[] = [
  { char: 'C', mode: 'runner', delayMs: 0, dropX: '0px', shuffleX: '10px' },
  { char: 'H', mode: 'chute', delayMs: 140, dropX: '-14px', shuffleX: '-9px' },
  { char: 'I', mode: 'runner', delayMs: 260, dropX: '0px', shuffleX: '11px' },
  { char: 'N', mode: 'chute', delayMs: 380, dropX: '14px', shuffleX: '-10px' },
  { char: 'G', mode: 'runner', delayMs: 500, dropX: '0px', shuffleX: '9px' },
  { char: 'O', mode: 'chute', delayMs: 620, dropX: '18px', shuffleX: '-8px' },
];

export function ChingoFooterMark({ className = '' }: { className?: string }) {
  const [paused, setPaused] = useState(false);

  return (
    <span
      data-paused={paused ? 'true' : 'false'}
      onClick={() => setPaused((p) => !p)}
      className={`chingo-stage ${className}`}
      aria-label="CHINGO"
      title={paused ? 'Tap to resume CHINGO loop' : 'Tap to pause CHINGO loop'}
    >
      {LETTERS.map((item, idx) => (
        <span
          key={`${item.char}-${idx}`}
          data-mode={item.mode}
          className="chingo-char-wrap"
          style={
            {
              '--delay': `${item.delayMs}ms`,
              '--drop-x': item.dropX,
              '--shuffle-x': item.shuffleX,
            } as React.CSSProperties
          }
        >
          {item.mode === 'chute' && (
            <svg
              className="chingo-chute"
              viewBox="0 0 40 26"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3 16C7 4 33 4 37 16C29 13 25 13 20 16C15 13 11 13 3 16Z"
                fill="#4b6b3a"
                stroke="#9fd175"
                strokeWidth="1.6"
              />
              <path
                d="M5 16L18 25M35 16L22 25M20 16L20 25"
                stroke="#b7e093"
                strokeWidth="1.2"
              />
            </svg>
          )}

          <svg
            width="34"
            height="60"
            viewBox="0 0 34 60"
            fill="none"
            className="overflow-visible"
            aria-hidden="true"
          >
            {/* Eyes perched cleanly above the skeleton letter */}
            <circle cx="13" cy="8" r="2.8" fill="#eef5e8" stroke="#4b6b3a" strokeWidth="1.2" />
            <circle cx="21" cy="8" r="2.8" fill="#eef5e8" stroke="#4b6b3a" strokeWidth="1.2" />
            <circle cx="13.4" cy="8.2" r="1.2" fill="#0f172a" />
            <circle cx="21.4" cy="8.2" r="1.2" fill="#0f172a" />

            {/* Skeleton military-green letter outline */}
            <text
              x="17"
              y="42"
              textAnchor="middle"
              className="chingo-skeleton-glyph"
              textLength="22"
              lengthAdjust="spacingAndGlyphs"
            >
              {item.char}
            </text>

            {/* Side arms */}
            <path
              d="M4 27L0 33M30 27L34 33"
              stroke="#7cb356"
              strokeWidth="2"
              strokeLinecap="round"
              className="chingo-limb-active"
            />

            {/* Bottom legs below the baseline */}
            <path
              d="M12 45L9 57M22 45L25 57"
              stroke="#7cb356"
              strokeWidth="2.1"
              strokeLinecap="round"
              className="chingo-limb-active"
            />
          </svg>
        </span>
      ))}
    </span>
  );
}
