import { useState } from 'react';

// Each category has its own colors and a simple line icon (SVG path).
const FALLBACKS = {
  Technical: { colors: 'from-sky-600 to-indigo-700', icon: 'M9 8l-4 4 4 4M15 8l4 4-4 4' },
  Cultural: {
    colors: 'from-fuchsia-600 to-purple-700',
    icon: 'M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
  },
  Sports: {
    colors: 'from-emerald-600 to-teal-700',
    icon: 'M8 4h8v6a4 4 0 0 1-8 0V4zM8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 14v4M9 20h6',
  },
  Workshop: { colors: 'from-amber-600 to-orange-700', icon: 'M4 20l1-4L16 5l3 3L8 19l-4 1zM14 7l3 3' },
  Seminar: { colors: 'from-slate-600 to-slate-800', icon: 'M4 5h16M5 5v10h14V5M12 15v4M9 20l3-3 3 3' },
  Social: {
    colors: 'from-rose-600 to-pink-700',
    icon: 'M12 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM3 19a6 6 0 0 1 12 0M15 6a3 3 0 0 1 0 6M17 14a6 6 0 0 1 4 5',
  },
};

export default function EventPoster({ event, className = '' }) {
  // Remember which link failed, so a different link gets a new chance.
  const [failedUrl, setFailedUrl] = useState('');

  if (event.posterUrl && event.posterUrl !== failedUrl) {
    return (
      <img
        src={event.posterUrl}
        alt={`Poster for ${event.title}`}
        loading="lazy"
        onError={() => setFailedUrl(event.posterUrl)}
        className={`poster w-full bg-skeleton object-cover ${className}`}
      />
    );
  }

  const { colors, icon } = FALLBACKS[event.category];
  return (
    <div
      aria-hidden="true"
      className={`poster flex w-full items-center justify-center bg-linear-to-br text-white ${colors} ${className}`}
    >
      <svg viewBox="0 0 24 24" className="h-2/5 max-h-28" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d={icon} />
      </svg>
    </div>
  );
}
