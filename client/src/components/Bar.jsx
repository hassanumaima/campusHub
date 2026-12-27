// A horizontal bar. The number is always written next to it, so it is hidden from screen readers.
export default function Bar({ percent }) {
  return (
    <div aria-hidden="true" className="h-2.5 rounded-r bg-slate-100">
      <div className="h-full rounded-r bg-primary-600" style={{ width: `${percent}%` }} />
    </div>
  );
}
