import { useEffect, useState } from 'react';
import api from '../api/axios.js';

const STATUS = {
  checking: { text: 'Checking the API...', dot: 'bg-slate-400' },
  online: { text: 'API is reachable', dot: 'bg-green-600' },
  noDatabase: { text: 'API is reachable, but the database is disconnected', dot: 'bg-amber-500' },
  offline: { text: 'API is not reachable. Is the server running?', dot: 'bg-red-600' },
};

export default function ApiStatus() {
  const [status, setStatus] = useState('checking');

  useEffect(() => {
    const controller = new AbortController();

    const checkHealth = async () => {
      try {
        const { data } = await api.get('/health', { signal: controller.signal });
        setStatus(data.database === 'connected' ? 'online' : 'noDatabase');
      } catch {
        // An aborted request means the user left the page, not that the API is down.
        if (!controller.signal.aborted) setStatus('offline');
      }
    };

    checkHealth();
    return () => controller.abort();
  }, []);

  const { text, dot } = STATUS[status];

  return (
    <p role="status" className="flex items-center gap-2 text-sm text-slate-600">
      <span className={`size-2.5 shrink-0 rounded-full ${dot}`} />
      {text}
    </p>
  );
}
