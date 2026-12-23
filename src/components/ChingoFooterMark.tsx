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
  { char: 'C', mode: 'runner', delayMs: 0, dropX: '0px', shuffleX: '8px' },
  { char: 'H', mode: 'chute', delayMs: 140, dropX: '-10px', shuffleX: '-7px' },
  { char: 'I', mode: 'runner', delayMs: 260, dropX: '0px', shuffleX: '9px' },
  { char: 'N', mode: 'chute', delayMs: 380, dropX: '10px', shuffleX: '-8px' },
  { char: 'G', mode: 'runner', delayMs: 500, dropX: '0px', shuffleX: '7px' },
  { char: 'O', mode: 'chute', delayMs: 620, dropX: '12px', shuffleX: '-6px' },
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
              viewBox="0 0 36 22"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3 13C7 3 29 3 33 13C26 11 22 11 18 13C14 11 10 11 3 13Z"
                fill="#4d7c0f"
                stroke="#bef264"
                strokeWidth="1.4"
              />
              <path
                d="M5 13L16 21M31 13L20 21M18 13L18 21"
                stroke="#d9f99d"
                strokeWidth="1.1"
              />
            </svg>
          )}

          <svg
            width="30"
            height="56"
            viewBox="0 0 30 56"
            fill="none"
            className="overflow-visible"
            aria-hidden="true"
          >
            {/* Eyes perched cleanly above the skeleton letter */}
            <circle cx="11.5" cy="7" r="2.4" fill="#f7fee7" stroke="#4d7c0f" strokeWidth="1.1" />
            <circle cx="18.5" cy="7" r="2.4" fill="#f7fee7" stroke="#4d7c0f" strokeWidth="1.1" />
            <circle cx="11.8" cy="7.2" r="1.1" fill="#090d07" />
            <circle cx="18.8" cy="7.2" r="1.1" fill="#090d07" />

            {/* Skeleton military-green letter outline */}
            <text
              x="15"
              y="39"
              textAnchor="middle"
              className="chingo-skeleton-glyph"
            >
              {item.char}
            </text>

            {/* Side arms */}
            <path
              d="M4 26L0 32M26 26L30 32"
              stroke="#84cc16"
              strokeWidth="1.8"
              strokeLinecap="round"
              className="chingo-limb-active"
            />

            {/* Legs below the letter */}
            <path
              d="M11 42L8 54M19 42L22 54"
              stroke="#84cc16"
              strokeWidth="1.9"
              strokeLinecap="round"
              className="chingo-limb-active"
            />
          </svg>
        </span>
      ))}
    </span>
  );
}
