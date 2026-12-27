import { Link, useLocation } from 'react-router-dom';
import Alert from '../components/Alert.jsx';
import FormField from '../components/FormField.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import useForm from '../hooks/useForm.js';

export default function Login() {
  const { login } = useAuth(); // GuestRoute redirects once the user is logged in
  const { state } = useLocation(); // the page to return to, if any
  const { field, formError, isSubmitting, handleSubmit } = useForm({ email: '', password: '' }, login);

  return (
    <section className="mx-auto max-w-md">
      <h1 className="page-title">Log in</h1>

      <form onSubmit={handleSubmit} noValidate className="card mt-6 space-y-5 p-6">
        {formError && <Alert>{formError}</Alert>}

        <FormField label="Email" type="email" {...field('email')} autoComplete="email" />
        <FormField label="Password" type="password" {...field('password')} autoComplete="current-password" />

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
          {isSubmitting ? 'Logging in...' : 'Log in'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-600">
        New student?{' '}
        <Link to="/register" state={state} className="link">
          Create an account
        </Link>
      </p>
    </section>
  );
}
