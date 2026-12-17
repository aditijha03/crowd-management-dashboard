import { useEffect } from 'react';
import { BellOff, MapPin, X } from 'lucide-react';
import { formatAlertDateTime } from '../../utils/formatters';
import { useSite } from '../../context/SiteContext';

const SEVERITY_STYLES = {
  high: {
    label: 'High',
    badgeClass: 'bg-[#C8232C] text-white',
  },
  medium: {
    label: 'Medium',
    badgeClass: 'bg-[#F59E0B] text-white',
  },
  low: {
    label: 'Low',
    badgeClass: 'bg-[#10B981] text-white',
  },
};

export default function AlertsDrawer({ open, onClose, alerts = [] }) {
  const { selectedSite } = useSite();
  const timeZone = selectedSite?.timezone;

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Site Alerts"
    >
      {/* Dimmed backdrop */}
      <div
        className="fixed inset-0 bg-black/35 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-over drawer */}
      <aside className="relative z-10 flex h-full w-full max-w-[370px] flex-col bg-white shadow-2xl sm:rounded-l-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Alerts</h2>
            {selectedSite && (
              <p className="text-xs text-gray-500">{selectedSite.name}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close alerts drawer"
            className="rounded-lg p-1.5 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Alerts List */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {alerts.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-4 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                <BellOff className="h-5 w-5" />
              </div>
              <p className="text-sm font-medium text-gray-700">
                No alerts yet for this site
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Live entry and exit alerts for {selectedSite?.name || 'this site'} will
                appear here in real time.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {alerts.map((alert, idx) => {
                const { date, time } = formatAlertDateTime(alert.ts, timeZone);
                const actionLabel =
                  alert.direction === 'exit' ? 'Exited' : 'Entered';
                const severityKey = String(alert.severity || 'low').toLowerCase();
                const severity =
                  SEVERITY_STYLES[severityKey] || SEVERITY_STYLES.low;
                const isNewest = idx === 0;

                return (
                  <li
                    key={alert.eventId || `${alert.ts}-${idx}`}
                    className={`rounded-xl border px-4 py-3.5 transition ${
                      isNewest
                        ? 'border-[#45B8AC] bg-[#E6F7F5]'
                        : 'border-gray-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-gray-500">{date}</span>
                      <span className="font-semibold text-gray-800">{time}</span>
                    </div>

                    <p className="mt-1 text-sm font-semibold text-gray-900">
                      {alert.personName || 'Visitor'} {actionLabel}
                    </p>

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-1.5 text-xs text-gray-600">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-gray-500" />
                        <span className="truncate">
                          {alert.zoneName || 'Unknown Zone'}
                        </span>
                      </div>

                      <span
                        className={`shrink-0 rounded px-2.5 py-0.5 text-[11px] font-medium ${severity.badgeClass}`}
                      >
                        {severity.label}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
