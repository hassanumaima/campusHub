import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios.js';
import getErrorMessage from '../api/getErrorMessage.js';
import Alert from '../components/Alert.jsx';
import AttendanceTable from '../components/AttendanceTable.jsx';
import FormField from '../components/FormField.jsx';
import Loading from '../components/Loading.jsx';
import { formatDateTime, isPast } from '../utils/dates.js';

export default function Attendance() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [ticketCode, setTicketCode] = useState('');
  const [result, setResult] = useState(null); // { type, message } of the last action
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
  const runAction = async (request) => {
    setResult(null);
    setIsSubmitting(true);
    try {
      const response = await request();
      setResult({ type: 'success', message: response.data.message });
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
    const isMarked = await runAction(() => api.post(`/events/${id}/attendance`, { ticketCode }));
    if (isMarked) setTicketCode('');
    // Ready for the next student in the queue.
    formRef.current?.elements.ticketCode.focus();
  };

  const handleUndo = (registrationId) =>
    runAction(() => api.delete(`/events/${id}/attendance/${registrationId}`));

  if (loadError) return <Alert>{loadError}</Alert>;
  if (!data) return <Loading />;

  const { event, opensAt, registrations } = data;
  const attendedCount = registrations.filter(({ attended }) => attended).length;
  const isOpen = event.status === 'approved' && isPast(opensAt);

  return (
    <>
      <Link to="/organizer" className="text-sm font-medium text-primary-700 hover:underline">
        Back to my events
      </Link>
      <h1 className="mt-3 text-2xl font-bold break-words text-slate-900">Attendance: {event.title}</h1>
      <p className="mt-1 break-words text-slate-600">
        {formatDateTime(event.startsAt)}, {event.venue}
      </p>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-3">
        <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-semibold text-slate-900">Mark attendance</h2>
          {result && <Alert type={result.type}>{result.message}</Alert>}

          {isOpen ? (
            <form ref={formRef} onSubmit={handleMark} className="space-y-4">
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
            <h2 className="text-lg font-semibold text-slate-900">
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
