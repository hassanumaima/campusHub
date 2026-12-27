import { useState } from 'react';
import api from '../api/axios.js';
import getErrorMessage from '../api/getErrorMessage.js';
import Alert from './Alert.jsx';
import FormField from './FormField.jsx';

const emptyForm = { name: '', email: '', society: '', password: '' };

export default function CreateOrganizerForm({ onCreated }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsSubmitting(true);

    try {
      const { data } = await api.post('/admin/organizers', form);
      setSuccess(`Organizer account created for ${data.user.name}.`);
      setForm(emptyForm);
      onCreated();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <Alert>{error}</Alert>}
      {success && <Alert type="success">{success}</Alert>}

      <FormField label="Name" name="name" value={form.name} onChange={handleChange} minLength={2} maxLength={60} />
      <FormField label="Email" name="email" type="email" value={form.email} onChange={handleChange} />
      <FormField label="Society" name="society" value={form.society} onChange={handleChange} maxLength={80} />
      <FormField
        label="Password"
        name="password"
        value={form.password}
        onChange={handleChange}
        minLength={8}
        autoComplete="off"
        hint="At least 8 characters. Share it with the organizer."
      />

      <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
        {isSubmitting ? 'Creating...' : 'Create organizer'}
      </button>
    </form>
  );
}
