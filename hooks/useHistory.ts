import { useCallback, useEffect, useState } from 'react';
import { HistoryItem } from '../types';
import { addHistoryItem, clearHistory, getHistory } from '../services/historyRepository';

export function useHistory() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const items = await getHistory();
      setHistory(items);
    } catch {
      setError('Failed to load history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const add = useCallback(
    async (item: HistoryItem) => {
      setError('');
      await addHistoryItem(item);
      // Optimistic refresh
      setHistory((prev) => [item, ...prev].slice(0, 50));
    },
    []
  );

  const clear = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      await clearHistory();
      setHistory([]);
    } catch {
      setError('Failed to clear history.');
    } finally {
      setLoading(false);
    }
  }, []);

  return { history, loading, error, refresh, add, clear };
}

