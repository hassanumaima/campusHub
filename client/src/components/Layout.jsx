import * as m from 'motion/react-m';
import { Outlet, useLocation } from 'react-router-dom';
import { pageEnter } from '../utils/motion.js';
import ErrorBoundary from './ErrorBoundary.jsx';
import Footer from './Footer.jsx';
import Navbar from './Navbar.jsx';

export default function Layout() {
  const { pathname } = useLocation();

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip print:block print:min-h-0">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10 print:max-w-none print:p-0">
        {/* If a page breaks, the navbar still works. The key clears the error and replays the page fade. */}
        <ErrorBoundary key={pathname}>
          <m.div {...pageEnter}>
            <Outlet />
          </m.div>
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}
