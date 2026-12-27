import * as m from 'motion/react-m';
import SuccessTick from './SuccessTick.jsx';
import TicketQr from './TicketQr.jsx';

// Shown right after registering. The ticket unfolds first, then its QR code appears.
export default function NewTicket({ ticketCode }) {
  return (
    <m.div
      initial={{ opacity: 0, y: 24, rotate: -2 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      className="overflow-hidden rounded-xl border border-accent-line bg-surface text-center shadow-lg shadow-primary-950/10"
    >
      <p className="flex items-center justify-center gap-2 bg-primary-700 px-4 py-3 font-semibold text-white">
        <SuccessTick className="size-5" />
        You are registered
      </p>
      <m.div
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.3 }}
        className="border-t-2 border-dashed border-accent-line p-5"
      >
        <TicketQr ticketCode={ticketCode} size={128} className="mx-auto" />
        <p className="mt-3 text-sm text-muted">Ticket code</p>
        <p className="font-mono text-lg font-bold text-heading">{ticketCode}</p>
      </m.div>
    </m.div>
  );
}
