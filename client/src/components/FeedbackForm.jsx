import api from '../api/axios.js';
import { useToast } from '../context/ToastContext.jsx';
import useForm from '../hooks/useForm.js';
import Alert from './Alert.jsx';
import FormField from './FormField.jsx';
import { Star } from './Stars.jsx';

// mine is the student's own feedback. Its rating is null before the first time.
export default function FeedbackForm({ eventId, mine, onSaved }) {
  const showToast = useToast();
  const initialValues = { rating: String(mine.rating ?? ''), comment: mine.comment };
  const { field, formError, isSubmitting, handleSubmit } = useForm(initialValues, async (values) => {
    const { data } = await api.put(`/events/${eventId}/feedback`, {
      rating: Number(values.rating),
      comment: values.comment,
    });
    showToast(data.message);
    await onSaved();
  });
  const rating = field('rating');

  return (
    <form onSubmit={handleSubmit} noValidate className="card space-y-5 p-6">
      <h3 className="text-lg font-bold text-slate-900">{mine.rating ? 'Edit your feedback' : 'How was it?'}</h3>
      {formError && <Alert>{formError}</Alert>}

      {/* Radio buttons drawn as stars, so the arrow keys and screen readers work. */}
      <fieldset>
        <legend className="text-sm font-medium text-slate-700">Your rating</legend>
        <div className="mt-1 -ml-1 flex">
          {[1, 2, 3, 4, 5].map((n) => (
            <label
              key={n}
              className="relative cursor-pointer rounded-md p-1 transition-transform duration-150 has-focus-visible:outline-2 has-focus-visible:outline-primary-600 motion-safe:hover:scale-110"
            >
              <input
                type="radio"
                name="rating"
                value={n}
                required
                checked={rating.value === String(n)}
                onChange={rating.onChange}
                aria-describedby={rating.error ? 'rating-message' : undefined}
                className="sr-only"
              />
              <Star isFilled={n <= Number(rating.value)} className="size-8" />
              <span className="sr-only">
                {n} {n === 1 ? 'star' : 'stars'}
              </span>
            </label>
          ))}
        </div>
        {rating.error && (
          <p id="rating-message" className="mt-1.5 text-sm text-red-700">
            Please choose a rating
          </p>
        )}
      </fieldset>

      <FormField
        as="textarea"
        rows={3}
        label="Comment (optional)"
        {...field('comment')}
        required={false}
        maxLength={500}
        hint="Everyone can read it, together with your first name."
      />

      <button type="submit" disabled={isSubmitting} className="btn-primary">
        {isSubmitting ? 'Saving...' : 'Save feedback'}
      </button>
    </form>
  );
}
