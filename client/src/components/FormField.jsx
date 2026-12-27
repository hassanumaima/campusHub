// Renders an input by default. Use as="textarea" or as="select" for the other types.
// Extra props (type, value, onChange...) are passed on to the field.
export default function FormField({ as: Field = 'input', label, name, id = name, hint, error, ...fieldProps }) {
  // Screen readers read the message below the field together with its label.
  const messageId = error || hint ? `${id}-message` : undefined;

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <Field
        id={id}
        name={name}
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={messageId}
        className="field mt-1.5 w-full aria-invalid:border-red-600"
        {...fieldProps}
      />
      {(error || hint) && (
        <p id={messageId} className={`mt-1.5 text-sm ${error ? 'text-red-700' : 'text-slate-500'}`}>
          {error || hint}
        </p>
      )}
    </div>
  );
}
