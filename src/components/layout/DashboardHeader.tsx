import type { ThemeMode } from '../../App';
import { FiHome, FiMoon, FiSun } from 'react-icons/fi';

interface DashboardHeaderProps {
  onReturnHome: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

function DashboardHeader({
  onReturnHome,
  theme,
  onToggleTheme,
}: DashboardHeaderProps) {
  const isLight = theme === 'light';

  return (
    <header
      className="border-b px-4 py-2.5 transition-colors duration-200 sm:px-6"
      style={{
        backgroundColor: 'var(--color-surface-panel)',
        borderColor: 'var(--color-border)',
      }}
    >
      <div
        className="mx-auto flex flex-wrap items-center justify-between gap-2.5"
        style={{ maxWidth: 'var(--dashboard-max-width)' }}
      >
        <div className="flex flex-col justify-center">
          <h1
            className="text-lg font-bold tracking-wide"
            style={{ color: 'var(--color-text)' }}
          >
            LET THERE BE MOORE{' '}
            <span style={{ color: 'var(--color-primary-text)' }}>
              LIGHT
            </span>
          </h1>

          <p
            className="text-xs"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            <span
              className="font-semibold"
              style={{ color: 'var(--color-primary-text)' }}
            >
              Simulation Dashboard ·{' '}
            </span>
            Adaptive Streetlight Control Simulator
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onReturnHome}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-(--color-surface-hover)"
            style={{
              backgroundColor: 'var(--color-surface-elevated)',
              borderColor: 'var(--color-border-strong)',
              color: 'var(--color-text)',
            }}
          >
            <FiHome
              size={14}
              aria-hidden="true"
              className="shrink-0"
              style={{ color: 'var(--color-text-secondary)' }}
            />
            <span>Title Screen</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${isLight ? 'dark' : 'light'} mode`}
            aria-pressed={isLight}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-(--color-surface-hover)"
            style={{
              backgroundColor: 'var(--color-surface-elevated)',
              borderColor: 'var(--color-border-strong)',
              color: 'var(--color-text)',
            }}
          >
            <span
              aria-hidden="true"
              className="inline-flex shrink-0"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              {isLight ? <FiSun size={14} /> : <FiMoon size={14} />}
            </span>
            <span>{isLight ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default DashboardHeader;
