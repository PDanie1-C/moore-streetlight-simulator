import { useEffect, useRef, useState } from 'react';

export type ThemeMode = 'night' | 'morning';

interface LandingPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onLaunch: () => void;
}

const LAMP_POSITIONS = [8, 22, 36, 50, 64, 78, 92];
const ZONE_STEP = 14;
const DRIVE_DURATION_MS = 1100;

const STARS = [
  { left: '6%', top: '12%', size: 2, delay: '0s' },
  { left: '14%', top: '26%', size: 1.5, delay: '0.8s' },
  { left: '22%', top: '9%', size: 2.5, delay: '1.4s' },
  { left: '31%', top: '20%', size: 1.5, delay: '0.4s' },
  { left: '42%', top: '11%', size: 2, delay: '1.9s' },
  { left: '53%', top: '17%', size: 1.5, delay: '0.6s' },
  { left: '64%', top: '8%', size: 2.5, delay: '1.2s' },
  { left: '72%', top: '24%', size: 2, delay: '0.3s' },
  { left: '81%', top: '13%', size: 1.5, delay: '1.7s' },
  { left: '91%', top: '19%', size: 2, delay: '0.9s' },
  { left: '18%', top: '38%', size: 1.5, delay: '1.5s' },
  { left: '77%', top: '35%', size: 1.5, delay: '0.5s' },
];

function SunIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

function MoonIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

function LandingPage({ theme, onToggleTheme, onLaunch }: LandingPageProps) {
  const [isLaunching, setIsLaunching] = useState(false);
  const [carX, setCarX] = useState(6);
  const [curtainProgress, setCurtainProgress] = useState(0);
  const rafRef = useRef<number | null>(null);

  const isNight = theme === 'night';

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handleLaunch = () => {
    if (isLaunching) return;
    setIsLaunching(true);

    const startTime = performance.now();

    const tick = (now: number) => {
      const raw = Math.min(1, (now - startTime) / DRIVE_DURATION_MS);
      // Smooth acceleration curve so the car launches naturally and speeds off right.
      const eased =
        raw < 0.45
          ? 2.2 * raw * raw
          : 1 - Math.pow(1 - raw, 2.2) * 0.82;
      const clampedEased = Math.min(1, Math.max(0, eased));

      setCarX(6 + clampedEased * 108);

      if (raw >= 0.72) {
        setCurtainProgress(Math.min(1, (raw - 0.72) / 0.28));
      }

      if (raw < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        onLaunch();
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  return (
    <div
      className={`relative flex min-h-screen flex-col justify-between overflow-hidden transition-colors duration-700 ${
        isNight
          ? 'bg-gradient-to-b from-slate-950 via-[#0d1630] to-[#16223d] text-slate-100'
          : 'bg-gradient-to-b from-sky-200 via-sky-100 to-amber-50 text-slate-900'
      }`}
    >
      {/* Sky celestial accents */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {isNight ? (
          <>
            {STARS.map((star, index) => (
              <span
                key={index}
                className="landing-star absolute rounded-full bg-amber-100"
                style={{
                  left: star.left,
                  top: star.top,
                  width: `${star.size}px`,
                  height: `${star.size}px`,
                  animationDelay: star.delay,
                }}
              />
            ))}
            <div className="absolute right-[12%] top-20 h-20 w-20 rounded-full bg-amber-200/15 blur-2xl" />
            <div className="absolute right-[13%] top-22 flex h-12 w-12 items-center justify-center rounded-full border border-amber-200/20 bg-amber-100/10 text-amber-200 shadow-[0_0_40px_rgba(253,224,71,0.22)]">
              <MoonIcon className="h-6 w-6" />
            </div>
          </>
        ) : (
          <>
            <div className="absolute right-[10%] top-16 h-28 w-28 rounded-full bg-amber-300/45 blur-2xl" />
            <div className="absolute right-[12%] top-20 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-amber-400 text-amber-900 shadow-[0_0_50px_rgba(251,191,36,0.65)]">
              <SunIcon className="h-7 w-7" />
            </div>
            <div className="absolute left-[10%] top-24 h-8 w-28 rounded-full bg-white/70 blur-[2px]" />
            <div className="absolute left-[64%] top-32 h-7 w-24 rounded-full bg-white/60 blur-[2px]" />
          </>
        )}
      </div>

      {/* Top Header */}
      <header className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-10">
        <div
          className={`inline-flex items-center gap-2.5 rounded-full border px-4 py-1.5 text-xs font-semibold tracking-wide backdrop-blur-sm transition-colors duration-500 ${
            isNight
              ? 'border-amber-400/25 bg-slate-900/70 text-amber-200'
              : 'border-sky-300/80 bg-white/80 text-slate-700 shadow-sm'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              isNight
                ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]'
                : 'bg-amber-500'
            }`}
          />
          Group 6 - Automata and Language Theory
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          disabled={isLaunching}
          aria-label={`Switch to ${isNight ? 'Morning (Light Mode)' : 'Night (Dark Mode)'}`}
          className={`inline-flex items-center gap-2.5 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-60 ${
            isNight
              ? 'border-slate-700 bg-slate-900/80 text-amber-200 hover:border-amber-400/50 hover:bg-slate-800'
              : 'border-amber-300 bg-white/90 text-slate-800 shadow-sm hover:bg-amber-50'
          }`}
        >
          {isNight ? (
            <>
              <MoonIcon className="h-4 w-4 text-amber-300" />
              <span>Night Mode</span>
              <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-400">
                Switch to Morning
              </span>
            </>
          ) : (
            <>
              <SunIcon className="h-4 w-4 text-amber-500" />
              <span>Morning Mode</span>
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-800">
                Switch to Night
              </span>
            </>
          )}
        </button>
      </header>

      {/* Center Hero */}
      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-5 py-6 text-center sm:px-8">
        <span
          className={`mb-4 inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[11px] font-semibold uppercase tracking-widest transition-colors duration-500 ${
            isNight
              ? 'bg-amber-400/10 text-amber-300 ring-1 ring-amber-400/25'
              : 'bg-white/80 text-sky-800 ring-1 ring-sky-300/80'
          }`}
        >
          {isNight
            ? 'Night Preview · Advance Illumination Active'
            : 'Morning Preview · q1 Daytime Override (Lights Off)'}
        </span>

        <h1
          className={`text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl ${
            isNight
              ? 'text-white drop-shadow-[0_0_30px_rgba(251,191,36,0.22)]'
              : 'text-slate-900'
          }`}
        >
          Let There Be{' '}
          <span
            className={
              isNight
                ? 'bg-gradient-to-r from-amber-200 via-amber-400 to-yellow-300 bg-clip-text text-transparent'
                : 'text-amber-600'
            }
          >
            Moore Light
          </span>
        </h1>

        <p
          className={`mt-4 max-w-2xl text-sm leading-relaxed sm:text-base lg:text-lg ${
            isNight ? 'text-slate-300' : 'text-slate-600'
          }`}
        >
          Moore Machine-Based Adaptive Streetlight Control with Ambient Light
          Sensing and Vehicle Detection
        </p>

        <div className="mt-8 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={handleLaunch}
            disabled={isLaunching}
            className={`group inline-flex items-center gap-3 rounded-xl px-7 py-3.5 text-sm font-bold tracking-wide transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-75 sm:text-base ${
              isNight
                ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 shadow-[0_0_28px_rgba(251,191,36,0.45)] hover:scale-[1.02] hover:shadow-[0_0_38px_rgba(251,191,36,0.65)] focus:ring-offset-slate-950'
                : 'bg-slate-900 text-white shadow-lg hover:scale-[1.02] hover:bg-slate-800 focus:ring-offset-sky-100'
            }`}
          >
            <span>{isLaunching ? 'Launching Simulator…' : 'Launch Simulation'}</span>
            <span
              className={`inline-block transition-transform duration-300 ${
                isLaunching ? 'translate-x-2' : 'group-hover:translate-x-1'
              }`}
            >
              →
            </span>
          </button>

          <p
            className={`text-xs ${
              isNight ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            Click the button, the car, or the road below to enter the dashboard
          </p>
        </div>
      </main>

      {/* Interactive Horizontal Road Scene */}
      <section
        onClick={handleLaunch}
        role="button"
        tabIndex={0}
        aria-label="Launch Simulation road preview"
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            handleLaunch();
          }
        }}
        className={`relative z-10 w-full select-none ${
          isLaunching ? 'cursor-default' : 'cursor-pointer'
        }`}
      >
        <div className="relative h-56 w-full overflow-hidden sm:h-64">
          {/* Horizon ground */}
          <div
            className={`absolute inset-x-0 bottom-0 h-32 transition-colors duration-700 ${
              isNight ? 'bg-slate-900/90' : 'bg-emerald-700/20'
            }`}
          />

          {/* Streetlights across the road */}
          {LAMP_POSITIONS.map((pos, index) => {
            const zoneDistance = Math.abs(pos - carX) / ZONE_STEP;
            const isWithinWave =
              isNight &&
              (isLaunching
                ? zoneDistance <= 2.35
                : index <= 2 && zoneDistance <= 2.1);

            const lampLevel = !isNight
              ? 'off'
              : isWithinWave
                ? 'full'
                : 'dim';

            return (
              <div
                key={pos}
                className="pointer-events-none absolute bottom-20 -translate-x-1/2"
                style={{ left: `${pos}%` }}
              >
                {/* Light Cone */}
                {lampLevel !== 'off' && (
                  <div
                    className="absolute left-1/2 top-4 -translate-x-1/2 transition-all duration-200"
                    style={{
                      width: lampLevel === 'full' ? '170px' : '115px',
                      height: '132px',
                      clipPath: 'polygon(42% 0%, 58% 0%, 100% 100%, 0% 100%)',
                      background:
                        lampLevel === 'full'
                          ? 'linear-gradient(to bottom, rgba(254, 240, 138, 0.52), rgba(251, 191, 36, 0.22) 55%, rgba(251, 191, 36, 0))'
                          : 'linear-gradient(to bottom, rgba(251, 191, 36, 0.18), rgba(245, 158, 11, 0.07) 55%, rgba(245, 158, 11, 0))',
                    }}
                  />
                )}

                {/* Ground light pool */}
                {lampLevel !== 'off' && (
                  <div
                    className="absolute left-1/2 top-[118px] -translate-x-1/2 rounded-full blur-md transition-all duration-200"
                    style={{
                      width: lampLevel === 'full' ? '155px' : '90px',
                      height: lampLevel === 'full' ? '26px' : '16px',
                      background:
                        lampLevel === 'full'
                          ? 'rgba(253, 224, 71, 0.42)'
                          : 'rgba(251, 191, 36, 0.14)',
                    }}
                  />
                )}

                {/* Pole & Lamp Head */}
                <div className="relative flex flex-col items-center">
                  <div
                    className={`h-2.5 w-7 rounded-t-full border transition-all duration-200 ${
                      isNight
                        ? 'border-slate-500 bg-slate-700'
                        : 'border-slate-500 bg-slate-600'
                    }`}
                  />
                  {/* Bulb */}
                  <div
                    className="h-2 w-4 rounded-b-full transition-all duration-200"
                    style={{
                      backgroundColor:
                        lampLevel === 'off'
                          ? '#475569'
                          : lampLevel === 'full'
                            ? '#fef9c3'
                            : '#f59e0b',
                      boxShadow:
                        lampLevel === 'off'
                          ? 'none'
                          : lampLevel === 'full'
                            ? '0 0 22px 6px rgba(253, 224, 71, 0.95)'
                            : '0 0 10px 2px rgba(245, 158, 11, 0.55)',
                    }}
                  />
                  {/* Pole mast */}
                  <div
                    className={`h-28 w-1.5 rounded-b-sm sm:h-32 ${
                      isNight ? 'bg-slate-600' : 'bg-slate-500'
                    }`}
                  />
                </div>
              </div>
            );
          })}

          {/* Road Surface */}
          <div
            className={`absolute inset-x-0 bottom-0 h-24 border-t-4 transition-colors duration-700 ${
              isNight
                ? 'border-slate-700 bg-slate-800'
                : 'border-slate-400 bg-slate-600'
            }`}
          >
            {/* Top curb stripe */}
            <div className="absolute inset-x-0 top-1.5 h-0.5 bg-slate-300/35" />
            {/* Center dashed road markings */}
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-amber-200/70" />
            {/* Bottom curb stripe */}
            <div className="absolute inset-x-0 bottom-1.5 h-0.5 bg-slate-300/35" />
          </div>

          {/* Stylized Car */}
          <div
            className="pointer-events-none absolute bottom-9 -translate-x-1/2 will-change-transform"
            style={{ left: `${carX}%` }}
          >
            {/* Headlight beam in Night mode */}
            {isNight && (
              <div
                className="absolute left-[74px] top-3.5 h-9 w-28"
                style={{
                  clipPath: 'polygon(0% 35%, 100% 0%, 100% 100%, 0% 65%)',
                  background:
                    'linear-gradient(to right, rgba(254, 249, 195, 0.55), rgba(254, 249, 195, 0))',
                }}
              />
            )}

            <svg
              width="86"
              height="38"
              viewBox="0 0 86 38"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="drop-shadow-[0_6px_8px_rgba(0,0,0,0.45)]"
              aria-hidden="true"
            >
              {/* Car cabin */}
              <path
                d="M18 17L27 6H52L63 17H18Z"
                fill={isNight ? '#38bdf8' : '#0284c7'}
              />
              {/* Windows */}
              <path
                d="M28.5 8.5H40V16H21.5L28.5 8.5Z"
                fill={isNight ? '#bae6fd' : '#e0f2fe'}
              />
              <path
                d="M42.5 8.5H50.5L59 16H42.5V8.5Z"
                fill={isNight ? '#bae6fd' : '#e0f2fe'}
              />
              {/* Car body */}
              <rect
                x="5"
                y="15"
                width="74"
                height="14"
                rx="6"
                fill={isNight ? '#0ea5e9' : '#0369a1'}
              />
              {/* Headlight */}
              <rect
                x="74"
                y="18"
                width="5"
                height="5"
                rx="1.5"
                fill={isNight ? '#fef08a' : '#fef3c7'}
              />
              {/* Taillight */}
              <rect
                x="5"
                y="18"
                width="4"
                height="5"
                rx="1.5"
                fill="#f87171"
              />
              {/* Wheels */}
              <circle cx="22" cy="29" r="6.5" fill="#0f172a" stroke="#94a3b8" strokeWidth="2" />
              <circle cx="62" cy="29" r="6.5" fill="#0f172a" stroke="#94a3b8" strokeWidth="2" />
              <circle cx="22" cy="29" r="2" fill="#cbd5e1" />
              <circle cx="62" cy="29" r="2" fill="#cbd5e1" />
            </svg>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        className={`relative z-10 border-t px-5 py-4 text-center text-xs font-medium tracking-wide transition-colors duration-700 ${
          isNight
            ? 'border-slate-800/80 bg-slate-950/80 text-slate-400'
            : 'border-slate-300/70 bg-slate-700 text-slate-200'
        }`}
      >
        Asuncion • Aviles • Castillejo • Rapada
      </footer>

      {/* Smooth Reveal Curtain synced with car exit */}
      {curtainProgress > 0 && (
        <div
          className={`pointer-events-none fixed inset-0 z-50 ${
            isNight ? 'bg-slate-950' : 'bg-slate-50'
          }`}
          style={{ opacity: curtainProgress }}
        />
      )}
    </div>
  );
}

export default LandingPage;
