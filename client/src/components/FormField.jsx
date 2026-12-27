// Renders an input by default. Use as="textarea" or as="select" for the other types.
// Extra props (type, value, onChange...) are passed on to the field.
export default function FormField({ as: Field = 'input', label, name, id = name, hint, error, ...fieldProps }) {
  // Screen readers read the message below the field together with its label.
  const messageId = error || hint ? `${id}-message` : undefined;

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-body">
        {label}
      </label>
      <Field
        id={id}
        name={name}
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={messageId}
        className="field mt-1.5 w-full aria-invalid:border-danger"
        {...fieldProps}
      />
      {(error || hint) && (
        <p id={messageId} className={`mt-1.5 text-sm ${error ? 'text-danger' : 'text-muted'}`}>
          {error || hint}
        </p>
      )}
    </div>
  );
}
