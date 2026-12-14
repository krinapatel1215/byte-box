import { DEFAULT_SETTINGS } from './types';
import type { Bay, EventTone, LockerAlert, LockerEvent, LockerState, Outcome, Partner, Place, Reservation, Settings } from './types';

const MIN = 60_000;
export const LID_ALERT_MS = 45_000; // 45-second lid-open buzzer
const MAX_TRIES = 3;
const LOCKOUT_MS = 30_000;

export type LockerAction =
  | { type: 'RESERVE'; place: Place; partner: Partner; label: string; dropOtp: string; pickupOtp: string; now: number }
  | { type: 'RELEASE'; reason: 'manual' | 'expired'; now: number }
  | { type: 'KEY'; key: string; now: number }
  | { type: 'CLOSE_LID'; now: number }
  | { type: 'SIMULATE_DROP'; now: number }
  | { type: 'SIMULATE_PICKUP'; now: number }
  | { type: 'RESET_BAY'; bayId: string }
  | { type: 'DISMISS_TOAST' }
  | { type: 'ACK_ALERT'; id: string }
  | { type: 'CLOSE_BAY_LID'; bayId: string; now: number }
  | { type: 'BAY_ONLINE'; bayId: string; now: number }
  | { type: 'SET_SETTINGS'; patch: Partial<Settings> }
  | { type: 'RESET_DEMO'; now: number };

let seq = 0;
const ev = (tone: EventTone, text: string, actor: string, at: number): LockerEvent => ({
  id: `e${at}-${seq++}`,
  tone,
  text,
  actor,
  at,
});

const idleKiosk = (): LockerState['kiosk'] => ({
  input: '',
  failedTries: 0,
  message: { top: 'ENTER OTP', mid: '______', bottom: '# ENTER   * CLEAR', tone: 'info' },
});

export function createInitialState(now = Date.now(), settings: Settings = DEFAULT_SETTINGS): LockerState {
  const free = (id: string): Bay => ({ id, status: 'AVAILABLE', title: 'Ready to reserve', sub: 'Idle', lidClosed: true });
  return {
    stationName: 'Office Bank A',
    settings,
    ackedAlerts: [],
    history: [
      { id: 'h3', bayId: '06', partner: 'Swiggy', label: 'Team snacks', createdAt: now - 26 * 60 * MIN, endedAt: now - 25 * 60 * MIN, outcome: 'picked_up' },
      { id: 'h2', bayId: '04', partner: 'Amazon', label: 'Phone charger', createdAt: now - 3 * 24 * 60 * MIN, endedAt: now - (3 * 24 * 60 - 60) * MIN, outcome: 'expired' },
      { id: 'h1', bayId: '01', partner: 'Zomato', label: 'Lunch', createdAt: now - 4 * 24 * 60 * MIN, endedAt: now - (4 * 24 * 60 - 35) * MIN, outcome: 'picked_up' },
      { id: 'h0', bayId: '09', partner: 'Blinkit', label: '', createdAt: now - 6 * 24 * 60 * MIN, endedAt: now - (6 * 24 * 60 - 5) * MIN, outcome: 'released' },
    ],
    reservation: null,
    toast: null,
    kiosk: idleKiosk(),
    bays: [
      free('01'),
      { id: '02', status: 'OCCUPIED_LOCKED', title: 'Swiggy · Rahul K.', sub: 'Dropped, awaiting pickup', lidClosed: true, since: now - 12 * MIN },
      free('03'),
      free('04'),
      { id: '05', status: 'LID_OPEN', title: 'Blinkit · Meera S.', sub: 'Close the lid — buzzer on', lidClosed: false, since: now - 20_000 },
      free('06'),
      { id: '07', status: 'PICKUP_COMPLETE', title: 'Picked up', sub: 'Session wiped', lidClosed: true, since: now - 2 * MIN },
      { id: '08', status: 'RESERVED_DROP', title: 'Amazon · Arjun P.', sub: 'Drop OTP issued', lidClosed: true, expiresAt: now + 58 * MIN },
      free('09'),
      { id: '10', status: 'OFFLINE', title: 'No heartbeat', sub: 'ESP32 not responding', lidClosed: true, since: now - 4 * MIN },
    ],
    events: [
      ev('red', 'Bay 05 lid open', 'Reed switch · buzzer active', now - 20_000),
      ev('blue', 'Bay 02 lid closed — auto-locked', 'Courier · Swiggy', now - 12 * MIN),
      ev('teal', 'Drop OTP accepted · Bay 02', 'Keypad · OTP burned', now - 12 * MIN - 40_000),
      ev('muted', 'Bay 07 pickup complete', 'Pickup OTP · session wiped', now - 2 * MIN),
    ].sort((a, b) => b.at - a.at),
  };
}

const updateBay = (bays: Bay[], id: string, patch: Partial<Bay>): Bay[] =>
  bays.map((b) => (b.id === id ? { ...b, ...patch } : b));

const pushEvent = (s: LockerState, e: LockerEvent): LockerEvent[] => [e, ...s.events].slice(0, 200);

const archive = (s: LockerState, r: Reservation, outcome: Outcome, now: number) =>
  [{ id: `r${r.createdAt}`, bayId: r.bayId, partner: r.partner, label: r.label, createdAt: r.createdAt, endedAt: now, outcome }, ...s.history].slice(0, 50);

/** Active alerts are derived from bay + keypad state; `ackedAlerts` only mutes them. */
export function deriveAlerts(s: LockerState, now: number): LockerAlert[] {
  const list: LockerAlert[] = [];
  for (const b of s.bays) {
    if (b.status === 'LID_OPEN') {
      const since = b.since ?? now;
      list.push({ id: `lid-${b.id}-${since}`, kind: 'lid_open', bayId: b.id, title: `Bay ${b.id} lid is open`, detail: `${b.title} · buzzer sounds after 45 s`, since, severity: now - since > LID_ALERT_MS ? 'high' : 'medium', acked: false });
    }
    if (b.status === 'OFFLINE') {
      const since = b.since ?? now;
      list.push({ id: `off-${b.id}-${since}`, kind: 'offline', bayId: b.id, title: `Bay ${b.id} is offline`, detail: 'No ESP32 heartbeat — bay taken out of the pool', since, severity: 'medium', acked: false });
    }
  }
  const k = s.kiosk;
  if (k.lockedUntil && now < k.lockedUntil) {
    list.push({ id: `lock-${k.lockedUntil}`, kind: 'lockout', title: 'Keypad locked', detail: '3 wrong codes in a row — possible guessing attempt', since: k.lockedUntil - LOCKOUT_MS, severity: 'high', acked: false });
  }
  return list.map((a) => ({ ...a, acked: s.ackedAlerts.includes(a.id) }));
}

function sealDrop(s: LockerState, now: number): LockerState {
  const r = s.reservation;
  if (!r) return s;
  return {
    ...s,
    reservation: { ...r, dropUsed: true, status: 'sealed', sealedAt: now },
    bays: updateBay(s.bays, r.bayId, {
      status: 'OCCUPIED_LOCKED',
      lidClosed: true,
      since: now,
      expiresAt: undefined,
      sub: 'Sealed · ready for pickup',
    }),
    events: pushEvent(s, ev('blue', `Bay ${r.bayId} lid closed — auto-locked`, `Courier · ${r.partner}`, now)),
    toast: s.settings.notifyDrop ? { tone: 'blue', title: `Sealed in Bay ${r.bayId}`, body: `Your ${r.partner} order is locked. Pickup OTP is now active.` } : s.toast,
    kiosk: { ...idleKiosk(), message: { top: 'LOCKED · OWNER NOTIFIED', mid: 'THANKS', bottom: 'DROP OTP BURNED', tone: 'ok' } },
  };
}

function completePickup(s: LockerState, now: number): LockerState {
  const r = s.reservation;
  if (!r) return s;
  return {
    ...s,
    reservation: null,
    history: archive(s, r, 'picked_up', now),
    bays: updateBay(s.bays, r.bayId, {
      status: 'PICKUP_COMPLETE',
      title: 'Picked up',
      sub: 'Session wiped',
      lidClosed: true,
      mine: false,
      since: now,
    }),
    events: pushEvent(s, ev('muted', `Bay ${r.bayId} pickup complete`, 'Pickup OTP · session wiped', now)),
    toast: { tone: 'teal', title: 'Enjoy your order', body: `Bay ${r.bayId} is wiped and back in the pool.` },
    kiosk: { ...idleKiosk(), message: { top: 'PICKUP COMPLETE', mid: 'BYE!', bottom: 'BAY RESETTING', tone: 'ok' } },
  };
}

export function lockerReducer(s: LockerState, a: LockerAction): LockerState {
  switch (a.type) {
    case 'RESERVE': {
      if (s.reservation) return s;
      const bay = s.bays.find((b) => b.id === '03' && b.status === 'AVAILABLE') ?? s.bays.find((b) => b.status === 'AVAILABLE');
      if (!bay) return { ...s, toast: { tone: 'amber', title: 'No free bays', body: 'All bays are busy. Try again in a few minutes.' } };
      const expiresAt = a.now + s.settings.holdMinutes * MIN;
      return {
        ...s,
        reservation: {
          bayId: bay.id,
          place: a.place,
          partner: a.partner,
          label: a.label,
          dropOtp: a.dropOtp,
          pickupOtp: a.pickupOtp,
          dropUsed: false,
          status: 'awaiting_drop',
          createdAt: a.now,
          expiresAt,
        },
        bays: updateBay(s.bays, bay.id, {
          status: 'RESERVED_DROP',
          title: `${a.partner} · You`,
          sub: 'Drop OTP issued',
          mine: true,
          expiresAt,
        }),
        events: pushEvent(s, ev('amber', `Bay ${bay.id} reserved`, 'You · web console', a.now)),
      };
    }

    case 'RELEASE': {
      const r = s.reservation;
      if (!r || r.status !== 'awaiting_drop') return s;
      return {
        ...s,
        reservation: null,
        history: archive(s, r, a.reason === 'expired' ? 'expired' : 'released', a.now),
        bays: updateBay(s.bays, r.bayId, { status: 'AVAILABLE', title: 'Ready to reserve', sub: 'Idle', mine: false, expiresAt: undefined }),
        events: pushEvent(
          s,
          ev('muted', `Bay ${r.bayId} released`, a.reason === 'expired' ? `Auto-release · ${s.settings.holdMinutes} min no-show` : 'You · web console', a.now),
        ),
        toast: a.reason === 'expired' && s.settings.notifyExpiry ? { tone: 'amber', title: 'Reservation expired', body: `No drop within ${s.settings.holdMinutes} min — Bay ${r.bayId} was released.` } : s.toast,
      };
    }

    case 'KEY': {
      const k = s.kiosk;
      if (k.lockedUntil && a.now < k.lockedUntil) return s;
      if (k.openBay) return s; // waiting for lid to close
      if (a.key === '*') return { ...s, kiosk: idleKiosk() };
      if (/^[0-9]$/.test(a.key)) {
        if (k.input.length >= 6) return s;
        const input = k.input + a.key;
        return {
          ...s,
          kiosk: { ...k, lockedUntil: undefined, input, message: { top: 'ENTER OTP', mid: '•'.repeat(input.length).padEnd(6, '_'), bottom: '# ENTER   * CLEAR', tone: 'info' } },
        };
      }
      if (a.key !== '#' && a.key !== 'D') return s;

      const code = k.input;
      const r = s.reservation;
      if (r && r.status === 'awaiting_drop' && code === r.dropOtp) {
        return {
          ...s,
          reservation: { ...r, dropUsed: true, status: 'drop_open' },
          bays: updateBay(s.bays, r.bayId, { lidClosed: false, sub: 'Courier placing item' }),
          events: pushEvent(s, ev('teal', `Drop OTP accepted · Bay ${r.bayId}`, 'Keypad · OTP burned', a.now)),
          kiosk: { input: '', failedTries: 0, openBay: { bayId: r.bayId, mode: 'drop' }, message: { top: 'DROP OK · OTP BURNED', mid: `BAY ${r.bayId}`, bottom: 'PLACE ITEM · CLOSE LID', tone: 'ok' } },
        };
      }
      if (r && r.status === 'sealed' && code === r.pickupOtp) {
        return {
          ...s,
          reservation: { ...r, status: 'pickup_open' },
          bays: updateBay(s.bays, r.bayId, { lidClosed: false, sub: 'Owner collecting' }),
          events: pushEvent(s, ev('teal', `Pickup OTP accepted · Bay ${r.bayId}`, 'Keypad · owner', a.now)),
          kiosk: { input: '', failedTries: 0, openBay: { bayId: r.bayId, mode: 'pickup' }, message: { top: 'PICKUP OK', mid: `BAY ${r.bayId}`, bottom: 'TAKE ITEM · CLOSE LID', tone: 'ok' } },
        };
      }
      const burned = r && r.dropUsed && code === r.dropOtp;
      const tries = k.failedTries + 1;
      if (tries >= MAX_TRIES) {
        return {
          ...s,
          events: pushEvent(s, ev('red', 'Keypad locked after 3 wrong codes', 'Console · 30 s cooldown', a.now)),
          toast: s.settings.notifyLockout ? { tone: 'amber', title: 'Keypad locked', body: 'Three wrong codes in a row. The console is paused for 30 seconds.' } : s.toast,
          kiosk: { input: '', failedTries: 0, lockedUntil: a.now + LOCKOUT_MS, message: { top: 'TOO MANY TRIES', mid: 'LOCKED', bottom: 'WAIT 30 SECONDS', tone: 'error' } },
        };
      }
      return {
        ...s,
        kiosk: {
          input: '',
          failedTries: tries,
          message: { top: burned ? 'CODE ALREADY USED' : 'INVALID CODE', mid: 'RETRY', bottom: `${MAX_TRIES - tries} TRIES LEFT`, tone: 'warn' },
        },
      };
    }

    case 'CLOSE_LID': {
      const open = s.kiosk.openBay;
      if (!open) return s;
      return open.mode === 'drop' ? sealDrop(s, a.now) : completePickup(s, a.now);
    }

    case 'SIMULATE_DROP': {
      const r = s.reservation;
      if (!r || r.status !== 'awaiting_drop') return s;
      const withEvent = { ...s, events: pushEvent(s, ev('teal', `Drop OTP accepted · Bay ${r.bayId}`, 'Keypad · OTP burned', a.now)) };
      return sealDrop(withEvent, a.now);
    }

    case 'SIMULATE_PICKUP': {
      const r = s.reservation;
      if (!r || r.status !== 'sealed') return s;
      return completePickup(s, a.now);
    }

    case 'RESET_BAY':
      return {
        ...s,
        bays: updateBay(s.bays, a.bayId, { status: 'AVAILABLE', title: 'Ready to reserve', sub: 'Idle', since: undefined, lidClosed: true }),
      };

    case 'DISMISS_TOAST':
      return { ...s, toast: null };

    case 'ACK_ALERT':
      return s.ackedAlerts.includes(a.id) ? s : { ...s, ackedAlerts: [...s.ackedAlerts, a.id] };

    case 'CLOSE_BAY_LID': {
      const b = s.bays.find((x) => x.id === a.bayId);
      if (!b || b.status !== 'LID_OPEN') return s;
      return {
        ...s,
        bays: updateBay(s.bays, a.bayId, { status: 'OCCUPIED_LOCKED', lidClosed: true, since: a.now, sub: 'Dropped, awaiting pickup' }),
        events: pushEvent(s, ev('blue', `Bay ${a.bayId} lid closed — auto-locked`, 'Reed switch · alert cleared', a.now)),
      };
    }

    case 'BAY_ONLINE': {
      const b = s.bays.find((x) => x.id === a.bayId);
      if (!b || b.status !== 'OFFLINE') return s;
      return {
        ...s,
        bays: updateBay(s.bays, a.bayId, { status: 'AVAILABLE', title: 'Ready to reserve', sub: 'Idle', since: undefined, lidClosed: true }),
        events: pushEvent(s, ev('teal', `Bay ${a.bayId} back online`, 'ESP32 heartbeat restored', a.now)),
      };
    }

    case 'SET_SETTINGS':
      return { ...s, settings: { ...s.settings, ...a.patch } };

    case 'RESET_DEMO':
      return createInitialState(a.now, s.settings);
  }
}
