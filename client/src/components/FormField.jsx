// Extra props (type, value, onChange...) are passed on to the input.
export default function FormField({ label, name, hint, ...inputProps }) {
  const hintId = hint ? `${name}-hint` : undefined;

  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={name}
        name={name}
        required
        aria-describedby={hintId}
        className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2"
        {...inputProps}
      />
      {hint && (
        <p id={hintId} className="mt-1 text-sm text-slate-500">
          {hint}
        </p>
      )}
    </div>
  );
}
