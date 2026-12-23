'use client';

import { useState } from 'react';

type LetterSpec = {
  char: string;
  mode: 'runner' | 'chute';
  delayMs: number;
  dropX: number;
  shuffleX: number;
};

const LETTERS: LetterSpec[] = [
  { char: 'C', mode: 'runner', delayMs: 0, dropX: 0, shuffleX: 8 },
  { char: 'H', mode: 'chute', delayMs: 140, dropX: -10, shuffleX: -7 },
  { char: 'I', mode: 'runner', delayMs: 260, dropX: 0, shuffleX: 9 },
  { char: 'N', mode: 'chute', delayMs: 380, dropX: 10, shuffleX: -8 },
  { char: 'G', mode: 'runner', delayMs: 500, dropX: 0, shuffleX: 7 },
  { char: 'O', mode: 'chute', delayMs: 620, dropX: 12, shuffleX: -6 },
];

export function ChingoFooterMark({ className = '' }: { className?: string }) {
  const [paused, setPaused] = useState(false);

  return (
    <span
      onClick={() => setPaused((prev) => !prev)}
      aria-label="CHINGO"
      title={paused ? 'Tap to resume CHINGO animation' : 'Tap to pause CHINGO animation'}
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        gap: '6px',
        paddingTop: '26px',
        minHeight: '78px',
        cursor: 'pointer',
        userSelect: 'none',
        overflow: 'visible',
      }}
    >
      <style>{`
        @keyframes chingoFreshRun {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
          14% { transform: translate3d(-26px, -16px, 0) rotate(-180deg); }
          28% { transform: translate3d(8px, -6px, 0) rotate(-360deg); }
          42% { transform: translate3d(0, 0, 0) rotate(-360deg); }
          56% { transform: translate3d(var(--sx, 8px), -3px, 0) rotate(-364deg); }
          70% { transform: translate3d(calc(var(--sx, 8px) * -0.5), 0, 0) rotate(-356deg); }
          84% { transform: translate3d(0, -3px, 0) rotate(-360deg); }
        }
        @keyframes chingoFreshDrop {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
          16% { transform: translate3d(var(--dx, 0px), -22px, 0) rotate(-7deg); }
          32% { transform: translate3d(0, 2px, 0) rotate(4deg); }
          56% { transform: translate3d(var(--sx, -8px), -3px, 0) rotate(-4deg); }
          70% { transform: translate3d(calc(var(--sx, -8px) * -0.5), 0, 0) rotate(3deg); }
          84% { transform: translate3d(0, -3px, 0) rotate(0deg); }
        }
        @keyframes chingoFreshChute {
          0%, 100% { opacity: 0.35; transform: translateX(-50%) translateY(3px) scale(0.9); }
          20% { opacity: 1; transform: translateX(-50%) translateY(-2px) rotate(-6deg) scale(1); }
          34% { opacity: 0.85; transform: translateX(-50%) translateY(0) rotate(6deg) scale(0.96); }
          52%, 90% { opacity: 0.2; transform: translateX(-50%) translateY(4px) scale(0.85); }
        }
        @keyframes chingoFreshLimb {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(22deg); }
          50% { transform: rotate(-22deg); }
          75% { transform: rotate(12deg); }
        }
        .chingo-fresh-letter {
          position: relative;
          display: inline-flex;
          flex-direction: column;
          align-items: center;
          will-change: transform;
        }
        .chingo-fresh-chute {
          position: absolute;
          top: -20px;
          left: 50%;
          width: 28px;
          height: 17px;
          pointer-events: none;
          transform-origin: bottom center;
        }
        .chingo-fresh-limb {
          transform-box: fill-box;
          transform-origin: top center;
        }
      `}</style>

      {LETTERS.map((item, idx) => (
        <span
          key={`${item.char}-${idx}`}
          className="chingo-fresh-letter"
          style={
            {
              '--dx': `${item.dropX}px`,
              '--sx': `${item.shuffleX}px`,
              animation: `${
                item.mode === 'runner' ? 'chingoFreshRun' : 'chingoFreshDrop'
              } 4.4s cubic-bezier(0.22, 1, 0.36, 1) ${item.delayMs}ms infinite`,
              animationPlayState: paused ? 'paused' : 'running',
            } as React.CSSProperties
          }
        >
          {item.mode === 'chute' && (
            <svg
              viewBox="0 0 36 22"
              fill="none"
              aria-hidden="true"
              className="chingo-fresh-chute"
              style={{
                animation: `chingoFreshChute 4.4s ease-in-out ${item.delayMs}ms infinite`,
                animationPlayState: paused ? 'paused' : 'running',
              }}
            >
              <path
                d="M3 13C7 3 29 3 33 13C26 11 22 11 18 13C14 11 10 11 3 13Z"
                fill="#4d7c0f"
                stroke="#bef264"
                strokeWidth="1.5"
              />
              <path d="M5 13L16 21M31 13L20 21M18 13L18 21" stroke="#d9f99d" strokeWidth="1.2" />
            </svg>
          )}

          <svg
            width="28"
            height="54"
            viewBox="0 0 28 54"
            fill="none"
            aria-hidden="true"
            style={{ overflow: 'visible', display: 'block' }}
          >
            {/* Eyes above skeleton letter */}
            <circle cx="10.5" cy="7" r="2.3" fill="#f7fee7" stroke="#4d7c0f" strokeWidth="1.1" />
            <circle cx="17.5" cy="7" r="2.3" fill="#f7fee7" stroke="#4d7c0f" strokeWidth="1.1" />
            <circle cx="10.8" cy="7.2" r="1.05" fill="#090d07" />
            <circle cx="17.8" cy="7.2" r="1.05" fill="#090d07" />

            {/* Skeleton military-green letter */}
            <text
              x="14"
              y="38"
              textAnchor="middle"
              fill="rgba(101, 163, 13, 0.14)"
              stroke="#84cc16"
              strokeWidth="1.75"
              fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
              fontWeight="900"
              fontSize="30"
            >
              {item.char}
            </text>

            {/* Arms */}
            <path
              d="M3 25L0 31M25 25L28 31"
              stroke="#84cc16"
              strokeWidth="1.8"
              strokeLinecap="round"
              className="chingo-fresh-limb"
              style={{
                animation: 'chingoFreshLimb 1.3s ease-in-out infinite',
                animationPlayState: paused ? 'paused' : 'running',
              }}
            />

            {/* Legs */}
            <path
              d="M10.5 41L7.5 52M17.5 41L20.5 52"
              stroke="#84cc16"
              strokeWidth="1.9"
              strokeLinecap="round"
              className="chingo-fresh-limb"
              style={{
                animation: 'chingoFreshLimb 1.3s ease-in-out infinite',
                animationPlayState: paused ? 'paused' : 'running',
              }}
            />
          </svg>
        </span>
      ))}
    </span>
  );
}
