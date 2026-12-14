import type { BayStatus, EventTone } from '../state/types';

/** Label + Tailwind classes per bay state. Colors come from theme tokens. */
export const STATUS_META: Record<BayStatus, { label: string; text: string; chip: string; dot: string }> = {
  AVAILABLE: { label: 'Available', text: 'text-teal', chip: 'bg-teal-bg text-teal', dot: 'bg-teal' },
  RESERVED_DROP: { label: 'Reserved', text: 'text-amber', chip: 'bg-amber-bg text-amber', dot: 'bg-amber' },
  OCCUPIED_LOCKED: { label: 'Locked', text: 'text-blue', chip: 'bg-blue-bg text-blue', dot: 'bg-blue' },
  PICKUP_COMPLETE: { label: 'Resetting', text: 'text-muted', chip: 'bg-line text-muted', dot: 'bg-muted' },
  LID_OPEN: { label: 'Lid open', text: 'text-red', chip: 'bg-red-bg text-red', dot: 'bg-red' },
  OFFLINE: { label: 'Offline', text: 'text-muted', chip: 'bg-line text-muted', dot: 'bg-muted' },
};

export const TONE_DOT: Record<EventTone, string> = {
  teal: 'bg-teal',
  amber: 'bg-amber',
  blue: 'bg-blue',
  red: 'bg-red',
  muted: 'bg-muted',
};
