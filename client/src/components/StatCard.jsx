export default function StatCard({ label, value, detail }) {
  return (
    <div className="card p-5">
      <p className="text-sm font-medium text-slate-600">{label}</p>
      <p className="mt-1 text-3xl font-bold text-slate-900">{value}</p>
      {detail && <p className="mt-2 text-sm text-slate-600">{detail}</p>}
    </div>
  );
}
