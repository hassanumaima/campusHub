import * as m from 'motion/react-m';
import { fadeUp, staggerInView } from '../utils/motion.js';
import Icon from './Icon.jsx';

const steps = [
  { icon: 'search', title: 'Find an event', text: 'Search by name or venue, or pick a category you like.' },
  { icon: 'seat', title: 'Reserve your seat', text: 'Register with one click while seats are left.' },
  { icon: 'ticket', title: 'Show your ticket', text: 'Give the organizer the code from your ticket at the door.' },
  { icon: 'award', title: 'Keep the certificate', text: 'Download it after the event. Anyone can check that it is genuine.' },
];

export default function HowItWorks() {
  return (
    <section className="full-bleed bg-primary-950 py-16 text-primary-100 sm:py-20">
      <h2 className="text-3xl font-extrabold tracking-tight text-white">How it works</h2>
      <m.ol {...staggerInView} className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(({ icon, title, text }) => (
          <m.li key={title} variants={fadeUp}>
            <span className="inline-flex size-12 items-center justify-center rounded-xl bg-primary-600 text-white">
              <Icon name={icon} className="size-6" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-white">{title}</h3>
            <p className="mt-1.5 text-primary-200">{text}</p>
          </m.li>
        ))}
      </m.ol>
    </section>
  );
}
