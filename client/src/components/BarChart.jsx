import Bar from './Bar.jsx';

// items: [{ label, value }], largest first. The longest bar is the largest value.
export default function BarChart({ title, items, emptyText }) {
  const max = Math.max(...items.map(({ value }) => value), 0);

  return (
    <section className="card p-5">
      <h2 className="section-title">{title}</h2>
      {max === 0 ? (
        <p className="mt-4 text-slate-600">{emptyText}</p>
      ) : (
        <ul className="mt-5 space-y-4">
          {items.map(({ id, label, value }, index) => (
            <li key={id}>
              <div className="mb-1.5 flex justify-between gap-4 text-sm">
                <span className="min-w-0 break-words text-slate-700">{label}</span>
                <span className="font-semibold text-slate-900">{value}</span>
              </div>
              <Bar percent={(value / max) * 100} delay={index * 60} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
