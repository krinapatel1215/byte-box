/** Mirrors the NoWayOS Rust state machine, plus two UI-only states. */
export type BayStatus =
  | 'AVAILABLE'
  | 'RESERVED_DROP'
  | 'OCCUPIED_LOCKED'
  | 'PICKUP_COMPLETE'
  /** UI-only: lid reported open by the reed switch while a session is active. */
  | 'LID_OPEN'
  /** UI-only: no ESP32 heartbeat. */
  | 'OFFLINE';

export type Place = 'office' | 'home';
export type Partner = 'Swiggy' | 'Zomato' | 'Amazon' | 'Blinkit' | 'Other';

export interface Bay {
  id: string; // "01".."10"
  status: BayStatus;
  /** Who / what is in the bay, e.g. "Swiggy · Rahul K." */
  title: string;
  sub: string;
  lidClosed: boolean;
  /** Epoch ms used for timers (drop time, lid opened, last heartbeat …). */
  since?: number;
  /** Epoch ms when a reservation hold expires. */
  expiresAt?: number;
  /** True for the signed-in user's own reservation. */
  mine?: boolean;
}

export type ReservationStatus = 'awaiting_drop' | 'drop_open' | 'sealed' | 'pickup_open';

export interface Reservation {
  bayId: string;
  place: Place;
  partner: Partner;
  label: string;
  /**
   * Demo only. In production the browser never holds the drop/pickup OTP
   * hashes — the API returns the plain codes once, over an authenticated
   * session, and the server stores only hashes (see openapi.yaml).
   */
  dropOtp: string;
  pickupOtp: string;
  dropUsed: boolean;
  status: ReservationStatus;
  createdAt: number;
  expiresAt: number;
  sealedAt?: number;
}

export type EventTone = 'teal' | 'amber' | 'blue' | 'red' | 'muted';

export interface LockerEvent {
  id: string;
  tone: EventTone;
  text: string;
  actor: string;
  at: number;
}

export interface KioskState {
  input: string;
  message: { top: string; mid: string; bottom: string; tone: 'info' | 'ok' | 'warn' | 'error' };
  failedTries: number;
  lockedUntil?: number;
  /** Bay the console has just opened, waiting for the lid to close. */
  openBay?: { bayId: string; mode: 'drop' | 'pickup' };
}

export type Outcome = 'picked_up' | 'released' | 'expired';

export interface PastReservation {
  id: string;
  bayId: string;
  partner: Partner;
  label: string;
  createdAt: number;
  endedAt: number;
  outcome: Outcome;
}

export interface Settings {
  notifyDrop: boolean;
  notifyExpiry: boolean;
  notifyLockout: boolean;
  holdMinutes: 30 | 60 | 90;
  defaultPartner: Partner;
  defaultPlace: Place;
}

export const DEFAULT_SETTINGS: Settings = {
  notifyDrop: true,
  notifyExpiry: true,
  notifyLockout: true,
  holdMinutes: 60,
  defaultPartner: 'Zomato',
  defaultPlace: 'office',
};

export interface LockerAlert {
  id: string;
  kind: 'lid_open' | 'offline' | 'lockout';
  bayId?: string;
  title: string;
  detail: string;
  since: number;
  severity: 'high' | 'medium';
  acked: boolean;
}

export interface LockerState {
  stationName: string;
  history: PastReservation[];
  settings: Settings;
  ackedAlerts: string[];
  bays: Bay[];
  reservation: Reservation | null;
  events: LockerEvent[];
  kiosk: KioskState;
  toast: { title: string; body: string; tone: 'blue' | 'teal' | 'amber' } | null;
}
