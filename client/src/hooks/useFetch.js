import { useCallback, useEffect, useState } from 'react';
import api from '../api/axios.js';
import getErrorMessage from '../api/getErrorMessage.js';

// Loads data from the API when the component appears. Call reload() after a change.
export default function useFetch(url) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    try {
      const response = await api.get(url);
      setData(response.data);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, [url]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, error, isLoading: !data && !error, reload };
}
