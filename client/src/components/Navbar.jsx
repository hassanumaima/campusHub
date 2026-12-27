import * as m from 'motion/react-m';
import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { slide } from '../utils/motion.js';
import ThemeToggle from './ThemeToggle.jsx';

const guestLinks = [
  { to: '/login', label: 'Log in' },
  { to: '/register', label: 'Register' },
];

const linkClass = ({ isActive }) =>
  `relative block rounded-md px-3 py-2 text-sm font-semibold transition-colors ${
    isActive ? 'text-accent' : 'text-muted hover:text-heading'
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
    <header className="relative z-10 border-b border-line bg-surface shadow-sm shadow-primary-950/5 print:hidden">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center px-4 py-3 sm:px-6">
        <Link to="/" onClick={closeMenu} className="mr-auto text-xl font-extrabold tracking-tight text-accent">
          CampusHub
        </Link>

        <div className="flex gap-2 md:order-last md:ml-3">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-controls="main-menu"
            className="btn-small md:hidden"
          >
            {isOpen ? 'Close' : 'Menu'}
          </button>
        </div>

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
                        className="absolute inset-0 rounded-md bg-accent-medium"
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
              {/* On tablets there is no room for the name next to all the links. */}
              <li className="max-w-48 truncate md:hidden lg:block px-3 py-2 text-sm font-semibold text-heading">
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
