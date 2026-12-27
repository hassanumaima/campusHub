const Block = ({ className }) => <div className={`rounded-md bg-slate-200 ${className}`} />;

const layouts = {
  cards: (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((n) => (
        <div key={n} className="card overflow-hidden">
          <Block className="h-40 rounded-none" />
          <div className="space-y-3 p-4">
            <Block className="h-4 w-1/4" />
            <Block className="h-5 w-3/4" />
            <Block className="h-4 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  ),
  list: (
    <div className="space-y-4">
      {[1, 2, 3].map((n) => (
        <div key={n} className="card space-y-3 p-5">
          <Block className="h-5 w-1/3" />
          <Block className="h-4 w-1/2" />
          <Block className="h-4 w-1/4" />
        </div>
      ))}
    </div>
  ),
  stats: (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="card space-y-3 p-5">
            <Block className="h-4 w-1/2" />
            <Block className="h-8 w-1/3" />
          </div>
        ))}
      </div>
      <Block className="h-64" />
    </div>
  ),
  details: (
    <div className="grid items-start gap-8 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        <Block className="h-56 sm:h-80" />
        <Block className="h-8 w-2/3" />
        <Block className="h-4" />
      </div>
      <Block className="h-72" />
    </div>
  ),
};

// Gray shapes in place of the content while it loads, so the page does not jump.
export default function Skeleton({ layout }) {
  return (
    <div role="status" className="motion-safe:animate-pulse">
      <span className="sr-only">Loading...</span>
      {layouts[layout]}
    </div>
  );
}
