import { useCallback, useEffect, useState } from 'react';
import { fetchEntryExitRecords } from '../api/analyticsApi';
import { getSiteDateBounds } from '../utils/time';

export const PAGE_SIZE = 10;

export function useCrowdEntries(selectedSite, pageNumber, selectedDateKey = null) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const siteId = selectedSite?.siteId;
  const timeZone = selectedSite?.timezone || 'UTC';

  const loadEntries = useCallback(async () => {
    if (!siteId) return;

    setLoading(true);
    setError(null);

    try {
      const { rangeStartUtc, rangeEndUtc } = getSiteDateBounds(
        timeZone,
        selectedDateKey
      );
      const res = await fetchEntryExitRecords({
        siteId,
        fromUtc: rangeStartUtc,
        toUtc: rangeEndUtc,
        pageSize: PAGE_SIZE,
        pageNumber,
      });
      setData(res);
    } catch (err) {
      setError(
        err?.response?.data?.errorMessage ||
          err?.response?.data?.message ||
          err?.message ||
          'Failed to load crowd entries.'
      );
    } finally {
      setLoading(false);
    }
  }, [siteId, timeZone, pageNumber, selectedDateKey]);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  return {
    data,
    loading,
    error,
    retry: loadEntries,
  };
}
