import { useEffect } from 'react';
import { useLocker } from '../state/LockerContext';
import { cx, mmss } from '../lib/format';

const KEYS = ['1', '2', '3', 'A', '4', '5', '6', 'B', '7', '8', '9', 'C', '*', '0', '#', 'D'];
const OLED_TONE = { info: 'text-[#9FE3FF]', ok: 'text-[#C6F432]', warn: 'text-[#FFC46B]', error: 'text-[#FF8A8A]' } as const;

/**
 * Simulates the shared console (4×4 keypad + 128×64 OLED) driven by the ESP32.
 * The device itself is always dark, whatever the app theme.
 * Physical keyboard works too: digits, Enter = #, Backspace/Escape = *.
 */
export function KioskConsole({ now }: { now: number }) {
  const { state, dispatch } = useLocker();
  const k = state.kiosk;
  const locked = !!k.lockedUntil && now < k.lockedUntil;
  const r = state.reservation;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      const map: Record<string, string> = { Enter: '#', Backspace: '*', Escape: '*' };
      const key = map[e.key] ?? (/^[0-9]$/.test(e.key) ? e.key : null);
      if (key) dispatch({ type: 'KEY', key, now: Date.now() });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dispatch]);

  const msg = locked
    ? { top: 'TOO MANY TRIES', mid: 'LOCKED', bottom: `WAIT ${mmss(k.lockedUntil! - now)}`, tone: 'error' as const }
    : k.message;

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-10">
      <section aria-label="Locker console" className="w-full max-w-[420px] shrink-0 rounded-[28px] border border-[#2C3138] bg-[#1A1D22] p-6 text-[#ECEEF2] shadow-[inset_0_1px_0_#2F343C,0_30px_60px_-20px_rgba(0,0,0,.5)]">
        <div className="mb-5 flex items-center justify-between">
          <span className="font-display text-base font-bold tracking-wide">BYTEBOX</span>
          <span className="flex items-center gap-1.5 text-[11px] text-[#A9B1BD]"><span className="h-[7px] w-[7px] rounded-full bg-[#2DD4BF]" />SECURE</span>
        </div>
        <div role="status" aria-live="assertive" aria-label="OLED display" className={cx('mb-5 flex h-[150px] flex-col justify-between rounded-[10px] border-[6px] border-[#0B0C0E] bg-black px-[18px] py-4 font-mono', OLED_TONE[msg.tone])}>
          <span className="text-[13px] tracking-[.08em]">{msg.top}</span>
          <span className="text-[30px] font-bold tracking-[.22em]">{msg.mid}</span>
          <span className="text-xs opacity-75">{msg.bottom}</span>
        </div>
        <div className="grid grid-cols-4 gap-2.5">
          {KEYS.map((key) => {
            const fn = /[A-D]/.test(key);
            return (
              <button
                key={key}
                type="button"
                disabled={locked}
                aria-label={key === '#' ? 'Enter' : key === '*' ? 'Clear' : `Key ${key}`}
                onClick={() => dispatch({ type: 'KEY', key, now: Date.now() })}
                className={cx(
                  'h-14.5 rounded-xl border border-[#343A43] font-mono text-xl font-bold shadow-[0_3px_0_#0B0C0E] transition-transform active:translate-y-0.5 disabled:opacity-50',
                  key === '#' ? 'bg-[#C6F432] text-[#0C0E12]' : fn ? 'bg-[#14171B] text-[#6B7380]' : 'bg-[#24282F] text-[#ECEEF2]',
                )}
              >
                {key}
              </button>
            );
          })}
        </div>
        {k.openBay && (
          <button
            type="button"
            onClick={() => dispatch({ type: 'CLOSE_LID', now: Date.now() })}
            className="mt-5 h-12 w-full rounded-xl border border-dashed border-[#3A424E] text-sm text-[#ECEEF2]"
          >
            Close lid on Bay {k.openBay.bayId} (reed switch)
          </button>
        )}
      </section>

      <div className="flex max-w-140 flex-col gap-4">
        <h1 className="m-0 font-display text-[28px] font-semibold tracking-tight md:text-[32px]">Locker console</h1>
        <p className="m-0 text-[15px] leading-relaxed text-muted">
          What the courier and you see at the locker. Type on the keypad or your keyboard (Enter = #, Backspace = *).
        </p>
        <div className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-4 text-sm">
          <span className="text-xs font-semibold tracking-wider text-faint">TRY IT</span>
          {!r && <span className="text-muted">Reserve a bay first — then come back with your drop OTP.</span>}
          {r?.status === 'awaiting_drop' && <span>Courier: enter <b className="font-mono text-accent-text">{r.dropOtp}</b> then <b>#</b>.</span>}
          {(r?.status === 'drop_open' || r?.status === 'pickup_open') && <span>Close the lid to finish — the bay locks itself.</span>}
          {r?.status === 'sealed' && <span>Owner: enter your pickup OTP (reveal it on the Bays page) then <b>#</b>.</span>}
          <span className="text-faint">3 wrong codes lock the keypad for 30 seconds. A used drop code says “already used”.</span>
        </div>
      </div>
    </div>
  );
}
