import React from 'react';
import { AppProvider, useApp, Route } from './store';
import { ModalHost } from './modals';
import { PatientProfile } from './profile';
import {
  LoginScreen, DashboardScreen, DirectoryScreen, RemindersScreen,
  ReportsScreen, SettingsScreen, SyncScreen,
} from './screens';
import {
  IconHome, IconUsers, IconBell, IconFile, IconSettings, IconCheck, IconAlert, IconWifiOff,
} from './ui';

const NAV: { route: Route; label: string; icon: React.ReactNode }[] = [
  { route: 'dashboard', label: 'Home', icon: <IconHome size={22} /> },
  { route: 'directory', label: 'Patients', icon: <IconUsers size={22} /> },
  { route: 'reminders', label: 'Reminders', icon: <IconBell size={22} /> },
  { route: 'reports', label: 'Reports', icon: <IconFile size={22} /> },
  { route: 'settings', label: 'Settings', icon: <IconSettings size={22} /> },
];

function Toasts() {
  const { toasts } = useApp();
  return (
    <div className="toast-stack">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.kind}`}>
          {t.kind === 'success' ? <IconCheck size={16} /> : t.kind === 'error' ? <IconAlert size={16} /> : <IconWifiOff size={16} />}
          <span>{t.msg}</span>
        </div>
      ))}
    </div>
  );
}

function Shell() {
  const { route, navigate, openModal } = useApp();

  if (route === 'login') {
    return (
      <div className="app-root">
        <LoginScreen />
        <ModalHost />
        <Toasts />
      </div>
    );
  }

  const active = route === 'profile' ? 'directory' : route;

  return (
    <div className="app-root">
      <div className="content">
        {route === 'dashboard' && <DashboardScreen />}
        {route === 'directory' && <DirectoryScreen />}
        {route === 'profile' && <PatientProfile />}
        {route === 'reminders' && <RemindersScreen />}
        {route === 'reports' && <ReportsScreen />}
        {route === 'settings' && <SettingsScreen />}
        {route === 'sync' && <SyncScreen />}
      </div>

      <button className="fab" onClick={() => openModal('addPatient')} aria-label="Add patient">
        <IconUsers size={22} />
      </button>

      <nav className="bottom-nav">
        {NAV.map((n) => (
          <button key={n.route} className={`nav-item ${active === n.route ? 'nav-on' : ''}`} onClick={() => navigate(n.route)}>
            <span className="nav-ic">{n.icon}</span>
            <span className="nav-label">{n.label}</span>
          </button>
        ))}
      </nav>

      <ModalHost />
      <Toasts />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
