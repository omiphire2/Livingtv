'use client';

import { useEffect, useRef, useState } from 'react';

const LETTERS = ['C', 'H', 'I', 'N', 'G', 'O'];
const DELAYS = ['0ms', '110ms', '220ms', '330ms', '440ms', '550ms'];
const TILTS = ['-5deg', '4deg', '-3deg', '5deg', '-4deg', '6deg'];

export function ChingoFooterMark({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [excited, setExcited] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const triggerBounce = () => {
    setExcited(true);
    window.setTimeout(() => setExcited(false), 650);
  };

  return (
    <span
      ref={ref}
      data-visible={visible ? 'true' : 'false'}
      data-excited={excited ? 'true' : 'false'}
      onMouseEnter={triggerBounce}
      onClick={triggerBounce}
      className={`chingo-stage ${className}`}
      aria-label="CHINGO"
    >
      {LETTERS.map((char, idx) => (
        <span
          key={`${char}-${idx}`}
          className="chingo-letter"
          style={{
            animationDelay: DELAYS[idx],
            ['--chingo-tilt' as string]: TILTS[idx],
          }}
        >
          {char}
        </span>
      ))}
    </span>
  );
}
