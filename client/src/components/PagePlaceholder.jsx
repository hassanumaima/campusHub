export default function PagePlaceholder({ title, message }) {
  return (
    <section>
      <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
      <p className="mt-6 rounded-lg border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-slate-600">
        {message}
      </p>
    </section>
  );
}
