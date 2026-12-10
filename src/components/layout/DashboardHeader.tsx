import type { ThemeMode } from '../../App';
import { FiMoon, FiSun } from 'react-icons/fi';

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
  const isLight = theme === 'light';

  return (
    <header
      className="border-b px-5 py-4 transition-colors duration-200 sm:px-8"
      style={{
        backgroundColor: 'var(--color-surface-panel)',
        borderColor: 'var(--color-border)',
      }}
    >
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3">
        <div className="flex min-h-21 flex-col justify-center">
          <h1
            className="mt-1 text-xl font-bold tracking-wide"
            style={{ color: 'var(--color-text)', textShadow: '0 0 1rem var(--shadow-gold)' }}
          >
            LET THERE BE MOORE{' '}
            <span style={{ color: 'var(--color-primary)' }}>
              LIGHT
            </span>
          </h1>

          <p
            className="mt-1 text-sm"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            <span className="font-semibold text-(--color-primary)">Simulation Dashboard - </span>
            Adaptive Streetlight Control Simulator
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onReturnHome}
            className="flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-semibold transition-all hover:brightness-110 active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--color-surface-elevated)',
              borderColor: 'var(--color-border-strong)',
              color: 'var(--color-text)',
            }}
          >
            <span aria-hidden="true">←</span>
            <span>Title Screen</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${isLight ? 'dark' : 'light'} mode`}
            aria-pressed={isLight}
            className="flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-semibold transition-all hover:brightness-110 active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--color-surface-elevated)',
              borderColor: 'var(--color-border-strong)',
              color: 'var(--color-text)',
            }}
          >
            <span aria-hidden="true">{isLight ? <FiSun /> : <FiMoon />}</span>
            <span>{isLight ? 'Light Mode' : 'Dark Mode'}</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            className="rounded-lg border px-4 py-2 text-sm font-semibold transition-all hover:brightness-110 active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--color-primary)',
              borderColor: 'var(--color-primary)',
              color: 'var(--color-text-inverse)',
            }}
          >
            Reset Simulation
          </button>
        </div>
      </div>
    </header>
  );
}

export default DashboardHeader;
