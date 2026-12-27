// A horizontal bar that grows in (the grow-in animation is in index.css).
// The number is always written next to it, so it is hidden from screen readers.
export default function Bar({ percent, delay = 0 }) {
  return (
    <div aria-hidden="true" className="h-2.5 overflow-hidden rounded-full bg-primary-100">
      <div
        className="grow-in h-full rounded-full bg-linear-to-r from-primary-700 to-primary-500"
        style={{ width: `${percent}%`, animationDelay: `${delay}ms` }}
      />
    </div>
  );
}
