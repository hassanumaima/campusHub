import api from '../api/axios.js';
import { useToast } from '../context/ToastContext.jsx';
import useForm from '../hooks/useForm.js';
import { SOCIETY_CATEGORIES } from '../utils/societyCategories.js';
import Alert from './Alert.jsx';
import FormField from './FormField.jsx';

// Creates a society, or edits the one it is given.
export default function SocietyForm({ society, onSaved, onClose }) {
  const showToast = useToast();
  const initialValues = {
    name: society?.name ?? '',
    category: society?.category ?? '',
    description: society?.description ?? '',
    logoUrl: society?.logoUrl ?? '',
  };
  const { field, formError, isSubmitting, handleSubmit } = useForm(initialValues, async (values) => {
    if (society) await api.put(`/admin/societies/${society._id}`, values);
    else await api.post('/admin/societies', values);
    showToast(`${values.name} was ${society ? 'updated' : 'created'}.`);
    onSaved();
  });

  return (
    <form onSubmit={handleSubmit} noValidate className="card space-y-5 p-6">
      <h3 className="text-lg font-bold text-slate-900">{society ? `Edit ${society.name}` : 'Create society'}</h3>
      {formError && <Alert>{formError}</Alert>}

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Name" {...field('name')} minLength={3} maxLength={80} />
        <FormField as="select" label="Category" {...field('category')}>
          <option value="">Choose a category</option>
          {SOCIETY_CATEGORIES.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </FormField>
      </div>
      <FormField as="textarea" rows={4} label="Description" {...field('description')} maxLength={1000} />
      <FormField
        label="Logo image link (optional)"
        type="url"
        {...field('logoUrl')}
        required={false}
        maxLength={500}
        placeholder="https://"
        hint="Without an image, the initials are shown."
      />

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={isSubmitting} className="btn-primary">
          {isSubmitting ? 'Saving...' : 'Save society'}
        </button>
        <button type="button" onClick={onClose} className="btn-secondary">
          Cancel
        </button>
      </div>
    </form>
  );
}
