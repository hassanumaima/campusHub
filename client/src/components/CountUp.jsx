import { animate, useInView, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';

// Counts from 0 to value the first time it is on screen.
export default function CountUp({ value, suffix = '' }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const prefersReducedMotion = useReducedMotion();
  const finalText = `${value}${suffix}`;

  useEffect(() => {
    if (!isInView || prefersReducedMotion) return undefined;

    // Write to the element directly, because a React render for every frame would be wasteful.
    const element = ref.current;
    const controls = animate(0, value, {
      duration: 0.8,
      ease: 'easeOut',
      onUpdate: (latest) => {
        // One decimal for numbers such as an average rating of 4.3.
        const number = Number.isInteger(value) ? Math.round(latest) : latest.toFixed(1);
        element.textContent = `${number}${suffix}`;
      },
    });
    return () => {
      controls.stop();
      element.textContent = finalText;
    };
  }, [isInView, prefersReducedMotion, value, suffix, finalText]);

  // Screen readers get the final number, not every step.
  return (
    <>
      <span className="sr-only">{finalText}</span>
      <span ref={ref} aria-hidden="true" className="tabular-nums">
        {finalText}
      </span>
    </>
  );
}
