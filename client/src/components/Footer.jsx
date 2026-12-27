export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <p className="mx-auto max-w-6xl px-4 py-5 text-sm text-slate-500 sm:px-6">
        © {new Date().getFullYear()} CampusHub, University Society Event Management System
      </p>
    </footer>
  );
}
