import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import getErrorMessage from '../api/getErrorMessage.js';
import Alert from '../components/Alert.jsx';
import FormField from '../components/FormField.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { register } = useAuth();
  const { state } = useLocation(); // the event to return to, if any
  const [form, setForm] = useState({ name: '', email: '', rollNumber: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await register(form); // GuestRoute then redirects to the dashboard
    } catch (err) {
      setError(getErrorMessage(err));
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-md">
      <h1 className="text-2xl font-bold text-slate-900">Create a student account</h1>
      <p className="mt-1 text-slate-600">Organizer accounts are created by an admin.</p>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-4 rounded-lg border border-slate-200 bg-white p-6"
      >
        {error && <Alert>{error}</Alert>}

        <FormField
          label="Full name"
          name="name"
          value={form.name}
          onChange={handleChange}
          minLength={2}
          maxLength={60}
          autoComplete="name"
        />
        <FormField
          label="Email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          autoComplete="email"
        />
        <FormField
          label="Roll number"
          name="rollNumber"
          value={form.rollNumber}
          onChange={handleChange}
          maxLength={30}
          hint="For example, CS-2023-001"
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          minLength={8}
          autoComplete="new-password"
          hint="At least 8 characters"
        />

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link to="/login" state={state} className="font-medium text-primary-700 hover:underline">
          Log in
        </Link>
      </p>
    </section>
  );
}
