import * as m from 'motion/react-m';
import { Link } from 'react-router-dom';
import { slide } from '../utils/motion.js';

export default function Tabs({ tabs, active, label }) {
  return (
    // layoutScroll: the nav can scroll sideways on phones, and the sliding line must account for that.
    <m.nav layoutScroll aria-label={label} className="mt-6 mb-8 overflow-x-auto border-b border-slate-200">
      <ul className="flex gap-4 text-sm sm:gap-6 sm:text-base">
        {tabs.map(({ id, label: tabLabel }) => (
          <li key={id} className="shrink-0">
            <Link
              to={`?tab=${id}`}
              aria-current={id === active ? 'page' : undefined}
              className={`relative block py-3 font-semibold -outline-offset-2 transition-colors ${
                id === active ? 'text-primary-700' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tabLabel}
              {/* Same layoutId on every tab, so the line slides from the old tab to the new one. */}
              {id === active && (
                <m.span
                  layoutId="active-tab"
                  transition={slide}
                  className="absolute inset-x-0 bottom-0 h-0.75 rounded-full bg-primary-600"
                />
              )}
            </Link>
          </li>
        ))}
      </ul>
    </m.nav>
  );
}
