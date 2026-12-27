import { useEffect, useState } from 'react';
import api from '../api/axios.js';
import getErrorMessage from '../api/getErrorMessage.js';

// Loads public events. query is a query string, for example "upcoming=true&limit=3".
export default function useEvents(query) {
  const [data, setData] = useState({ events: [], total: 0, totalPages: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // Cancels the old request when the query changes, so a slow reply cannot replace a newer one.
    const controller = new AbortController();
    setIsLoading(true);
    setError('');

    api
      .get(`/events?${query}`, { signal: controller.signal })
      .then((response) => setData(response.data))
      .catch((err) => {
        if (!controller.signal.aborted) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [query]);

  return { ...data, isLoading, error };
}
