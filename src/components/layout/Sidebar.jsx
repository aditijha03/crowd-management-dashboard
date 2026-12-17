import { NavLink, useNavigate } from 'react-router-dom';
import { Home, Menu, Power, X } from 'lucide-react';
import KloudspotLogo from '../common/KloudspotLogo';
import { useAuth } from '../../context/AuthContext';

function EntriesIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M15 9l-6 6" />
      <path d="M10 9h5v5" />
    </svg>
  );
}

const navItems = [
  { to: '/', label: 'Overview', icon: Home, end: true },
  { to: '/entries', label: 'Crowd Entries', icon: EntriesIcon, end: false },
];

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onBeforeLogout,
}) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    if (onBeforeLogout) onBeforeLogout();
    logout();
    navigate('/login', { replace: true });
  }

  const sidebarContent = (isMobile = false) => {
    const isCompact = !isMobile && collapsed;

    return (
      <div
        className="relative flex h-full flex-col justify-between overflow-hidden text-white select-none"
        style={{
          background:
            'linear-gradient(180deg, #1d2628 0%, #153335 48%, #0a4645 100%)',
        }}
      >
        {/* Subtle geometric mesh overlay in lower half matching Figma */}
        <svg
          className="pointer-events-none absolute bottom-0 left-0 h-80 w-full opacity-20"
          viewBox="0 0 240 320"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <g stroke="#7dd3c8" strokeWidth="0.9" fill="none">
            <polygon points="0,320 95,210 185,320" />
            <polygon points="95,210 240,155 185,320" />
            <polygon points="0,190 95,210 40,105" />
            <polygon points="40,105 170,85 95,210" />
            <line x1="170" y1="85" x2="240" y2="155" />
            <line x1="0" y1="260" x2="240" y2="235" />
          </g>
        </svg>

        {/* Top Branding + Nav */}
        <div className="relative z-10">
          <div
            className={`flex h-16 items-center px-4 ${
              isCompact ? 'justify-center' : 'justify-between'
            }`}
          >
            {!isCompact && <KloudspotLogo />}
            {isMobile ? (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="rounded-md p-1.5 text-white/80 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label={isCompact ? 'Expand sidebar' : 'Collapse sidebar'}
                className="rounded-md p-1.5 text-white/80 transition hover:bg-white/10 hover:text-white"
              >
                <Menu className="h-5 w-5" />
              </button>
            )}
          </div>

          <nav className="mt-4 space-y-1.5 px-3" aria-label="Main navigation">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={isMobile ? onCloseMobile : undefined}
                title={isCompact ? label : undefined}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition ${
                    isCompact ? 'justify-center' : ''
                  } ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'text-white/75 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-white"
                        aria-hidden="true"
                      />
                    )}
                    <Icon className="h-[18px] w-[18px] shrink-0" />
                    {!isCompact && <span>{label}</span>}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Bottom Logout */}
        <div className="relative z-10 p-3 pb-5">
          <button
            type="button"
            onClick={handleLogout}
            title={isCompact ? 'Logout' : undefined}
            className={`flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white ${
              isCompact ? 'justify-center' : ''
            }`}
          >
            <Power className="h-[18px] w-[18px] shrink-0" />
            {!isCompact && <span>Logout</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-56'
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent(false)}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-64 max-w-[80vw] shadow-xl">
            {sidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
