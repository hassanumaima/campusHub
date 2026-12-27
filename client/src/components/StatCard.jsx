import * as m from 'motion/react-m';
import { fadeUp } from '../utils/motion.js';
import CountUp from './CountUp.jsx';
import Icon from './Icon.jsx';

// value is null when there is nothing to measure yet. Place it in a parent with staggerOnLoad.
export default function StatCard({ icon, label, value, suffix, detail }) {
  return (
    <m.div variants={fadeUp} className="card p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-600">{label}</p>
        <span className="icon-chip">
          <Icon name={icon} />
        </span>
      </div>
      <p className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900">
        {value === null ? '-' : <CountUp value={value} suffix={suffix} />}
      </p>
      {detail && <p className="mt-2 text-sm text-slate-600">{detail}</p>}
    </m.div>
  );
}
