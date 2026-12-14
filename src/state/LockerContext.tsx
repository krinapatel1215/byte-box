import { createContext, use, useEffect, useReducer, type ReactNode } from 'react';
import { createInitialState, lockerReducer, type LockerAction } from './lockerReducer';
import { DEFAULT_SETTINGS, type LockerState, type Settings } from './types';

const SETTINGS_KEY = 'bytebox-settings';
function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<Settings>) };
  } catch {
    /* storage blocked or bad JSON */
  }
  return DEFAULT_SETTINGS;
}

interface LockerCtx {
  state: LockerState;
  dispatch: React.Dispatch<LockerAction>;
}

const Ctx = createContext<LockerCtx | null>(null);

/**
 * Local, in-memory locker simulation. Swap this provider for one backed by
 * the Node.js API (fetch + a server-sent-events stream for live events)
 * without touching the components.
 */
export function LockerProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(lockerReducer, undefined, () => createInitialState(Date.now(), loadSettings()));

  // Settings are the only thing persisted (never OTPs or reservations).
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings));
    } catch {
      /* ignore */
    }
  }, [state.settings]);

  // 60-minute no-show auto-release.
  const r = state.reservation;
  useEffect(() => {
    if (!r || r.status !== 'awaiting_drop') return;
    const ms = r.expiresAt - Date.now();
    const id = window.setTimeout(() => dispatch({ type: 'RELEASE', reason: 'expired', now: Date.now() }), Math.max(0, ms));
    return () => window.clearTimeout(id);
  }, [r]);

  // A bay in PICKUP_COMPLETE resets to AVAILABLE shortly after.
  useEffect(() => {
    const done = state.bays.filter((b) => b.status === 'PICKUP_COMPLETE');
    if (!done.length) return;
    const ids = done.map((b) => window.setTimeout(() => dispatch({ type: 'RESET_BAY', bayId: b.id }), 8000));
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [state.bays]);

  // Toasts auto-dismiss.
  useEffect(() => {
    if (!state.toast) return;
    const id = window.setTimeout(() => dispatch({ type: 'DISMISS_TOAST' }), 6000);
    return () => window.clearTimeout(id);
  }, [state.toast]);

  // React 19: the context object itself can be rendered as a provider.
  return <Ctx value={{ state, dispatch }}>{children}</Ctx>;
}

export function useLocker(): LockerCtx {
  // React 19 `use` reads context (and can be called conditionally).
  const ctx = use(Ctx);
  if (!ctx) throw new Error('useLocker must be used inside <LockerProvider>');
  return ctx;
}
