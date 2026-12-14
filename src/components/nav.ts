export type View = 'bays' | 'reservations' | 'events' | 'alerts' | 'console' | 'settings';

export const NAV: Array<{ id: View; label: string; title: string }> = [
  { id: 'bays', label: 'Bays', title: 'Bays' },
  { id: 'reservations', label: 'My reservations', title: 'My reservations' },
  { id: 'events', label: 'Delivery events', title: 'Delivery events' },
  { id: 'alerts', label: 'Alerts', title: 'Alerts' },
  { id: 'console', label: 'Locker console', title: 'Locker console' },
  { id: 'settings', label: 'Settings', title: 'Settings' },
];

export const isView = (v: string): v is View => NAV.some((n) => n.id === v);
