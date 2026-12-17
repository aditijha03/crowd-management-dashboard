import { useEffect, useState } from 'react';
import { useSite } from '../context/SiteContext';
import { PAGE_SIZE, useCrowdEntries } from '../hooks/useCrowdEntries';
import {
  formatDwellMinutes,
  formatLocalTime,
  formatNumber,
} from '../utils/formatters';
import { formatDateKeyLabel } from '../utils/time';
import {
  EmptyState,
  ErrorCard,
  SkeletonBlock,
} from '../components/common/StateFeedback';
import DatePickerButton from '../components/common/DatePickerButton';
import Pagination from '../components/entries/Pagination';

const AVATAR_TONES = [
  'bg-teal-100 text-teal-800',
  'bg-sky-100 text-sky-800',
  'bg-amber-100 text-amber-800',
  'bg-indigo-100 text-indigo-800',
  'bg-rose-100 text-rose-800',
  'bg-emerald-100 text-emerald-800',
];

function getInitials(name) {
  if (!name) return '?';
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getAvatarTone(key) {
  const str = String(key || '');
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
}

function formatGender(gender) {
  if (!gender) return '--';
  const g = String(gender).trim().toLowerCase();
  if (g === 'male') return 'Male';
  if (g === 'female') return 'Female';
  return g.charAt(0).toUpperCase() + g.slice(1);
}

export default function CrowdEntriesPage() {
  const {
    selectedSite,
    selectedDateKey,
    dateBounds,
    loadingSites,
    sitesError,
    retrySites,
  } = useSite();
  const [pageNumber, setPageNumber] = useState(1);

  const siteId = selectedSite?.siteId;
  const timeZone = selectedSite?.timezone || 'UTC';

  // Reset pagination to page 1 when site or selected date changes
  useEffect(() => {
    setPageNumber(1);
  }, [siteId, dateBounds.selectedDateKey]);

  const { data, loading, error, retry } = useCrowdEntries(
    selectedSite,
    pageNumber,
    selectedDateKey
  );

  const isLoading = loadingSites || loading;
  const records = Array.isArray(data?.records) ? data.records : [];
  const totalRecords = data?.totalRecords ?? 0;
  const totalPages = data?.totalPages ?? 0;
  const dateLabel = formatDateKeyLabel(
    dateBounds.selectedDateKey,
    dateBounds.todayKey
  ).toLowerCase();

  if (sitesError) {
    return (
      <div className="space-y-6">
        <h1 className="text-xl font-semibold text-gray-900">Crowd Entries</h1>
        <ErrorCard
          title="Unable to load sites"
          message={sitesError}
          onRetry={retrySites}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Sub-header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Crowd Entries</h1>
          {selectedSite ? (
            <p className="mt-0.5 text-xs text-gray-500">
              {selectedSite.name} &bull; {selectedSite.timezone}
              {!isLoading && totalRecords > 0
                ? ` • ${formatNumber(totalRecords)} entries (${dateLabel})`
                : ''}
            </p>
          ) : (
            <SkeletonBlock className="mt-1 h-3.5 w-36" />
          )}
        </div>

        <DatePickerButton />
      </div>

      {/* Table Card */}
      {error ? (
        <ErrorCard
          title="Unable to load crowd entries"
          message={error}
          onRetry={retry}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[#EAECEF] text-xs font-semibold text-gray-700">
                  <th className="px-5 py-3.5">Name</th>
                  <th className="px-5 py-3.5">Sex</th>
                  <th className="px-5 py-3.5">Entry</th>
                  <th className="px-5 py-3.5">Exit</th>
                  <th className="px-5 py-3.5">Dwell Time</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {isLoading ? (
                  Array.from({ length: PAGE_SIZE }).map((_, idx) => (
                    <tr key={idx}>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <SkeletonBlock className="h-7 w-7 rounded-full" />
                          <SkeletonBlock className="h-4 w-32" />
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <SkeletonBlock className="h-4 w-14" />
                      </td>
                      <td className="px-5 py-3.5">
                        <SkeletonBlock className="h-4 w-20" />
                      </td>
                      <td className="px-5 py-3.5">
                        <SkeletonBlock className="h-4 w-20" />
                      </td>
                      <td className="px-5 py-3.5">
                        <SkeletonBlock className="h-4 w-16" />
                      </td>
                    </tr>
                  ))
                ) : records.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-6">
                      <EmptyState
                        title={`No entries recorded for ${dateLabel}`}
                        description="Visitor entry and exit logs for this site and date will appear here."
                      />
                    </td>
                  </tr>
                ) : (
                  records.map((record, idx) => {
                    const isInside =
                      record.exitUtc === null || record.exitUtc === undefined;
                    const rowKey = record.personId
                      ? `${record.personId}-${record.entryUtc}-${idx}`
                      : idx;

                    return (
                      <tr
                        key={rowKey}
                        className="transition hover:bg-gray-50/70"
                      >
                        <td className="whitespace-nowrap px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${getAvatarTone(
                                record.personId || record.personName
                              )}`}
                            >
                              {getInitials(record.personName)}
                            </span>
                            <span className="font-medium text-gray-800">
                              {record.personName || 'Unknown Visitor'}
                            </span>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-5 py-3.5 text-gray-600">
                          {formatGender(record.gender)}
                        </td>

                        <td className="whitespace-nowrap px-5 py-3.5 text-gray-600">
                          {formatLocalTime(record.entryUtc, timeZone)}
                        </td>

                        <td className="whitespace-nowrap px-5 py-3.5">
                          {isInside ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              Inside
                            </span>
                          ) : (
                            <span className="text-gray-600">
                              {formatLocalTime(record.exitUtc, timeZone)}
                            </span>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-5 py-3.5 text-gray-600">
                          {isInside || record.dwellMinutes === null
                            ? '--'
                            : formatDwellMinutes(record.dwellMinutes)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Server-side Pagination */}
      {!error && !isLoading && records.length > 0 && (
        <Pagination
          pageNumber={pageNumber}
          totalPages={totalPages}
          onPageChange={setPageNumber}
          disabled={isLoading}
        />
      )}
    </div>
  );
}
