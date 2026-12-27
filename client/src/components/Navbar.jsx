import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: 'Home' },
  { to: '/events', label: 'Events' },
  { to: '/login', label: 'Log in' },
  { to: '/register', label: 'Register' },
];

const linkClass = ({ isActive }) =>
  `block rounded-md px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-slate-100'
  }`;

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const closeMenu = () => setIsOpen(false);

  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" onClick={closeMenu} className="text-lg font-bold text-primary-700">
          CampusHub
        </Link>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-controls="main-menu"
          className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 sm:hidden"
        >
          {isOpen ? 'Close' : 'Menu'}
        </button>

        <ul
          id="main-menu"
          className={`${isOpen ? 'block' : 'hidden'} w-full space-y-1 pt-3 sm:flex sm:w-auto sm:gap-1 sm:space-y-0 sm:pt-0`}
        >
          {links.map(({ to, label }) => (
            <li key={to}>
              <NavLink to={to} onClick={closeMenu} className={linkClass}>
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
