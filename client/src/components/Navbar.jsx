import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const guestLinks = [
  { to: '/login', label: 'Log in' },
  { to: '/register', label: 'Register' },
];

const linkClass = ({ isActive }) =>
  `block rounded-md px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-slate-100'
  }`;

export default function Navbar() {
  const { user, isLoading, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const closeMenu = () => setIsOpen(false);

  const links = [
    { to: '/', label: 'Home' },
    { to: '/events', label: 'Events' },
  ];
  if (user) links.push({ to: `/${user.role}`, label: 'Dashboard' });
  // While loading we do not know yet whether to show the guest links.
  if (!user && !isLoading) links.push(...guestLinks);

  const handleLogout = async () => {
    closeMenu();
    try {
      await logout();
    } catch {
      alert('Could not log out. Please check your connection and try again.');
    }
  };

  return (
    <header className="border-b border-slate-200 bg-white print:hidden">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" onClick={closeMenu} className="text-lg font-bold text-primary-700">
          CampusHub
        </Link>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-controls="main-menu"
          className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 md:hidden"
        >
          {isOpen ? 'Close' : 'Menu'}
        </button>

        <ul
          id="main-menu"
          className={`${isOpen ? 'block' : 'hidden'} w-full space-y-1 pt-3 md:flex md:w-auto md:items-center md:gap-1 md:space-y-0 md:pt-0`}
        >
          {links.map(({ to, label }) => (
            <li key={to}>
              <NavLink to={to} onClick={closeMenu} className={linkClass}>
                {label}
              </NavLink>
            </li>
          ))}
          {user && (
            <>
              <li className="max-w-48 truncate px-3 py-2 text-sm font-semibold text-slate-900">
                {user.name}
              </li>
              <li>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  Log out
                </button>
              </li>
            </>
          )}
        </ul>
      </nav>
    </header>
  );
}
