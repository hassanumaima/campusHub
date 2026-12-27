import { useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { useState } from 'react';
import { createPortal } from 'react-dom';

const COLORS = ['bg-primary-300', 'bg-primary-500', 'bg-primary-600', 'bg-primary-800'];
const random = (min, max) => min + Math.random() * (max - min);

const createPieces = () =>
  Array.from({ length: 36 }, (_, id) => ({
    id,
    color: COLORS[id % COLORS.length],
    x: random(-220, 220),
    up: random(-240, -80), // how high it flies before it falls
    down: random(120, 320),
    rotate: random(-360, 360),
    duration: random(1, 1.6),
  }));

// One burst from the given point of the screen. It never blocks clicks (pointer-events-none).
export default function Confetti({ origin }) {
  const prefersReducedMotion = useReducedMotion();
  const [pieces] = useState(createPieces);
  if (prefersReducedMotion) return null;

  // In the body, so that no parent can cut it off.
  return createPortal(
    <div
      aria-hidden="true"
      className="pointer-events-none fixed z-50 print:hidden"
      style={{ left: origin.x, top: origin.y }}
    >
      {pieces.map(({ id, color, x, up, down, rotate, duration }) => (
        <m.span
          key={id}
          className={`absolute h-3 w-1.5 rounded-xs ${color}`}
          initial={{ opacity: 1 }}
          animate={{ x: [0, x * 0.7, x], y: [0, up, down], rotate, opacity: [1, 1, 0] }}
          transition={{ duration, ease: 'easeOut', times: [0, 0.35, 1] }}
        />
      ))}
    </div>,
    document.body
  );
}
