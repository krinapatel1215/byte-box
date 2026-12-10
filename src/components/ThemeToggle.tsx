import { useTheme, type Theme } from "../hooks/useTheme";

const OPTIONS: { value: Theme; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "system", label: "Auto" },
  { value: "dark", label: "Dark" },
];

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div
      role="radiogroup"
      aria-label="Colour theme"
      className="inline-flex rounded-full border border-slate-200 bg-white p-1 text-sm dark:border-slate-800 dark:bg-slate-900"
    >
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={theme === o.value}
          onClick={() => setTheme(o.value)}
          className="rounded-full px-3 py-1 text-slate-600 transition aria-checked:bg-brand-600 aria-checked:text-white dark:text-slate-300"
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
