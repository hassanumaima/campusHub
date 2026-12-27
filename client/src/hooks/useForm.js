import { useState } from 'react';
import getErrorMessage from '../api/getErrorMessage.js';

// Checks the rules on the inputs themselves (required, minLength, type="email"...)
// and returns the browser's message for each invalid field.
const getInputErrors = (formElement) => {
  const invalidInputs = [...formElement.elements].filter((input) => input.name && !input.validity.valid);
  return Object.fromEntries(invalidInputs.map((input) => [input.name, input.validationMessage]));
};

// Shared logic for forms: values, a message per field, and the submitting state.
// Use noValidate on the <form>, so our messages replace the browser's pop-ups.
export default function useForm(initialValues, onSubmit) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({}); // { fieldName: message }
  const [formError, setFormError] = useState(''); // for errors that belong to no field
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = ({ target }) => {
    setValues((current) => ({ ...current, [target.name]: target.value }));
    setErrors((current) => ({ ...current, [target.name]: undefined }));
  };

  const showErrors = (formElement, newErrors) => {
    setErrors(newErrors);
    const firstInvalid = [...formElement.elements].find((input) => newErrors[input.name]);
    firstInvalid?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formElement = e.currentTarget;
    setFormError('');

    const inputErrors = getInputErrors(formElement);
    showErrors(formElement, inputErrors);
    if (Object.keys(inputErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      await onSubmit(values);
    } catch (err) {
      // The server checks everything again and may find more, such as an email already in use.
      const serverErrors = err.response?.data?.errors ?? {};
      const belongsToField = Object.keys(serverErrors).some((name) => name in values);
      if (belongsToField) showErrors(formElement, serverErrors);
      else setFormError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const reset = () => setValues(initialValues);

  // Spread on a FormField: <FormField label="Email" {...field('email')} />
  const field = (name) => ({ name, value: values[name], error: errors[name], onChange: handleChange });

  return { field, formError, isSubmitting, handleSubmit, reset };
}
