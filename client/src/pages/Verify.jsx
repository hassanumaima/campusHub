import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios.js';
import getErrorMessage from '../api/getErrorMessage.js';
import Alert from '../components/Alert.jsx';
import FormField from '../components/FormField.jsx';
import Loading from '../components/Loading.jsx';
import { formatDate } from '../utils/dates.js';

// /verify shows the form. /verify/:certificateId also shows the result, so the QR code can link to it.
export default function Verify() {
  const { certificateId = '' } = useParams();
  const navigate = useNavigate();
  const [certificate, setCertificate] = useState(null);
  const [error, setError] = useState('');
  const [fieldError, setFieldError] = useState('');

  useEffect(() => {
    setCertificate(null);
    setError('');
    if (!certificateId) return undefined;

    const controller = new AbortController();
    api
      .get(`/certificates/${encodeURIComponent(certificateId)}`, { signal: controller.signal })
      .then(({ data }) => setCertificate(data.certificate))
      .catch((err) => {
        if (!controller.signal.aborted) setError(getErrorMessage(err));
      });
    return () => controller.abort();
  }, [certificateId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const value = new FormData(e.target).get('certificateId').trim().toUpperCase();
    setFieldError(value ? '' : 'Enter a certificate ID');
    if (value) navigate(`/verify/${encodeURIComponent(value)}`);
  };

  const details = certificate && [
    { label: 'Awarded to', value: certificate.studentName },
    { label: 'Event', value: certificate.eventTitle },
    { label: 'Society', value: certificate.society },
    { label: 'Event date', value: formatDate(certificate.eventDate) },
    { label: 'Certificate ID', value: certificate.certificateId },
  ];

  return (
    <section className="mx-auto max-w-lg">
      <h1 className="page-title">Verify a certificate</h1>
      <p className="mt-1 text-slate-600">Enter the ID printed on the certificate to check that it is genuine.</p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-6 space-y-4 card p-6"
      >
        <FormField
          key={certificateId}
          label="Certificate ID"
          name="certificateId"
          defaultValue={certificateId}
          error={fieldError}
          maxLength={30}
          autoComplete="off"
          placeholder="CERT-"
        />
        <button type="submit" className="btn-primary w-full">
          Verify
        </button>
      </form>

      <div className="mt-6">
        {certificateId && !certificate && !error && <Loading />}
        {error && <Alert>{error}</Alert>}
        {details && (
          <div className="space-y-4 rounded-lg border border-green-200 bg-white p-6">
            <Alert type="success">This certificate is genuine.</Alert>
            <dl className="space-y-3">
              {details.map(({ label, value }) => (
                <div key={label}>
                  <dt className="text-sm text-slate-500">{label}</dt>
                  <dd className="font-medium break-words text-slate-900">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </section>
  );
}
