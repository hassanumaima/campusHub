import { useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';

// A tick that draws itself: pathLength goes from 0 (invisible) to 1 (complete).
export default function SuccessTick({ className = 'size-6' }) {
  const prefersReducedMotion = useReducedMotion();
  const draw = (delay) => ({
    initial: prefersReducedMotion ? false : { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: 1 },
    transition: { delay, duration: 0.3, ease: 'easeOut', opacity: { delay, duration: 0.01 } },
  });

  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <m.path d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20z" {...draw(0)} />
      <m.path d="M7.5 12.5l3 3 6-6.5" {...draw(0.2)} />
    </svg>
  );
}
