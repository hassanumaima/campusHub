import { Link } from 'react-router-dom';
import ApiStatus from '../components/ApiStatus.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const roles = [
  { title: 'Students', text: 'Find events, reserve a seat and get a ticket with a QR code.' },
  { title: 'Organizers', text: 'Create events for your society and mark attendance by ticket code.' },
  { title: 'Admins', text: 'Review new events and approve or reject them.' },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <>
      <section className="max-w-2xl py-6 sm:py-12">
        <h1 className="text-3xl font-bold tracking-tight text-balance text-slate-900 sm:text-5xl">
          Every society event, in one place
        </h1>
        <p className="mt-4 text-lg text-slate-600">
          Browse what is happening on campus and register for the events you like.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/events" className="btn-primary">
            Browse events
          </Link>
          <Link to={user ? `/${user.role}` : '/register'} className="btn-secondary">
            {user ? 'Go to dashboard' : 'Create an account'}
          </Link>
        </div>
        <div className="mt-8">
          <ApiStatus />
        </div>
      </section>

      <section className="grid gap-6 border-t border-slate-200 pt-10 sm:grid-cols-3">
        {roles.map(({ title, text }) => (
          <div key={title}>
            <h2 className="font-semibold text-slate-900">{title}</h2>
            <p className="mt-1 text-slate-600">{text}</p>
          </div>
        ))}
      </section>
    </>
  );
}
