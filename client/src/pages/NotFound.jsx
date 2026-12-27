import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="py-16 text-center">
      <p className="font-semibold text-accent">404</p>
      <h1 className="mt-2 text-3xl font-bold text-heading">Page not found</h1>
      <p className="mt-3 text-muted">This page does not exist or has been moved.</p>
      <Link to="/" className="btn-primary mt-8">
        Back to home
      </Link>
    </section>
  );
}
