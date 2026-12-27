import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Loading from './Loading.jsx';

// For Login and Register. It also handles the redirect after login:
// once the user is set, it sends them back to the event they came from, or to their dashboard.
export default function GuestRoute() {
  const { user, isLoading } = useAuth();
  const { state } = useLocation();

  if (isLoading) return <Loading />;
  if (user) return <Navigate to={state?.from || `/${user.role}`} replace />;

  return <Outlet />;
}
