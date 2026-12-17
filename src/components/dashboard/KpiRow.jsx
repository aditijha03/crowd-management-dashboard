import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import {
  calculateComparison,
  formatDwellMinutes,
  formatNumber,
} from '../../utils/formatters';
import { SkeletonBlock } from '../common/StateFeedback';

function ComparisonBadge({ todayValue, yesterdayValue, comparisonTarget }) {
  const { direction, text } = calculateComparison(
    todayValue,
    yesterdayValue,
    comparisonTarget
  );

  const colorClass =
    direction === 'up'
      ? 'text-emerald-600'
      : direction === 'down'
      ? 'text-red-500'
      : 'text-gray-500';

  const Icon =
    direction === 'up'
      ? TrendingUp
      : direction === 'down'
      ? TrendingDown
      : Minus;

  return (
    <div className="mt-2.5 flex items-center gap-1.5 text-xs">
      <Icon className={`h-3.5 w-3.5 shrink-0 ${colorClass}`} />
      <span className="text-gray-600 font-medium">{text}</span>
    </div>
  );
}

function KpiMetric({ label, value, todayRaw, yesterdayRaw, comparisonTarget }) {
  return (
    <div className="flex flex-col justify-between px-5 py-5 sm:px-6">
      <span className="text-xs sm:text-[13px] font-medium text-gray-600">{label}</span>
      <span className="mt-2.5 text-2xl sm:text-[28px] font-bold tracking-tight text-gray-900">
        {value}
      </span>
      <ComparisonBadge
        todayValue={todayRaw}
        yesterdayValue={yesterdayRaw}
        comparisonTarget={comparisonTarget}
      />
    </div>
  );
}

export default function KpiRow({
  loading,
  data,
  liveOccupancyOverride,
  isToday = true,
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="grid grid-cols-1 divide-y divide-gray-100 rounded-xl border border-gray-100 bg-white shadow-xs sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:col-span-2">
          {[0, 1].map((idx) => (
            <div key={idx} className="space-y-3 p-6">
              <SkeletonBlock className="h-4 w-28" />
              <SkeletonBlock className="h-8 w-24" />
              <SkeletonBlock className="h-3.5 w-40" />
            </div>
          ))}
        </div>
        <div className="space-y-3 rounded-xl border border-gray-100 bg-white p-6 shadow-xs">
          <SkeletonBlock className="h-4 w-28" />
          <SkeletonBlock className="h-8 w-32" />
          <SkeletonBlock className="h-3.5 w-40" />
        </div>
      </div>
    );
  }

  const liveOccupancyValue =
    isToday && liveOccupancyOverride !== null && liveOccupancyOverride !== undefined
      ? liveOccupancyOverride
      : data?.liveOccupancy?.value ?? null;

  const footfallValue = data?.footfall?.value ?? null;
  const dwellMinutes = data?.dwell?.avgMinutes ?? null;
  const comparisonTarget = isToday ? 'yesterday' : 'previous day';

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {/* Merged 2-metric card matching Figma */}
      <div className="grid grid-cols-1 divide-y divide-gray-100 rounded-xl border border-gray-100 bg-white shadow-xs sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:col-span-2">
        <KpiMetric
          label={isToday ? 'Live Occupancy' : 'Closing Occupancy'}
          value={formatNumber(liveOccupancyValue)}
          todayRaw={liveOccupancyValue}
          yesterdayRaw={data?.liveOccupancy?.yesterday}
          comparisonTarget={comparisonTarget}
        />
        <KpiMetric
          label={isToday ? "Today's Footfall" : 'Total Footfall'}
          value={formatNumber(footfallValue)}
          todayRaw={footfallValue}
          yesterdayRaw={data?.footfall?.yesterday}
          comparisonTarget={comparisonTarget}
        />
      </div>

      {/* Separate Avg Dwell Time card */}
      <div className="rounded-xl border border-gray-100 bg-white shadow-xs">
        <KpiMetric
          label="Avg Dwell Time"
          value={formatDwellMinutes(dwellMinutes, '--')}
          todayRaw={dwellMinutes}
          yesterdayRaw={data?.dwell?.yesterdayAvgMinutes}
          comparisonTarget={comparisonTarget}
        />
      </div>
    </div>
  );
}
