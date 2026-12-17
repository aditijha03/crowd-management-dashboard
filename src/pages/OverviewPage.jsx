import { useEffect, useMemo, useState } from 'react';
import { useSite } from '../context/SiteContext';
import { useSocket } from '../context/SocketContext';
import { useDashboardAnalytics } from '../hooks/useDashboardAnalytics';
import { formatSiteClock } from '../utils/time';
import { ErrorCard, SkeletonBlock } from '../components/common/StateFeedback';
import DatePickerButton from '../components/common/DatePickerButton';
import KpiRow from '../components/dashboard/KpiRow';
import OccupancyChart from '../components/dashboard/OccupancyChart';
import DemographicsDonut from '../components/dashboard/DemographicsDonut';
import DemographicsTrendChart from '../components/dashboard/DemographicsTrendChart';

const MAX_LIVE_POINTS = 60;

function appendOrUpdatePoint(list, nextPoint) {
  if (list.length === 0) return [nextPoint];
  const last = list[list.length - 1];
  if (last.timeLabel === nextPoint.timeLabel) {
    return [...list.slice(0, -1), nextPoint];
  }
  return [...list, nextPoint].slice(-MAX_LIVE_POINTS);
}

function mergeSeriesWithLive(baseSeries, livePoints) {
  if (!livePoints.length) return baseSeries;
  if (!baseSeries.length) return livePoints;

  const lastBase = baseSeries[baseSeries.length - 1];
  const firstLive = livePoints[0];

  if (lastBase.timeLabel === firstLive.timeLabel) {
    return [...baseSeries.slice(0, -1), ...livePoints];
  }
  return [...baseSeries, ...livePoints];
}

export default function OverviewPage() {
  const {
    selectedSite,
    selectedDateKey,
    dateBounds,
    loadingSites,
    sitesError,
    retrySites,
  } = useSite();
  const { liveUpdate } = useSocket();
  const { data, loading, error, retry } = useDashboardAnalytics(
    selectedSite,
    selectedDateKey
  );

  const [liveOccPoints, setLiveOccPoints] = useState([]);
  const [liveDemoPoints, setLiveDemoPoints] = useState([]);

  const siteId = selectedSite?.siteId;
  const timeZone = selectedSite?.timezone || 'UTC';
  const isToday = dateBounds.isToday;

  // Reset accumulated live points when site, selected date, or API data changes
  useEffect(() => {
    setLiveOccPoints([]);
    setLiveDemoPoints([]);
  }, [siteId, selectedDateKey, data]);

  // Append or update live points ONLY when viewing Today
  useEffect(() => {
    if (!isToday || !liveUpdate || liveUpdate.siteId !== siteId) return;
    const ts = liveUpdate.ts || Date.now();
    const timeLabel = formatSiteClock(ts, timeZone);

    if (typeof liveUpdate.siteOccupancy === 'number') {
      setLiveOccPoints((prev) =>
        appendOrUpdatePoint(prev, {
          utc: ts,
          timeLabel,
          occupancy: liveUpdate.siteOccupancy,
        })
      );
    }

    if (liveUpdate.genderCount) {
      const male = Number(liveUpdate.genderCount.male) || 0;
      const female = Number(liveUpdate.genderCount.female) || 0;
      setLiveDemoPoints((prev) =>
        appendOrUpdatePoint(prev, {
          utc: ts,
          timeLabel,
          male,
          female,
        })
      );
    }
  }, [isToday, liveUpdate, siteId, timeZone]);

  const occupancySeries = useMemo(
    () =>
      isToday
        ? mergeSeriesWithLive(data?.occupancySeries || [], liveOccPoints)
        : data?.occupancySeries || [],
    [isToday, data?.occupancySeries, liveOccPoints]
  );

  const demographicsSeries = useMemo(
    () =>
      isToday
        ? mergeSeriesWithLive(data?.demographicsSeries || [], liveDemoPoints)
        : data?.demographicsSeries || [],
    [isToday, data?.demographicsSeries, liveDemoPoints]
  );

  const demographicsSummary = useMemo(() => {
    if (isToday && liveUpdate?.siteId === siteId && liveUpdate?.genderCount) {
      const male = Number(liveUpdate.genderCount.male) || 0;
      const female = Number(liveUpdate.genderCount.female) || 0;
      const total = male + female;
      if (total > 0) {
        const malePct = Math.round((male / total) * 100);
        return {
          maleTotal: male,
          femaleTotal: female,
          malePct,
          femalePct: 100 - malePct,
          hasData: true,
        };
      }
    }
    return data?.demographicsSummary;
  }, [isToday, liveUpdate, siteId, data?.demographicsSummary]);

  const liveOccupancyOverride =
    isToday &&
    liveUpdate?.siteId === siteId &&
    typeof liveUpdate?.siteOccupancy === 'number'
      ? liveUpdate.siteOccupancy
      : null;

  const isLoading = loadingSites || loading;

  if (sitesError) {
    return (
      <div className="space-y-6">
        <h1 className="text-xl font-semibold text-gray-900">Overview</h1>
        <ErrorCard
          title="Unable to load sites"
          message={sitesError}
          onRetry={retrySites}
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-semibold text-gray-900">Overview</h1>
          <DatePickerButton />
        </div>
        <ErrorCard
          title="Unable to load dashboard analytics"
          message={error}
          onRetry={retry}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Sub-Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Overview</h1>
          {selectedSite ? (
            <p className="mt-0.5 text-xs text-gray-500">
              {selectedSite.name} &bull; {selectedSite.timezone}
            </p>
          ) : (
            <SkeletonBlock className="mt-1 h-3.5 w-36" />
          )}
        </div>

        <DatePickerButton />
      </div>

      {/* Occupancy Section */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-gray-800">Occupancy</h2>
        <KpiRow
          loading={isLoading}
          data={data}
          liveOccupancyOverride={liveOccupancyOverride}
          isToday={isToday}
        />
        <OccupancyChart
          loading={isLoading}
          series={occupancySeries}
          showLive={isToday}
        />
      </div>

      {/* Demographics Section */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-gray-800">Demographics</h2>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <DemographicsDonut
              loading={isLoading}
              summary={demographicsSummary}
            />
          </div>
          <div className="lg:col-span-8">
            <DemographicsTrendChart
              loading={isLoading}
              series={demographicsSeries}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
