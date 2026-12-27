import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios.js';
import { useToast } from './ToastContext.jsx';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const showToast = useToast();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  // After a log out, the next person to log in should not land on the previous user's page.
  const [hasLoggedOut, setHasLoggedOut] = useState(false);

  // JavaScript cannot read the httpOnly cookie, so after a refresh we ask the server who is logged in.
  useEffect(() => {
    api
      .get('/auth/me')
      .then(({ data }) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setIsLoading(false));
  }, []);

  // A 401 means the session has ended, except on the login form, where it means a wrong password.
  // Clearing the user makes ProtectedRoute send them to the login page.
  useEffect(() => {
    const interceptor = api.interceptors.response.use(undefined, (error) => {
      if (error.response?.status === 401 && error.config.url !== '/auth/login') {
        setUser(null);
        showToast('Your session has expired. Please log in again.', 'error');
      }
      return Promise.reject(error);
    });
    return () => api.interceptors.response.eject(interceptor);
  }, [showToast]);

  const startSession = ({ data }) => {
    setHasLoggedOut(false);
    setUser(data.user);
  };

  const login = async (credentials) => startSession(await api.post('/auth/login', credentials));

  const register = async (details) => startSession(await api.post('/auth/register', details));

  const logout = async () => {
    await api.post('/auth/logout');
    setHasLoggedOut(true);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, hasLoggedOut, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
