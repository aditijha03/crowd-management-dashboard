import { useEffect, useRef, useState } from 'react';
import { Bell, Check, ChevronDown, MapPin, Menu, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';

export default function Header({
  onOpenMobileMenu,
  onOpenAlerts,
  unreadAlertsCount = 0,
  socketStatus,
}) {
  const { user } = useAuth();
  const {
    sites,
    selectedSite,
    selectedSiteId,
    setSelectedSiteId,
    loadingSites,
    sitesError,
    retrySites,
  } = useSite();

  const [siteMenuOpen, setSiteMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!siteMenuOpen) return undefined;
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setSiteMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setSiteMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [siteMenuOpen]);

  const userInitials = (user?.email || 'U')
    .split('@')[0]
    .slice(0, 2)
    .toUpperCase();

  const isConnected = socketStatus === 'connected';
  const statusLabel = isConnected
    ? 'Live'
    : socketStatus === 'connecting'
    ? 'Connecting'
    : 'Reconnecting';

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-6">
      {/* Left: Mobile toggle + App title + Custom Site Selector */}
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="rounded-md p-1.5 text-gray-600 transition hover:bg-gray-100 hover:text-gray-900 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <span className="hidden text-[15px] font-semibold text-gray-800 sm:inline shrink-0">
          Crowd Solutions
        </span>

        <span className="hidden h-5 w-px bg-gray-200 sm:inline-block" aria-hidden="true" />

        {/* Custom Site Selector */}
        {loadingSites ? (
          <div className="h-9 w-44 animate-pulse rounded-md bg-gray-200" />
        ) : sitesError ? (
          <button
            type="button"
            onClick={retrySites}
            className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry sites
          </button>
        ) : (
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setSiteMenuOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={siteMenuOpen}
              aria-label="Select site"
              title={selectedSite?.name || 'Select site'}
              className="flex h-9 max-w-[155px] sm:max-w-[260px] items-center gap-2 rounded-md border border-gray-200 bg-white px-2.5 sm:px-3 text-sm font-medium text-gray-800 transition hover:border-gray-300 focus:border-[#009490] focus:outline-none focus:ring-2 focus:ring-[#009490]/20"
            >
              <MapPin className="h-4 w-4 shrink-0 text-gray-500" />
              <span className="min-w-0 flex-1 truncate text-left">
                {selectedSite?.name || 'Select site'}
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-gray-400 transition-transform ${
                  siteMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {siteMenuOpen && (
              <ul
                role="listbox"
                aria-label="Available sites"
                className="absolute left-0 z-40 mt-1.5 max-h-72 w-72 max-w-[85vw] overflow-y-auto rounded-lg border border-gray-200 bg-white py-1 shadow-lg"
              >
                {sites.map((site) => {
                  const isSelected = site.siteId === selectedSiteId;
                  return (
                    <li key={site.siteId} role="option" aria-selected={isSelected}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSiteId(site.siteId);
                          setSiteMenuOpen(false);
                        }}
                        className={`flex w-full items-center justify-between gap-2 px-3.5 py-2 text-left text-sm transition ${
                          isSelected
                            ? 'bg-[#E6F7F5] text-[#007A77] font-medium'
                            : 'text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="truncate">{site.name}</div>
                          <div className="truncate text-[11px] text-gray-400">
                            {site.city}, {site.country}
                          </div>
                        </div>
                        {isSelected && <Check className="h-4 w-4 shrink-0 text-[#009490]" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Right: Socket Live/Reconnecting Indicator + Alerts Bell + User Avatar */}
      <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
        {socketStatus && socketStatus !== 'disconnected' && (
          <div
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] sm:text-xs font-medium ${
              isConnected
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-amber-50 text-amber-700'
            }`}
            title={
              isConnected
                ? 'Real-time Socket.IO stream connected'
                : 'Reconnecting to live stream...'
            }
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isConnected
                  ? 'bg-emerald-500 animate-pulse'
                  : 'bg-amber-500 animate-ping'
              }`}
            />
            <span className="hidden sm:inline">{statusLabel}</span>
          </div>
        )}

        <button
          type="button"
          onClick={onOpenAlerts}
          aria-label="Open alerts"
          className="relative rounded-full p-2 text-gray-600 transition hover:bg-gray-100 hover:text-gray-900"
        >
          <Bell className="h-5 w-5" />
          {unreadAlertsCount > 0 && (
            <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
              {unreadAlertsCount > 99 ? '99+' : unreadAlertsCount}
            </span>
          )}
        </button>

        <div
          title={user?.email || 'Signed in user'}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-[#009490]/15 text-xs font-semibold text-[#007a77] ring-1 ring-[#009490]/30"
        >
          {userInitials}
        </div>
      </div>
    </header>
  );
}
