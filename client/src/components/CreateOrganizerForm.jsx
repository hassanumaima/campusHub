import api from '../api/axios.js';
import { useToast } from '../context/ToastContext.jsx';
import useFetch from '../hooks/useFetch.js';
import useForm from '../hooks/useForm.js';
import Alert from './Alert.jsx';
import FormField from './FormField.jsx';

const emptyForm = { name: '', email: '', society: '', password: '' };

export default function CreateOrganizerForm() {
  const showToast = useToast();
  const { data, error } = useFetch('/societies');
  const { field, formError, isSubmitting, handleSubmit, reset } = useForm(emptyForm, async (values) => {
    const { data } = await api.post('/admin/organizers', values);
    showToast(`Organizer account created for ${data.user.name}.`);
    reset();
  });

  return (
    <form onSubmit={handleSubmit} noValidate className="card max-w-lg space-y-5 p-6">
      <div>
        <h2 className="section-title">Create organizer</h2>
        <p className="mt-1 text-slate-600">Organizers can create events for their society.</p>
      </div>
      {(formError || error) && <Alert>{formError || error}</Alert>}

      <FormField label="Name" {...field('name')} minLength={2} maxLength={60} autoComplete="off" />
      <FormField label="Email" type="email" {...field('email')} autoComplete="off" />
      <FormField as="select" label="Society" {...field('society')}>
        <option value="">Choose a society</option>
        {data?.societies.map(({ _id, name }) => (
          <option key={_id} value={_id}>
            {name}
          </option>
        ))}
      </FormField>
      <FormField
        label="Password"
        {...field('password')}
        minLength={8}
        autoComplete="off"
        hint="At least 8 characters. Share it with the organizer."
      />

      <button type="submit" disabled={isSubmitting} className="btn-primary">
        {isSubmitting ? 'Creating...' : 'Create organizer'}
      </button>
    </form>
  );
}
