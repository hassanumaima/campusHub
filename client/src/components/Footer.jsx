import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-primary-900 bg-primary-950 text-sm text-primary-200 print:hidden">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-3 px-4 py-6 sm:px-6">
        <p>© {new Date().getFullYear()} CampusHub, University Society Event Management System</p>
        <Link to="/verify" className="font-medium text-white hover:underline">
          Verify a certificate
        </Link>
      </div>
    </footer>
  );
}
