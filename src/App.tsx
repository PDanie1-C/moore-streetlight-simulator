import './App.css';
import './theme.css';

import { useEffect, useState } from 'react';
import { FiFileText } from 'react-icons/fi';

import SystemOverview from './components/layout/SystemOverview';
import DashboardHeader from './components/layout/DashboardHeader';
import LandingPage from './components/layout/LandingPage';
import AmbientSpotlightBackground from './components/ui/AmbientSpotlightBackground';
import DashboardPanel from './components/ui/DashboardPanel';

import SimulationWorkspace from './components/simulation/SimulationWorkspace';
import TransitionLogs from './components/simulation/TransitionLogs';

import { useStreetlightSimulation } from './hooks/useStreetlightSimulation';

export type ThemeMode = 'dark' | 'light';

const THEME_STORAGE_KEY = 'moore-light-theme';

function App() {
  const [showLanding, setShowLanding] = useState(true);

  // Dark mode is the default in your CSS variables; light mode uses [data-theme="light"].
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Ignore storage access errors in restricted environments.
    }
    if (typeof document === 'undefined') return 'dark';
    return document.documentElement.getAttribute('data-theme') === 'light'
      ? 'light'
      : 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.setAttribute('data-theme', 'light');
    } else {
      root.removeAttribute('data-theme');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors.
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const {
    snapshot,
    graphs,
    transitionTables,
    setLux,
    setWeatherPreset,
    spawnVehicle,
    stepVehicle,
    stepAllVehicles,
    removeVehicle,
    reset,
    setRoadConfig,

    defenseScenarios,
    scenarioProgress,
    scenarioResult,
    startScenario,
    nextScenarioStep,
    runRemainingScenarioSteps,
    resetScenario,
  } = useStreetlightSimulation();

  if (showLanding) {
    return (
      <LandingPage
        theme={theme}
        onToggleTheme={toggleTheme}
        onLaunch={() => setShowLanding(false)}
      />
    );
  }

  return (
    <div
      className="sim-reveal relative min-h-screen transition-colors duration-200"
      style={{
        backgroundColor: 'var(--color-bg)',
        color: 'var(--color-text)',
      }}
    >
      {/* Subtle Ambient Flashlight Background */}
      <AmbientSpotlightBackground />

      {/* Header */}
      <div className="relative z-10">
        <DashboardHeader
          onReturnHome={() => setShowLanding(true)}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      </div>

      {/* Dashboard Content */}
      <div
        className="relative z-10 mx-auto space-y-3.5 p-3.5 sm:p-4"
        style={{ maxWidth: 'var(--dashboard-max-width)' }}
      >
        {/* Compact System Overview + Expandable Modal */}
        <SystemOverview snapshot={snapshot} />

        {/* Upper Live Workspace: Road Simulation + FSM Diagrams + Control Center */}
        <SimulationWorkspace
          snapshot={snapshot}
          graphs={graphs}
          transitionTables={transitionTables}
          setRoadConfig={setRoadConfig}
          reset={reset}
          setLux={setLux}
          setWeatherPreset={setWeatherPreset}
          spawnVehicle={spawnVehicle}
          stepVehicle={stepVehicle}
          stepAllVehicles={stepAllVehicles}
          removeVehicle={removeVehicle}
          defenseScenarios={defenseScenarios}
          scenarioProgress={scenarioProgress}
          scenarioResult={scenarioResult}
          startScenario={startScenario}
          nextScenarioStep={nextScenarioStep}
          runRemainingScenarioSteps={runRemainingScenarioSteps}
          resetScenario={resetScenario}
        />

        {/* Lower Section: Transition Logs */}
        <DashboardPanel
          id="transition-logs"
          title="Transition Logs"
          description="Chronological record of simulation transitions across all machines."
          icon={<FiFileText size={15} />}
          headerAction={
            <span
              className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tabular-nums"
              style={{
                backgroundColor: 'var(--color-surface-elevated)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-secondary)',
              }}
            >
              {snapshot.logs.length}{' '}
              {snapshot.logs.length === 1 ? 'entry' : 'entries'}
            </span>
          }
        >
          <TransitionLogs logs={snapshot.logs} />
        </DashboardPanel>

        {/* Footer */}
        <footer
          className="border-t pt-3.5 text-center text-xs"
          style={{
            borderColor: 'var(--color-border)',
            color: 'var(--color-text-muted)',
          }}
        >
          Let there be Moore Light &middot; All rights reserved 2026
        </footer>
      </div>
    </div>
  );
}

export default App;
