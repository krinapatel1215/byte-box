import { cx } from '../lib/format';

interface Props {
  code: string;
  hidden?: boolean;
  tone: 'accent' | 'blue';
  size?: 'md' | 'lg';
  struck?: boolean;
  label: string;
}

/** Six OTP boxes. `label` is read by screen readers instead of the boxes. */
export function OtpDigits({ code, hidden, tone, size = 'md', struck, label }: Props) {
  const chars = hidden ? Array(6).fill('•') : code.split('');
  return (
    <div role="img" aria-label={hidden ? `${label}, hidden` : `${label}: ${code.split('').join(' ')}`} className="flex gap-1.5">
      {chars.map((c, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={cx(
            'flex flex-1 items-center justify-center rounded-[10px] bg-surface-2 font-mono font-bold',
            size === 'lg' ? 'h-13.5 text-[26px]' : 'h-12 text-2xl',
            tone === 'accent' ? 'text-accent-text' : 'text-blue',
            struck && 'line-through',
          )}
        >
          {c}
        </span>
      ))}
    </div>
  );
}
