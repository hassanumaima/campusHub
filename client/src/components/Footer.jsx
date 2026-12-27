import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white print:hidden">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-3 px-4 py-5 text-sm text-slate-500 sm:px-6">
        <p>© {new Date().getFullYear()} CampusHub, University Society Event Management System</p>
        <Link to="/verify" className="font-medium text-primary-700 hover:underline">
          Verify a certificate
        </Link>
      </div>
    </footer>
  );
}
