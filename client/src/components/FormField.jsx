// Renders an input by default. Use as="textarea" or as="select" for the other types.
// Extra props (type, value, onChange...) are passed on to the field.
export default function FormField({ as: Field = 'input', label, name, id = name, hint, ...fieldProps }) {
  const hintId = hint ? `${id}-hint` : undefined;

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <Field
        id={id}
        name={name}
        required
        aria-describedby={hintId}
        className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2"
        {...fieldProps}
      />
      {hint && (
        <p id={hintId} className="mt-1 text-sm text-slate-500">
          {hint}
        </p>
      )}
    </div>
  );
}
