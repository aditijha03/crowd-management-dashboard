import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import {
  formatDateKey,
  formatDateKeyLabel,
  parseDateKey,
} from '../../utils/time';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export default function DatePickerButton() {
  const { dateBounds, setSelectedDateKey } = useSite();
  const { isToday, todayKey, selectedDateKey } = dateBounds;

  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const activeParts = useMemo(
    () => parseDateKey(selectedDateKey) || parseDateKey(todayKey),
    [selectedDateKey, todayKey]
  );
  const todayParts = useMemo(() => parseDateKey(todayKey), [todayKey]);

  const [viewYear, setViewYear] = useState(activeParts.year);
  const [viewMonth, setViewMonth] = useState(activeParts.month); // 1-12

  // Sync calendar month view whenever popover opens or active date changes
  useEffect(() => {
    if (open) {
      setViewYear(activeParts.year);
      setViewMonth(activeParts.month);
    }
  }, [open, activeParts.year, activeParts.month]);

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const daysInMonth = new Date(Date.UTC(viewYear, viewMonth, 0)).getUTCDate();
  const firstWeekday = new Date(Date.UTC(viewYear, viewMonth - 1, 1)).getUTCDay();

  const canGoNextMonth =
    viewYear < todayParts.year ||
    (viewYear === todayParts.year && viewMonth < todayParts.month);

  function goPrevMonth() {
    if (viewMonth === 1) {
      setViewYear((y) => y - 1);
      setViewMonth(12);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function goNextMonth() {
    if (!canGoNextMonth) return;
    if (viewMonth === 12) {
      setViewYear((y) => y + 1);
      setViewMonth(1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  function handleSelectDay(day) {
    const key = formatDateKey({ year: viewYear, month: viewMonth, day });
    if (key > todayKey) return;
    setSelectedDateKey(key === todayKey ? null : key);
    setOpen(false);
  }

  const buttonLabel = formatDateKeyLabel(selectedDateKey, todayKey);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={`inline-flex items-center gap-2 rounded-md border bg-white px-3.5 py-2 text-xs sm:text-sm font-medium shadow-2xs transition ${
          open
            ? 'border-[#009490] text-[#007a77] ring-2 ring-[#009490]/15'
            : 'border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50'
        }`}
      >
        <Calendar className="h-4 w-4 text-gray-500" />
        <span>{buttonLabel}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Select date"
          className="absolute right-0 z-40 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-gray-200 bg-white p-4 shadow-xl"
        >
          {/* Month navigation */}
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={goPrevMonth}
              aria-label="Previous month"
              className="rounded-md p-1.5 text-gray-600 transition hover:bg-gray-100 hover:text-gray-900"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm font-semibold text-gray-800">
              {MONTHS[viewMonth - 1]} {viewYear}
            </span>
            <button
              type="button"
              onClick={goNextMonth}
              disabled={!canGoNextMonth}
              aria-label="Next month"
              className="rounded-md p-1.5 text-gray-600 transition hover:bg-gray-100 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Weekday headers */}
          <div className="mb-1.5 grid grid-cols-7 text-center text-[11px] font-medium text-gray-400">
            {WEEKDAYS.map((wd) => (
              <div key={wd} className="py-1">
                {wd}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-1 text-center text-xs">
            {Array.from({ length: firstWeekday }).map((_, idx) => (
              <div key={`empty-${idx}`} />
            ))}

            {Array.from({ length: daysInMonth }, (_, idx) => {
              const day = idx + 1;
              const cellKey = formatDateKey({
                year: viewYear,
                month: viewMonth,
                day,
              });
              const isFuture = cellKey > todayKey;
              const isSelected = cellKey === selectedDateKey;
              const isTodayCell = cellKey === todayKey;

              return (
                <button
                  key={cellKey}
                  type="button"
                  disabled={isFuture}
                  onClick={() => handleSelectDay(day)}
                  className={`flex h-8 w-8 mx-auto items-center justify-center rounded-lg font-medium transition ${
                    isFuture
                      ? 'cursor-not-allowed text-gray-300'
                      : isSelected
                      ? 'bg-[#009490] text-white'
                      : isTodayCell
                      ? 'border border-[#009490]/50 text-[#007a77] hover:bg-[#E6F7F5]'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* Footer shortcut */}
          <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-2.5">
            <span className="text-[11px] text-gray-400">
              Future dates disabled
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedDateKey(null);
                setOpen(false);
              }}
              disabled={isToday}
              className="text-xs font-semibold text-[#009490] transition hover:text-[#007a77] disabled:cursor-default disabled:opacity-40"
            >
              Jump to Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
