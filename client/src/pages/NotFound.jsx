import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="py-16 text-center">
      <p className="font-semibold text-primary-700">404</p>
      <h1 className="mt-2 text-3xl font-bold text-slate-900">Page not found</h1>
      <p className="mt-3 text-slate-600">This page does not exist or has been moved.</p>
      <Link to="/" className="btn-primary mt-8">
        Back to home
      </Link>
    </section>
  );
}
