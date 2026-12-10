import './App.css';
import './theme.css';

import { useEffect, useState } from 'react';
import {
  FiFileText,
  FiGitBranch,
  FiMap,
  FiRotateCcw,
  FiSliders,
} from 'react-icons/fi';

import SystemOverview from './components/layout/SystemOverview';
import DashboardHeader from './components/layout/DashboardHeader';
import LandingPage from './components/layout/LandingPage';
import DashboardPanel from './components/ui/DashboardPanel';

import RoadVisualization from './components/simulation/RoadVisualization';
import RoadConfigurationSelector from './components/simulation/RoadConfigurationSelector';
import SensorControls from './components/simulation/SensorControls';
import MachineDiagrams from './components/simulation/MachineDiagrams';
import TransitionLogs from './components/simulation/TransitionLogs';

import { useStreetlightSimulation } from './hooks/useStreetlightSimulation';

export type ThemeMode = 'dark' | 'light';

const THEME_STORAGE_KEY = 'moore-light-theme';

function App() {
  type DashboardTab = 'machines' | 'logs';
  const [showLanding, setShowLanding] = useState(true);
  const [activeTab, setActiveTab] = useState<DashboardTab>('machines');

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

  const activeTabStyle = {
    borderBottomColor: 'var(--color-primary)',
    color: 'var(--color-text)',
  };

  const inactiveTabStyle = {
    borderBottomColor: 'transparent',
    color: 'var(--color-text-muted)',
  };

  return (
    <div
      className="sim-reveal min-h-screen transition-colors duration-200"
      style={{
        backgroundColor: 'var(--color-bg)',
        color: 'var(--color-text)',
      }}
    >
      {/* Header */}
      <DashboardHeader
        onReturnHome={() => setShowLanding(true)}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* Dashboard Content */}
      <div className="mx-auto max-w-[1600px] space-y-5 p-4 sm:p-6">

        {/* System Overview */}
        <SystemOverview snapshot={snapshot} />

        {/* Main Simulation Workspace */}
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">

          {/* Left Column: Road Simulation */}
          <div className="min-w-0 lg:sticky lg:top-4">
            <DashboardPanel
              id="road"
              title="Road Simulation"
              description="Visual representation of road zones, vehicles, and streetlight conditions."
              icon={<FiMap size={16} />}
            >
              <div className="space-y-5">
                <RoadVisualization snapshot={snapshot} />

                <RoadConfigurationSelector
                  currentConfig={snapshot.roadConfig}
                  setRoadConfig={setRoadConfig}
                />
              </div>
            </DashboardPanel>
          </div>

          {/* Right Column: Control Center */}
          <div className="min-w-0">
            <DashboardPanel
              id="control-center"
              title="Control Center"
              description="Manage ambient lighting, vehicle detection, and defense scenarios."
              icon={<FiSliders size={16} />}
              headerAction={
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-(--color-surface-hover)"
                  style={{
                    backgroundColor: 'var(--color-surface-elevated)',
                    borderColor: 'var(--color-border-strong)',
                    color: 'var(--color-text)',
                  }}
                >
                  <FiRotateCcw
                    size={13}
                    aria-hidden="true"
                    className="shrink-0"
                    style={{ color: 'var(--color-text-secondary)' }}
                  />
                  <span>Reset Simulation</span>
                </button>
              }
            >
              <SensorControls
                snapshot={snapshot}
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
            </DashboardPanel>
          </div>
        </div>

        {/* Additional Information Tabs */}
        <section
          className="overflow-hidden rounded-xl border"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          {/* Tab Navigation */}
          <div
            className="flex overflow-x-auto border-b px-3 sm:px-5"
            style={{ borderColor: 'var(--color-border)' }}
          >
            <button
              type="button"
              onClick={() => setActiveTab('machines')}
              className="inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3.5 text-sm font-semibold transition-colors"
              style={activeTab === 'machines' ? activeTabStyle : inactiveTabStyle}
            >
              <FiGitBranch
                size={15}
                aria-hidden="true"
                className="shrink-0"
                style={{
                  color:
                    activeTab === 'machines'
                      ? 'var(--color-primary-text)'
                      : 'var(--color-text-muted)',
                }}
              />
              <span>FSM Diagrams</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('logs')}
              className="inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3.5 text-sm font-semibold transition-colors"
              style={activeTab === 'logs' ? activeTabStyle : inactiveTabStyle}
            >
              <FiFileText
                size={15}
                aria-hidden="true"
                className="shrink-0"
                style={{
                  color:
                    activeTab === 'logs'
                      ? 'var(--color-primary-text)'
                      : 'var(--color-text-muted)',
                }}
              />
              <span>Transition Logs</span>
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-4 sm:p-6">

            {/* FSM Diagrams */}
            <section hidden={activeTab !== 'machines'}>
              <div className="mb-5">
                <div className="flex items-center gap-2">
                  <FiGitBranch
                    size={16}
                    aria-hidden="true"
                    className="shrink-0"
                    style={{ color: 'var(--color-text-muted)' }}
                  />
                  <h3
                    className="text-base font-bold"
                    style={{ color: 'var(--color-text)' }}
                  >
                    Finite State Machines
                  </h3>
                </div>

                <p
                  className="mt-1 text-sm"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  Monitor the states and transitions of the three coordinated machines.
                </p>
              </div>

              <MachineDiagrams
                graphs={graphs}
                transitionTables={transitionTables}
              />
            </section>

            {/* Transition Logs */}
            <section hidden={activeTab !== 'logs'}>
              <div className="mb-5">
                <div className="flex items-center gap-2">
                  <FiFileText
                    size={16}
                    aria-hidden="true"
                    className="shrink-0"
                    style={{ color: 'var(--color-text-muted)' }}
                  />
                  <h3
                    className="text-base font-bold"
                    style={{ color: 'var(--color-text)' }}
                  >
                    Transition Logs
                  </h3>
                </div>

                <p
                  className="mt-1 text-sm"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  A chronological record of machine transitions and simulation events.
                </p>
              </div>

              <TransitionLogs logs={snapshot.logs} />
            </section>
          </div>
        </section>

        {/* Footer */}
        <footer
          className="border-t pt-5 text-center text-xs"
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
