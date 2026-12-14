import { useCallback, useEffect, useState } from 'react';
import { LockerProvider, useLocker } from './state/LockerContext';
import { deriveAlerts } from './state/lockerReducer';
import { useTheme } from './hooks/useTheme';
import { useNow } from './hooks/useNow';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { ReserveDrawer } from './components/ReserveDrawer';
import { KioskConsole } from './components/KioskConsole';
import { Toast } from './components/Toast';
import { NAV, isView, type View } from './components/nav';
import { BaysPage } from './pages/BaysPage';
import { ReservationsPage } from './pages/ReservationsPage';
import { EventsPage } from './pages/EventsPage';
import { AlertsPage } from './pages/AlertsPage';
import { SettingsPage } from './pages/SettingsPage';

/** Tiny hash router: #bays, #reservations, #events, #alerts, #console, #settings. */
function useHashView(): [View, (v: View) => void] {
  const read = (): View => {
    const h = window.location.hash.slice(1);
    return isView(h) ? h : 'bays';
  };
  const [view, setView] = useState<View>(read);
  useEffect(() => {
    const on = () => setView(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const go = useCallback((v: View) => {
    if (window.location.hash !== `#${v}`) window.location.hash = v;
    setView(v);
    window.scrollTo({ top: 0 });
  }, []);
  return [view, go];
}

function Shell() {
  const { state } = useLocker();
  const { theme, setTheme, toggle } = useTheme();
  const now = useNow(1000);
  const [view, setView] = useHashView();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const alerts = deriveAlerts(state, now).filter((a) => !a.acked).length;
  const navProps = { view, onNavigate: setView, theme, onToggleTheme: toggle, alerts };
  const openReserve = () => setDrawerOpen(true);

  return (
    <div className="flex min-h-dvh flex-col bg-bg text-text md:flex-row">
      <title>{`${NAV.find((n) => n.id === view)?.title ?? 'Bays'} · ByteBox`}</title>
      <Sidebar {...navProps} />
      <TopBar {...navProps} />

      <main className="flex min-w-0 flex-1 flex-col gap-4 px-4 pb-8 pt-4 md:gap-6 md:px-8 md:pb-10 md:pt-7">
        {view === 'bays' && <BaysPage now={now} onReserve={openReserve} onNavigate={setView} />}
        {view === 'reservations' && <ReservationsPage now={now} onReserve={openReserve} onNavigate={setView} />}
        {view === 'events' && <EventsPage now={now} />}
        {view === 'alerts' && <AlertsPage now={now} onNavigate={setView} />}
        {view === 'console' && <KioskConsole now={now} />}
        {view === 'settings' && <SettingsPage theme={theme} setTheme={setTheme} />}
      </main>

      {drawerOpen && <ReserveDrawer open onClose={() => setDrawerOpen(false)} />}
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <LockerProvider>
      <Shell />
    </LockerProvider>
  );
}
