import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import AlertsDrawer from '../alerts/AlertsDrawer';
import { SocketProvider, useSocket } from '../../context/SocketContext';

function AppShellInner() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const {
    socketStatus,
    alerts,
    unreadAlertsCount,
    isAlertsDrawerOpen,
    openAlertsDrawer,
    closeAlertsDrawer,
    disconnectSocket,
  } = useSocket();

  return (
    <div className="flex min-h-screen bg-[#F5F6F8]">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onBeforeLogout={disconnectSocket}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenAlerts={openAlertsDrawer}
          unreadAlertsCount={unreadAlertsCount}
          socketStatus={socketStatus}
        />

        <main className="flex-1 p-4 sm:p-6 lg:px-7 lg:py-6">
          <div className="mx-auto max-w-[1440px]">
            <Outlet />
          </div>
        </main>
      </div>

      <AlertsDrawer
        open={isAlertsDrawerOpen}
        onClose={closeAlertsDrawer}
        alerts={alerts}
      />
    </div>
  );
}

export default function AppShell() {
  return (
    <SocketProvider>
      <AppShellInner />
    </SocketProvider>
  );
}
