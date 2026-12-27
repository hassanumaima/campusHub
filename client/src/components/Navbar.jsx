import * as m from 'motion/react-m';
import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { slide } from '../utils/motion.js';

const guestLinks = [
  { to: '/login', label: 'Log in' },
  { to: '/register', label: 'Register' },
];

const linkClass = ({ isActive }) =>
  `relative block rounded-md px-3 py-2 text-sm font-semibold transition-colors ${
    isActive ? 'text-primary-700' : 'text-slate-600 hover:text-slate-900'
  }`;

export default function Navbar() {
  const { user, isLoading, logout } = useAuth();
  const showToast = useToast();
  const { pathname } = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const closeMenu = () => setIsOpen(false);

  const links = [
    { to: '/', label: 'Home' },
    { to: '/events', label: 'Events' },
    { to: '/societies', label: 'Societies' },
  ];
  if (user) links.push({ to: `/${user.role}`, label: 'Dashboard' });
  // While loading we do not know yet whether to show the guest links.
  if (!user && !isLoading) links.push(...guestLinks);

  const handleLogout = async () => {
    closeMenu();
    try {
      await logout();
    } catch {
      showToast('Could not log out. Please check your connection and try again.', 'error');
    }
  };

  return (
    <header className="relative z-10 border-b border-slate-200 bg-white shadow-sm shadow-primary-950/5 print:hidden">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" onClick={closeMenu} className="text-xl font-extrabold tracking-tight text-primary-700">
          CampusHub
        </Link>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-controls="main-menu"
          className="btn-small md:hidden"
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
                {({ isActive }) => (
                  <>
                    {/* Same layoutId on every link, so the background slides to the new page. layoutDependency:
                        only a page change slides it, not the links moving when the user has loaded. */}
                    {isActive && (
                      <m.span
                        layoutId="active-page"
                        layoutDependency={pathname}
                        transition={slide}
                        className="absolute inset-0 rounded-md bg-primary-100"
                      />
                    )}
                    <span className="relative">{label}</span>
                  </>
                )}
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
                  className="btn-small"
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
