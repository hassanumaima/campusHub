import { Link, useLocation } from 'react-router-dom';
import Alert from '../components/Alert.jsx';
import FormField from '../components/FormField.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import useForm from '../hooks/useForm.js';

const emptyForm = { name: '', email: '', rollNumber: '', password: '' };

export default function Register() {
  const { register } = useAuth(); // GuestRoute redirects once the user is logged in
  const { state } = useLocation(); // the page to return to, if any
  const { field, formError, isSubmitting, handleSubmit } = useForm(emptyForm, register);

  return (
    <section className="mx-auto max-w-md">
      <h1 className="page-title">Create a student account</h1>
      <p className="mt-1 text-slate-600">Organizer accounts are created by an admin.</p>

      <form onSubmit={handleSubmit} noValidate className="card mt-6 space-y-5 p-6">
        {formError && <Alert>{formError}</Alert>}

        <FormField label="Full name" {...field('name')} minLength={2} maxLength={60} autoComplete="name" />
        <FormField label="Email" type="email" {...field('email')} autoComplete="email" />
        <FormField label="Roll number" {...field('rollNumber')} maxLength={30} hint="For example, CS-2023-001" />
        <FormField
          label="Password"
          type="password"
          {...field('password')}
          minLength={8}
          autoComplete="new-password"
          hint="At least 8 characters"
        />

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link to="/login" state={state} className="link">
          Log in
        </Link>
      </p>
    </section>
  );
}
