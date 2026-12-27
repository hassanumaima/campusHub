const STAR = 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 16.9l-5.3 2.8 1.1-5.9-4.3-4.1 5.9-.8z';

export function Star({ isFilled, className = 'size-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`shrink-0 ${isFilled ? 'fill-primary-600 stroke-primary-600' : 'fill-none stroke-slate-400'} ${className}`}
      strokeWidth="1.5"
      strokeLinejoin="round"
    >
      <path d={STAR} />
    </svg>
  );
}

// Shows a rating, rounded to whole stars. Write the exact number next to it.
export default function Stars({ rating, className }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} isFilled={n <= Math.round(rating)} className={className} />
      ))}
    </span>
  );
}
