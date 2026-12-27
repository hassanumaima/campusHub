import * as m from 'motion/react-m';
import Alert from '../components/Alert.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Skeleton from '../components/Skeleton.jsx';
import SocietyCard from '../components/SocietyCard.jsx';
import useFetch from '../hooks/useFetch.js';
import { fadeUp, staggerInView } from '../utils/motion.js';

export default function Societies() {
  const { data, error, isLoading } = useFetch('/societies');

  return (
    <>
      <h1 className="page-title">Societies</h1>
      <p className="mt-2 max-w-2xl text-slate-600">
        Follow a society to see its upcoming events on your dashboard.
      </p>

      <div className="mt-8">
        {error && <Alert>{error}</Alert>}
        {isLoading && <Skeleton layout="cards" />}
        {data?.societies.length === 0 && (
          <EmptyState title="No societies yet" text="Societies appear here once an admin has added them." />
        )}
        {data && (
          <m.ul {...staggerInView} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.societies.map((society) => (
              <m.li key={society._id} variants={fadeUp} className="min-w-0">
                <SocietyCard society={society} />
              </m.li>
            ))}
          </m.ul>
        )}
      </div>
    </>
  );
}
