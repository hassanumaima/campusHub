import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios.js';
import getErrorMessage from '../api/getErrorMessage.js';
import Alert from '../components/Alert.jsx';
import AttendanceTable from '../components/AttendanceTable.jsx';
import FormField from '../components/FormField.jsx';
import SuccessTick from '../components/SuccessTick.jsx';
import Skeleton from '../components/Skeleton.jsx';
import { formatDateTime, isPast } from '../utils/dates.js';

export default function Attendance() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [ticketCode, setTicketCode] = useState('');
  const [result, setResult] = useState(null); // { type, message, markedAt } of the last action
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formRef = useRef(null);

  const loadAttendance = useCallback(async () => {
    try {
      const response = await api.get(`/events/${id}/attendance`);
      setData(response.data);
      setLoadError('');
    } catch (err) {
      setLoadError(getErrorMessage(err));
    }
  }, [id]);

  useEffect(() => {
    loadAttendance();
  }, [loadAttendance]);

  // Used by both actions: run the request, show its message, then reload the list.
  const runAction = async (request, extra) => {
    setResult(null);
    setIsSubmitting(true);
    try {
      const response = await request();
      setResult({ type: 'success', message: response.data.message, ...extra });
      await loadAttendance();
      return true;
    } catch (err) {
      setResult({ type: 'error', message: getErrorMessage(err) });
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMark = async (e) => {
    e.preventDefault();
    if (!ticketCode.trim()) {
      setResult({ type: 'error', message: "Enter the code from the student's ticket" });
      return;
    }
    const isMarked = await runAction(() => api.post(`/events/${id}/attendance`, { ticketCode }), {
      markedAt: Date.now(),
    });
    if (isMarked) setTicketCode('');
    // Ready for the next student in the queue.
    formRef.current?.elements.ticketCode.focus();
  };

  const handleUndo = (registrationId) =>
    runAction(() => api.delete(`/events/${id}/attendance/${registrationId}`));

  if (loadError) return <Alert>{loadError}</Alert>;
  if (!data) return <Skeleton layout="list" />;

  const { event, opensAt, registrations } = data;
  const attendedCount = registrations.filter(({ attended }) => attended).length;
  const isOpen = event.status === 'approved' && isPast(opensAt);

  return (
    <>
      <Link to="/organizer?tab=events" className="link text-sm">
        Back to my events
      </Link>
      <h1 className="mt-3 page-title break-words">Attendance: {event.title}</h1>
      <p className="mt-1 break-words text-slate-600">
        {formatDateTime(event.startsAt)}, {event.venue}
      </p>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-3">
        <section className="space-y-4 card p-5">
          <h2 className="section-title">Mark attendance</h2>
          {result && (
            <Alert type={result.type}>
              {result.markedAt ? (
                // The key replays the tick for every student.
                <span key={result.markedAt} className="flex items-center gap-2.5 text-base font-semibold">
                  <SuccessTick className="size-7" />
                  <span className="min-w-0 break-words">{result.message}</span>
                </span>
              ) : (
                result.message
              )}
            </Alert>
          )}

          {isOpen ? (
            <form ref={formRef} onSubmit={handleMark} noValidate className="space-y-4">
              <FormField
                label="Ticket code"
                name="ticketCode"
                value={ticketCode}
                onChange={(e) => setTicketCode(e.target.value.toUpperCase())}
                maxLength={20}
                autoComplete="off"
                placeholder="CH-"
                hint="Printed below the QR code on the student's ticket."
              />
              <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
                {isSubmitting ? 'Please wait...' : 'Mark as attended'}
              </button>
            </form>
          ) : (
            <p className="text-slate-600">
              {event.status === 'approved'
                ? `Opens 2 hours before the event starts, on ${formatDateTime(opensAt)}.`
                : 'Attendance can be marked once the event is approved.'}
            </p>
          )}
        </section>

        <section className="min-w-0 lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="section-title">
              {attendedCount} of {registrations.length} attended
            </h2>
            {/* A normal link: the browser sends the login cookie and saves the file. */}
            <a href={`${api.defaults.baseURL}/events/${id}/attendance.csv`} className="btn-small">
              Download CSV
            </a>
          </div>
          <AttendanceTable registrations={registrations} onUndo={handleUndo} isDisabled={isSubmitting} />
        </section>
      </div>
    </>
  );
}
