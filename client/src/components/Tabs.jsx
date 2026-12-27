import { Link } from 'react-router-dom';

export default function Tabs({ tabs, active, label }) {
  return (
    <nav aria-label={label} className="mt-6 mb-8 overflow-x-auto border-b border-slate-200">
      <ul className="flex gap-4 text-sm sm:gap-6 sm:text-base">
        {tabs.map(({ id, label: tabLabel }) => (
          <li key={id} className="shrink-0">
            <Link
              to={`?tab=${id}`}
              aria-current={id === active ? 'page' : undefined}
              className={`block border-b-2 py-3 font-medium -outline-offset-2 transition-colors ${
                id === active
                  ? 'border-primary-600 text-primary-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              {tabLabel}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
