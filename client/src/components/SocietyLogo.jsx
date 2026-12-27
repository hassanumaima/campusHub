import { useState } from 'react';

// "Arts and Culture Society" becomes "AC". Words such as "and" and "Society" say little, so they are skipped.
const getInitials = (name) => {
  const words = name.split(/\s+/).filter((word) => !/^(and|of|the|society|club)$/i.test(word));
  return (words.length > 0 ? words : [name]).slice(0, 2).map((word) => word[0].toUpperCase()).join('');
};

// The logo image, or the initials when there is no image or the link is broken.
export default function SocietyLogo({ society, className = 'size-14 text-lg' }) {
  const [failedUrl, setFailedUrl] = useState('');
  const shape = `shrink-0 rounded-2xl ${className}`;

  if (society.logoUrl && society.logoUrl !== failedUrl) {
    return (
      <img
        src={society.logoUrl}
        alt=""
        loading="lazy"
        onError={() => setFailedUrl(society.logoUrl)}
        className={`bg-slate-200 object-cover ${shape}`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center bg-linear-to-br from-primary-500 to-primary-800 font-extrabold text-white ${shape}`}
    >
      {getInitials(society.name)}
    </span>
  );
}
