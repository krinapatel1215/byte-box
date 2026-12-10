import { ThemeToggle } from "./components/ThemeToggle";

export default function App() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col gap-8 px-4 py-6 sm:px-6">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img src="/favicon.svg" alt="" className="size-8" />
          <h1 className="text-xl font-semibold tracking-tight">ByteBox</h1>
        </div>
        <ThemeToggle />
      </header>

      <section
        aria-labelledby="welcome-heading"
        className="rounded-2xl border border-slate-200 bg-gradient-to-br from-indigo-50 to-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:from-indigo-500/10 dark:to-slate-900"
      >
        <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">Welcome</p>
        <h2 id="welcome-heading" className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
          Welcome to ByteBox
        </h2>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Your secure parcel locker. Track your deliveries and collect them with a one-time code.
        </p>
      </section>
    </div>
  );
}
