// Shown instead of an empty list. children is an optional button or link for the next step.
export default function EmptyState({ title, text, children }) {
  return (
    <div className="card px-6 py-12 text-center">
      <p className="text-lg font-bold text-slate-900">{title}</p>
      {text && <p className="mx-auto mt-1 max-w-md text-slate-600">{text}</p>}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}
