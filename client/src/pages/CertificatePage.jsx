import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios.js';
import getErrorMessage from '../api/getErrorMessage.js';
import Alert from '../components/Alert.jsx';
import Certificate from '../components/Certificate.jsx';
import Loading from '../components/Loading.jsx';

export default function CertificatePage() {
  const { id } = useParams();
  const [certificate, setCertificate] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/registrations/${id}/certificate`)
      .then(({ data }) => setCertificate(data.certificate))
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  // The browser suggests the page title as the PDF file name.
  useEffect(() => {
    if (!certificate) return undefined;
    const originalTitle = document.title;
    document.title = `Certificate ${certificate.certificateId}`;
    return () => {
      document.title = originalTitle;
    };
  }, [certificate]);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
        <Link to="/student" className="text-sm font-medium text-primary-700 hover:underline">
          Back to my registrations
        </Link>
        {certificate && (
          <button type="button" onClick={() => window.print()} className="btn-primary">
            Print or save as PDF
          </button>
        )}
      </div>

      {error && <Alert>{error}</Alert>}
      {!error && !certificate && <Loading />}
      {certificate && (
        <>
          {/* Only this page prints on landscape A4. */}
          <style>{'@page { size: A4 landscape; margin: 0; }'}</style>
          <Certificate certificate={certificate} />
        </>
      )}
    </>
  );
}
