import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Loading from './Loading.jsx';

// This only controls what the user sees. The real security is on the server.
export default function ProtectedRoute({ role }) {
  const { user, isLoading, hasLoggedOut } = useAuth();
  const { pathname, search } = useLocation();

  if (isLoading) return <Loading />;
  if (!user) {
    // GuestRoute returns the user to this page after login, for example when a session expired.
    const state = hasLoggedOut ? null : { from: pathname + search };
    return <Navigate to="/login" state={state} replace />;
  }
  if (user.role !== role) return <Navigate to={`/${user.role}`} replace />;

  return <Outlet />;
}
