import api from '../api/axios.js';
import { useToast } from '../context/ToastContext.jsx';
import useForm from '../hooks/useForm.js';
import Alert from './Alert.jsx';
import FormField from './FormField.jsx';

const emptyForm = { name: '', email: '', society: '', password: '' };

export default function CreateOrganizerForm() {
  const showToast = useToast();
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
      {formError && <Alert>{formError}</Alert>}

      <FormField label="Name" {...field('name')} minLength={2} maxLength={60} autoComplete="off" />
      <FormField label="Email" type="email" {...field('email')} autoComplete="off" />
      <FormField label="Society" {...field('society')} maxLength={80} />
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
