import { useSearchParams } from 'react-router-dom';
import Alert from '../components/Alert.jsx';
import EventGrid from '../components/EventGrid.jsx';
import Loading from '../components/Loading.jsx';
import Pagination from '../components/Pagination.jsx';
import useEvents from '../hooks/useEvents.js';
import { EVENT_CATEGORIES } from '../utils/eventCategories.js';

const fieldClass = 'rounded-md border border-slate-300 bg-white px-3 py-2';

export default function Events() {
  // The filters live in the URL, so refresh, the back button and shared links keep them.
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'soonest';
  const showPast = searchParams.get('past') === 'true';
  const page = Math.max(Number.parseInt(searchParams.get('page'), 10) || 1, 1);

  const query = new URLSearchParams({ search, category, sort, upcoming: !showPast, page });
  const { events, total, totalPages, isLoading, error } = useEvents(query.toString());

  const setParam = (name, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(name, value);
    else next.delete(name);
    // A changed filter has different results, so start again from page 1.
    if (name !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setParam('search', new FormData(e.target).get('search').trim());
  };

  const hasFilters = search || category || showPast;

  return (
    <>
      <h1 className="text-2xl font-bold text-slate-900">Events</h1>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <form onSubmit={handleSearch} role="search" className="flex w-full gap-2 sm:w-auto sm:flex-1">
          {/* The key resets the box when the search changes from outside, for example the back button. */}
          <input
            key={search}
            type="search"
            name="search"
            defaultValue={search}
            maxLength={100}
            placeholder="Search by title, description or venue"
            aria-label="Search events"
            className={`min-w-0 flex-1 ${fieldClass}`}
          />
          <button type="submit" className="btn-primary px-4 py-2">
            Search
          </button>
        </form>

        <select
          value={category}
          onChange={(e) => setParam('category', e.target.value)}
          aria-label="Category"
          className={fieldClass}
        >
          <option value="">All categories</option>
          {EVENT_CATEGORIES.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => setParam('sort', e.target.value)}
          aria-label="Sort by"
          className={fieldClass}
        >
          <option value="soonest">Earliest date first</option>
          <option value="latest">Latest date first</option>
          <option value="newest">Recently added</option>
        </select>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={showPast}
            onChange={(e) => setParam('past', e.target.checked && 'true')}
          />
          Show past events
        </label>
      </div>

      <div className="mt-8">
        {error && <Alert>{error}</Alert>}
        {isLoading && <Loading />}

        {!isLoading && !error && events.length === 0 && (
          <div className="rounded-lg border border-slate-200 bg-white px-6 py-12 text-center">
            <p className="text-slate-600">
              {hasFilters ? 'No events match your filters.' : 'There are no upcoming events yet.'}
            </p>
            {(hasFilters || page > 1) && (
              <button type="button" onClick={() => setSearchParams({})} className="btn-small mt-4">
                Clear filters
              </button>
            )}
          </div>
        )}

        {!isLoading && !error && events.length > 0 && (
          <>
            <p className="mb-4 text-sm text-slate-600">
              {total} {total === 1 ? 'event' : 'events'}
            </p>
            <EventGrid events={events} />
            <Pagination page={page} totalPages={totalPages} onChange={(value) => setParam('page', String(value))} />
          </>
        )}
      </div>
    </>
  );
}
