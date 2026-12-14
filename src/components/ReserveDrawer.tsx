import { useActionState, useEffect, useRef } from 'react';
import { useLocker } from '../state/LockerContext';
import type { Partner, Place } from '../state/types';
import { generateOtpPair } from '../lib/otp';
import { CloseIcon, ShareIcon } from './Icons';
import { OtpDigits } from './OtpDigits';
import { cx } from '../lib/format';

const PLACES: Array<{ id: Place; label: string; sub: string }> = [
  { id: 'office', label: 'Office', sub: 'Bank A · Floor 3' },
  { id: 'home', label: 'Home', sub: 'Doorstep unit' },
];
const PARTNERS: Partner[] = ['Swiggy', 'Zomato', 'Amazon', 'Blinkit', 'Other'];

type FormState = { step: 'form' | 'issued'; error?: string };

interface Props {
  open: boolean;
  onClose: () => void;
}

/**
 * Reserve flow (side panel on desktop, full-screen sheet below 820px).
 * Uses React 19 `useActionState` + a <form action>, so swapping the fake
 * delay for `await api.createReservation(formData)` is a one-line change.
 */
export function ReserveDrawer({ open, onClose }: Props) {
  const { state, dispatch } = useLocker();
  const firstFieldRef = useRef<HTMLInputElement>(null);

  const [form, submit, isPending] = useActionState<FormState, FormData>(async (_prev, fd) => {
    const place = fd.get('place') as Place | null;
    const partner = fd.get('partner') as Partner | null;
    const label = String(fd.get('label') ?? '').trim().slice(0, 60);
    if (!place || !partner) return { step: 'form', error: 'Choose where and who is delivering.' };
    if (!state.bays.some((b) => b.status === 'AVAILABLE')) return { step: 'form', error: 'No free bays right now.' };

    await new Promise((res) => setTimeout(res, 450)); // stand-in for the API call
    dispatch({ type: 'RESERVE', place, partner, label, ...generateOtpPair(), now: Date.now() });
    return { step: 'issued' };
  }, { step: 'form' });

  useEffect(() => {
    if (open) firstFieldRef.current?.focus();
  }, [open]);

  if (!open) return null;
  const r = state.reservation;
  const issued = form.step === 'issued' && r;
  const freeBay = state.bays.find((b) => b.id === '03' && b.status === 'AVAILABLE') ?? state.bays.find((b) => b.status === 'AVAILABLE');

  const shareDrop = async () => {
    if (!r) return;
    const text = `ByteBox drop code for ${state.stationName}, Bay ${r.bayId}: ${r.dropOtp} (single use)`;
    try {
      if (navigator.share) await navigator.share({ title: 'ByteBox drop code', text });
      else await navigator.clipboard.writeText(r.dropOtp);
    } catch { /* cancelled or blocked */ }
  };

  return (
    <div className="fixed inset-0 z-30 flex justify-end bg-overlay" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reserve-title"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.key === 'Escape' && onClose()}
        className="bb-scroll bb-slide flex h-full w-full flex-col gap-5 overflow-y-auto border-l border-line-2 bg-drawer p-6 md:w-[460px]"
      >
        <div className="flex items-center justify-between">
          <span className="text-[13px] text-faint">Step {issued ? 2 : 1} of 2</span>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-11 w-11 items-center justify-center rounded-[11px] border border-line-2">
            <CloseIcon size={16} />
          </button>
        </div>

        {!issued ? (
          <form action={submit} className="flex flex-1 flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <h2 id="reserve-title" className="m-0 font-display text-[28px] font-semibold tracking-tight">Reserve a bay</h2>
              <p className="m-0 text-sm leading-relaxed text-muted">We hold an empty bay and issue two codes: one for the courier, one only for you.</p>
            </div>

            <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
              <legend className="mb-2 text-xs font-semibold tracking-wider text-faint">WHERE</legend>
              <div className="grid grid-cols-2 gap-2.5">
                {PLACES.map((p, i) => (
                  <label key={p.id} className="relative flex cursor-pointer flex-col gap-1 rounded-[14px] border-[1.5px] border-line-2 bg-surface p-3.5 has-[:checked]:border-accent-line has-[:checked]:bg-accent-bg has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent-line">
                    <input ref={i === 0 ? firstFieldRef : undefined} type="radio" name="place" value={p.id} defaultChecked={p.id === state.settings.defaultPlace} className="sr-only" />
                    <span className="text-[15px] font-semibold">{p.label}</span>
                    <span className="text-xs text-muted">{p.sub}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
              <legend className="mb-2 text-xs font-semibold tracking-wider text-faint">DELIVERY FROM</legend>
              <div className="flex flex-wrap gap-2">
                {PARTNERS.map((p) => (
                  <label key={p} className="flex h-10 cursor-pointer items-center rounded-full border border-line-2 px-3.5 text-sm has-[:checked]:border-text has-[:checked]:bg-text has-[:checked]:text-bg has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent-line">
                    <input type="radio" name="partner" value={p} defaultChecked={p === state.settings.defaultPartner} className="sr-only" />
                    {p}
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="flex flex-col gap-2">
              <label htmlFor="label" className="text-xs font-semibold tracking-wider text-faint">LABEL (OPTIONAL)</label>
              <input id="label" name="label" maxLength={60} placeholder="e.g. Lunch — paneer bowl" className="h-12 rounded-xl border border-line-2 bg-surface px-3.5 text-[15px] text-text placeholder:text-faint" />
            </div>

            {freeBay && (
              <div className="flex items-center gap-3.5 rounded-[14px] border border-line bg-surface p-3.5">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-bg font-mono font-bold text-teal">{freeBay.id}</span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-[15px] font-semibold">Bay {freeBay.id} is free</span>
                  <span className="text-xs text-muted">Held {state.settings.holdMinutes} min, then auto-released</span>
                </span>
              </div>
            )}

            {form.error && <p role="alert" className="m-0 text-sm text-danger">{form.error}</p>}

            <button
              type="submit"
              disabled={isPending || !!state.reservation}
              className="mt-auto h-[54px] rounded-[14px] bg-accent text-base font-semibold text-on-accent transition-opacity disabled:opacity-60"
            >
              {state.reservation ? 'You already have an active bay' : isPending ? 'Generating codes…' : 'Generate dual OTP'}
            </button>
          </form>
        ) : (
          <div className="flex flex-1 flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <span className="text-[13px] font-medium text-amber">Bay {r.bayId} reserved · {r.partner}</span>
              <h2 id="reserve-title" className="m-0 font-display text-[28px] font-semibold tracking-tight">Two codes, two jobs</h2>
            </div>
            <div className="flex flex-col gap-3 rounded-2xl border border-line-3 bg-surface p-4">
              <span className="text-xs font-semibold tracking-wider text-muted">CODE A · DROP OTP — share with courier</span>
              <OtpDigits code={r.dropOtp} tone="accent" size="lg" label="Drop OTP" />
              <span className="text-[13px] text-muted">Opens Bay {r.bayId} once, then it is burned.</span>
              <button type="button" onClick={shareDrop} className="flex h-11 items-center justify-center gap-2 rounded-[11px] bg-accent text-sm font-semibold text-on-accent">
                <ShareIcon size={16} />Share with courier
              </button>
            </div>
            <div className={cx('flex flex-col gap-2 rounded-2xl border border-line bg-surface p-4')}>
              <span className="text-xs font-semibold tracking-wider text-muted">CODE B · PICKUP OTP — private</span>
              <span className="text-sm leading-relaxed">Hidden on your reservation card. It works only after the courier closes the lid.</span>
            </div>
            <button type="button" onClick={onClose} className="mt-auto h-[54px] rounded-[14px] border border-line-2 text-[15px]">
              Done — alert me on drop
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
