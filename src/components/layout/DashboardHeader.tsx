import type { ThemeMode } from './LandingPage';

interface DashboardHeaderProps {
  onReset: () => void;
  onReturnHome: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

function DashboardHeader({
  onReset,
  onReturnHome,
  theme,
  onToggleTheme,
}: DashboardHeaderProps) {
  const isNight = theme === 'night';

  return (
    <header
      className={`border-b px-5 py-4 transition-colors duration-300 sm:px-8 ${
        isNight
          ? 'border-slate-800 bg-slate-900 text-slate-100'
          : 'border-slate-200 bg-white text-slate-900'
      }`}
    >
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3">
        <div>
          <p
            className={`text-xs font-medium uppercase tracking-wider ${
              isNight ? 'text-amber-400' : 'text-slate-400'
            }`}
          >
            Moore Light
          </p>

          <h1
            className={`mt-1 text-xl font-bold ${
              isNight ? 'text-white' : 'text-slate-900'
            }`}
          >
            Simulation Dashboard
          </h1>

          <p
            className={`mt-1 text-sm ${
              isNight ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            Adaptive Streetlight Control Simulator
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onReturnHome}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-semibold transition ${
              isNight
                ? 'border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-800'
                : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <span aria-hidden="true">←</span>
            Title Screen
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-semibold transition ${
              isNight
                ? 'border-amber-400/30 bg-amber-400/10 text-amber-200 hover:bg-amber-400/20'
                : 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
            }`}
          >
            <span aria-hidden="true">{isNight ? '🌙' : '☀️'}</span>
            {isNight ? 'Night' : 'Morning'}
          </button>

          <button
            type="button"
            onClick={onReset}
            className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
              isNight
                ? 'border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            Reset Simulation
          </button>
        </div>
      </div>
    </header>
  );
}

export default DashboardHeader;
