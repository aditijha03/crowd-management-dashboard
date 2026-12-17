import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchSites } from '../api/sitesApi';
import { useAuth } from './AuthContext';
import { getSiteDateBounds } from '../utils/time';

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [sites, setSites] = useState([]);
  const [selectedSiteId, setSelectedSiteId] = useState('');
  const [selectedDateKey, setSelectedDateKey] = useState(null); // null => Today in site's timezone
  const [loadingSites, setLoadingSites] = useState(false);
  const [sitesError, setSitesError] = useState(null);

  const loadSites = useCallback(async () => {
    if (!isAuthenticated) {
      setSites([]);
      setSelectedSiteId('');
      setSelectedDateKey(null);
      setSitesError(null);
      return;
    }

    setLoadingSites(true);
    setSitesError(null);
    try {
      const list = await fetchSites();
      const normalized = Array.isArray(list) ? list : [];
      setSites(normalized);
      setSelectedSiteId((prev) => {
        if (prev && normalized.some((s) => s.siteId === prev)) {
          return prev;
        }
        return normalized[0]?.siteId || '';
      });
    } catch (err) {
      setSitesError(
        err?.response?.data?.errorMessage ||
          err?.response?.data?.message ||
          err?.message ||
          'Failed to load sites.'
      );
    } finally {
      setLoadingSites(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadSites();
  }, [loadSites]);

  const selectedSite = useMemo(
    () => sites.find((s) => s.siteId === selectedSiteId) || sites[0] || null,
    [sites, selectedSiteId]
  );

  const dateBounds = useMemo(
    () => getSiteDateBounds(selectedSite?.timezone || 'UTC', selectedDateKey),
    [selectedSite?.timezone, selectedDateKey]
  );

  const selectDate = useCallback(
    (nextKey) => {
      if (!nextKey || nextKey >= dateBounds.todayKey) {
        setSelectedDateKey(null);
      } else {
        setSelectedDateKey(nextKey);
      }
    },
    [dateBounds.todayKey]
  );

  const value = useMemo(
    () => ({
      sites,
      selectedSite,
      selectedSiteId: selectedSite?.siteId || '',
      setSelectedSiteId,
      selectedDateKey,
      setSelectedDateKey: selectDate,
      dateBounds,
      loadingSites,
      sitesError,
      retrySites: loadSites,
    }),
    [
      sites,
      selectedSite,
      selectedDateKey,
      selectDate,
      dateBounds,
      loadingSites,
      sitesError,
      loadSites,
    ]
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSite must be used within a SiteProvider');
  }
  return ctx;
}
