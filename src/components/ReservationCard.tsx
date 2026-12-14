import { useState } from 'react';
import { useLocker } from '../state/LockerContext';
import { OtpDigits } from './OtpDigits';
import { CopyIcon, EyeIcon, EyeOffIcon, KeypadIcon, ShareIcon } from './Icons';
import { clock, cx, mmss } from '../lib/format';

interface Props {
  now: number;
  onReserve: () => void;
  onOpenConsole: () => void;
}

const btnGhost = 'h-11 rounded-[11px] border border-line-2 px-4 text-sm text-text transition-colors hover:bg-surface-2';
const btnDemo = 'h-11 rounded-[11px] border border-dashed border-dash px-4 text-[13px] text-muted transition-colors hover:text-text';

export function ReservationCard({ now, onReserve, onOpenConsole }: Props) {
  const { state, dispatch } = useLocker();
  const r = state.reservation;
  const [reveal, setReveal] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!r) {
    return (
      <section aria-label="Your reservation" className="flex flex-col items-start gap-3 rounded-[18px] border border-dashed border-line-3 p-6">
        <h2 className="m-0 font-display text-lg font-semibold">No active reservation</h2>
        <p className="m-0 text-sm leading-relaxed text-muted">
          Reserve a bay before you order. You get a drop code for the courier and a private pickup code.
        </p>
        <button type="button" onClick={onReserve} className={btnGhost}>Reserve a bay</button>
      </section>
    );
  }

  const sealed = r.status === 'sealed' || r.status === 'pickup_open';
  const waiting = r.status === 'awaiting_drop';
  const left = r.expiresAt - now;
  const chip =
    r.status === 'awaiting_drop' ? { t: 'Awaiting drop', c: 'bg-amber-bg text-amber' }
    : r.status === 'drop_open' ? { t: 'Courier at locker', c: 'bg-teal-bg text-teal' }
    : r.status === 'sealed' ? { t: 'Sealed & locked', c: 'bg-blue-bg text-blue' }
    : { t: 'Lid open · pickup', c: 'bg-teal-bg text-teal' };

  const shareText = `ByteBox drop code for ${state.stationName}, Bay ${r.bayId}: ${r.dropOtp} (single use)`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(r.dropOtp);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked */
    }
  };
  const share = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: 'ByteBox drop code', text: shareText }); } catch { /* cancelled */ }
    } else {
      await copy();
    }
  };

  return (
    <section
      aria-label="Your reservation"
      className={cx('flex flex-col gap-4 rounded-[18px] border bg-surface p-5', sealed ? 'border-blue-line' : 'border-line-3')}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="text-xs text-faint">Your reservation</span>
          <h2 className="m-0 font-display text-xl font-semibold">Bay {r.bayId} · {r.partner}</h2>
          {r.label && <span className="text-xs text-muted">{r.label}</span>}
        </div>
        <span className={cx('shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide', chip.c)}>{chip.t}</span>
      </div>

      {/* Code A — drop */}
      <div className={cx('flex flex-col gap-2.5 rounded-[14px] border border-line bg-bg p-4', r.dropUsed && 'opacity-50')}>
        <div className="flex justify-between text-xs">
          <span className="font-semibold tracking-wider text-muted">CODE A · DROP OTP</span>
          <span className="text-faint">{r.dropUsed ? 'Used · burned' : 'Share with courier'}</span>
        </div>
        <OtpDigits code={r.dropOtp} tone="accent" struck={r.dropUsed} label="Drop OTP" />
        {waiting && (
          <div className="flex gap-2">
            <button type="button" onClick={copy} className="flex h-10 flex-1 items-center justify-center gap-2 rounded-[10px] border border-line-2 text-[13px] hover:bg-surface-2">
              <CopyIcon size={15} />{copied ? 'Copied' : 'Copy'}
            </button>
            <button type="button" onClick={share} className="flex h-10 flex-1 items-center justify-center gap-2 rounded-[10px] border border-line-2 text-[13px] hover:bg-surface-2">
              <ShareIcon size={15} />Share to courier
            </button>
          </div>
        )}
      </div>

      {/* Code B — pickup */}
      <div className={cx('flex flex-col gap-2.5 rounded-[14px] border bg-bg p-4', sealed ? 'border-blue-line' : 'border-line')}>
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold tracking-wider text-muted">CODE B · PICKUP OTP</span>
          <button
            type="button"
            onClick={() => setReveal((v) => !v)}
            aria-pressed={reveal}
            className="flex h-[30px] items-center gap-1.5 rounded-lg border border-line-2 bg-surface-2 px-2.5 text-xs"
          >
            {reveal ? <EyeOffIcon size={14} /> : <EyeIcon size={14} />}
            {reveal ? 'Hide' : 'Reveal'}
          </button>
        </div>
        <OtpDigits code={r.pickupOtp} hidden={!reveal} tone="blue" label="Pickup OTP" />
        <span className="text-xs text-faint">
          {sealed ? 'Active now · enter it on the locker keypad' : 'Private to you · activates after the lid locks'}
        </span>
      </div>

      {waiting && (
        <>
          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-xs text-muted">
              <span>Auto-release if no drop</span>
              <span className="font-mono text-amber">{mmss(left)}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-label="Time left on hold" aria-valuemin={0} aria-valuemax={Math.round((r.expiresAt - r.createdAt) / 60000)} aria-valuenow={Math.round(left / 60000)}>
              <div className="h-full rounded-full bg-amber transition-[width] duration-1000" style={{ width: `${Math.max(0, (left / (r.expiresAt - r.createdAt)) * 100)}%` }} />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => dispatch({ type: 'RELEASE', reason: 'manual', now: Date.now() })} className="h-11 flex-[1_1_120px] rounded-[11px] border border-danger-line text-sm text-danger">
              Release bay
            </button>
            <button type="button" onClick={() => dispatch({ type: 'SIMULATE_DROP', now: Date.now() })} className={cx(btnDemo, 'flex-[1_1_160px]')}>
              Demo: courier drops
            </button>
          </div>
        </>
      )}

      {r.status === 'drop_open' && (
        <p className="m-0 rounded-[14px] bg-teal-bg px-4 py-3.5 text-sm text-text">
          The courier opened Bay {r.bayId}. It locks itself as soon as the lid closes.
        </p>
      )}

      {sealed && (
        <>
          <div className="flex flex-col gap-1 rounded-[14px] bg-blue-bg px-4 py-3.5">
            <span className="text-sm font-semibold">Sealed at {r.sealedAt ? clock(r.sealedAt) : '—'} · go to the locker</span>
            <span className="text-[13px] text-blue-soft">Enter the pickup OTP on the keypad, take your order, close the lid.</span>
          </div>
          {r.status === 'sealed' && (
            <button type="button" onClick={() => dispatch({ type: 'SIMULATE_PICKUP', now: Date.now() })} className={btnDemo}>
              Demo: I picked it up
            </button>
          )}
        </>
      )}

      <button type="button" onClick={onOpenConsole} className="flex h-11 items-center justify-center gap-2 rounded-[11px] text-sm font-medium text-accent-text hover:underline">
        <KeypadIcon size={16} />Open locker console
      </button>
    </section>
  );
}
