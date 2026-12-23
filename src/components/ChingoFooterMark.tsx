'use client';

import { useEffect, useRef, useState } from 'react';

type LetterSpec = {
  char: string;
  mode: 'runner' | 'chute';
  delayMs: number;
  dropX: string;
  shuffleX: string;
  shuffleDelayMs: number;
};

const LETTERS: LetterSpec[] = [
  { char: 'C', mode: 'runner', delayMs: 0, dropX: '0px', shuffleX: '12px', shuffleDelayMs: 0 },
  { char: 'H', mode: 'chute', delayMs: 140, dropX: '-18px', shuffleX: '-10px', shuffleDelayMs: 70 },
  { char: 'I', mode: 'runner', delayMs: 260, dropX: '0px', shuffleX: '14px', shuffleDelayMs: 140 },
  { char: 'N', mode: 'chute', delayMs: 380, dropX: '16px', shuffleX: '-12px', shuffleDelayMs: 210 },
  { char: 'G', mode: 'runner', delayMs: 500, dropX: '0px', shuffleX: '10px', shuffleDelayMs: 280 },
  { char: 'O', mode: 'chute', delayMs: 620, dropX: '22px', shuffleX: '-8px', shuffleDelayMs: 350 },
];

export function ChingoFooterMark({ className = '' }: { className?: string }) {
  const stageRef = useRef<HTMLSpanElement | null>(null);
  const [phase, setPhase] = useState<'idle' | 'entering' | 'shuffling' | 'settled'>('idle');

  const runSequence = () => {
    setPhase('entering');
    window.setTimeout(() => setPhase('shuffling'), 1450);
    window.setTimeout(() => setPhase('settled'), 2080);
  };

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    let triggered = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!triggered && entries.some((e) => e.isIntersecting)) {
          triggered = true;
          runSequence();
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <span
      ref={stageRef}
      data-phase={phase}
      onClick={runSequence}
      onMouseEnter={() => {
        if (phase === 'settled') runSequence();
      }}
      className={`chingo-stage ${className}`}
      aria-label="CHINGO"
      title="Tap to replay CHINGO entrance"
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
              '--shuffle-delay': `${item.shuffleDelayMs}ms`,
            } as React.CSSProperties
          }
        >
          {item.mode === 'chute' && (
            <svg
              className="chingo-chute"
              viewBox="0 0 40 28"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 16C6 4 34 4 38 16C30 13 25 13 20 16C15 13 10 13 2 16Z"
                fill="#6b8e4e"
                stroke="#2f4522"
                strokeWidth="2"
              />
              <path d="M4 16L18 27M36 16L22 27M20 16L20 27" stroke="#9ec27a" strokeWidth="1.4" />
            </svg>
          )}

          <svg
            width="30"
            height="54"
            viewBox="0 0 30 54"
            fill="none"
            className="overflow-visible"
            aria-hidden="true"
          >
            {/* Skinny military-green letter body */}
            <text
              x="15"
              y="33"
              textAnchor="middle"
              fill="#4b6b3a"
              stroke="#24361b"
              strokeWidth="1.2"
              fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
              fontWeight="900"
              fontSize="28"
              textLength="18"
              lengthAdjust="spacingAndGlyphs"
            >
              {item.char}
            </text>

            {/* Cartoon eyes */}
            <circle cx="11.5" cy="22" r="3.2" fill="#f4f7ee" stroke="#1e2d16" strokeWidth="1" />
            <circle cx="18.5" cy="22" r="3.2" fill="#f4f7ee" stroke="#1e2d16" strokeWidth="1" />
            <circle cx="12.1" cy="22.2" r="1.4" fill="#111827" />
            <circle cx="19.1" cy="22.2" r="1.4" fill="#111827" />

            {/* Arms */}
            <path
              d="M6 27L1 33M24 27L29 33"
              stroke="#4b6b3a"
              strokeWidth="2.4"
              strokeLinecap="round"
              className="chingo-limb-active"
            />

            {/* Legs */}
            <path
              d="M11 37L8 50M19 37L22 50"
              stroke="#4b6b3a"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="chingo-limb-active"
            />
          </svg>
        </span>
      ))}
    </span>
  );
}
