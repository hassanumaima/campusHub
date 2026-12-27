import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Loading from './Loading.jsx';

// For Login and Register. It also handles the redirect after login:
// once the user is set, it sends them to their own dashboard.
export default function GuestRoute() {
  const { user, isLoading } = useAuth();

  if (isLoading) return <Loading />;
  if (user) return <Navigate to={`/${user.role}`} replace />;

  return <Outlet />;
}
