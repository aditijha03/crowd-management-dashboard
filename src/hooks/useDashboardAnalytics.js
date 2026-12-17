import { useCallback, useEffect, useState } from 'react';
import {
  fetchDemographicsAnalytics,
  fetchDwellAnalytics,
  fetchFootfallAnalytics,
  fetchOccupancyAnalytics,
} from '../api/analyticsApi';
import { formatSiteClock, getSiteDateBounds } from '../utils/time';

export function useDashboardAnalytics(selectedSite, selectedDateKey = null) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const siteId = selectedSite?.siteId;
  const timeZone = selectedSite?.timezone || 'UTC';

  const loadDashboard = useCallback(async () => {
    if (!siteId) return;

    setLoading(true);
    setError(null);

    try {
      const {
        isToday,
        selectedDateKey: resolvedKey,
        rangeStartUtc,
        rangeEndUtc,
        prevStartUtc,
        prevEndUtc,
      } = getSiteDateBounds(timeZone, selectedDateKey);

      const currentParams = { siteId, fromUtc: rangeStartUtc, toUtc: rangeEndUtc };
      const prevParams = { siteId, fromUtc: prevStartUtc, toUtc: prevEndUtc };

      const [
        currFootfallRes,
        currDwellRes,
        currOccupancyRes,
        currDemographicsRes,
        prevFootfallRes,
        prevDwellRes,
        prevOccupancyRes,
      ] = await Promise.allSettled([
        fetchFootfallAnalytics(currentParams),
        fetchDwellAnalytics(currentParams),
        fetchOccupancyAnalytics(currentParams),
        fetchDemographicsAnalytics(currentParams),
        fetchFootfallAnalytics(prevParams),
        fetchDwellAnalytics(prevParams),
        fetchOccupancyAnalytics(prevParams),
      ]);

      const primaryFailures = [
        currFootfallRes,
        currDwellRes,
        currOccupancyRes,
        currDemographicsRes,
      ].filter((r) => r.status === 'rejected');

      if (primaryFailures.length === 4) {
        throw primaryFailures[0].reason;
      }

      const currFootfall =
        currFootfallRes.status === 'fulfilled' ? currFootfallRes.value : null;
      const currDwell =
        currDwellRes.status === 'fulfilled' ? currDwellRes.value : null;
      const currOccupancy =
        currOccupancyRes.status === 'fulfilled' ? currOccupancyRes.value : null;
      const currDemographics =
        currDemographicsRes.status === 'fulfilled'
          ? currDemographicsRes.value
          : null;

      const prevFootfall =
        prevFootfallRes.status === 'fulfilled' ? prevFootfallRes.value : null;
      const prevDwell =
        prevDwellRes.status === 'fulfilled' ? prevDwellRes.value : null;
      const prevOccupancy =
        prevOccupancyRes.status === 'fulfilled' ? prevOccupancyRes.value : null;

      const occBuckets = Array.isArray(currOccupancy?.buckets)
        ? currOccupancy.buckets
        : [];
      const pOccBuckets = Array.isArray(prevOccupancy?.buckets)
        ? prevOccupancy.buckets
        : [];

      const latestOccBucket = occBuckets[occBuckets.length - 1];
      const latestPOccBucket = pOccBuckets[pOccBuckets.length - 1];

      const occupancySeries = occBuckets.map((b) => ({
        utc: b.utc,
        timeLabel: formatSiteClock(b.utc, timeZone),
        occupancy: Math.round((Number(b.avg) || 0) * 10) / 10,
      }));

      const demoBuckets = Array.isArray(currDemographics?.buckets)
        ? currDemographics.buckets
        : [];

      const demographicsSeries = demoBuckets.map((b) => ({
        utc: b.utc,
        timeLabel: formatSiteClock(b.utc, timeZone),
        male: Math.round((Number(b.male) || 0) * 10) / 10,
        female: Math.round((Number(b.female) || 0) * 10) / 10,
      }));

      const totalMale = demoBuckets.reduce((sum, b) => sum + (Number(b.male) || 0), 0);
      const totalFemale = demoBuckets.reduce(
        (sum, b) => sum + (Number(b.female) || 0),
        0
      );
      const totalDemo = totalMale + totalFemale;

      const malePct = totalDemo > 0 ? Math.round((totalMale / totalDemo) * 100) : 0;
      const femalePct = totalDemo > 0 ? 100 - malePct : 0;

      setData({
        isToday,
        selectedDateKey: resolvedKey,
        liveOccupancy: {
          value: latestOccBucket ? Math.round(Number(latestOccBucket.avg) || 0) : null,
          yesterday: latestPOccBucket
            ? Math.round(Number(latestPOccBucket.avg) || 0)
            : null,
        },
        footfall: {
          value: currFootfall?.footfall ?? 0,
          yesterday: prevFootfall?.footfall ?? null,
        },
        dwell: {
          avgMinutes: currDwell?.avgDwellMinutes ?? null,
          records: currDwell?.dwellRecords ?? 0,
          yesterdayAvgMinutes: prevDwell?.avgDwellMinutes ?? null,
        },
        occupancySeries,
        demographicsSummary: {
          maleTotal: totalMale,
          femaleTotal: totalFemale,
          malePct,
          femalePct,
          hasData: totalDemo > 0,
        },
        demographicsSeries,
        partialError: primaryFailures.length > 0,
      });
    } catch (err) {
      setError(
        err?.response?.data?.errorMessage ||
          err?.response?.data?.message ||
          err?.message ||
          'Failed to load dashboard analytics.'
      );
    } finally {
      setLoading(false);
    }
  }, [siteId, timeZone, selectedDateKey]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return {
    data,
    loading,
    error,
    retry: loadDashboard,
  };
}
