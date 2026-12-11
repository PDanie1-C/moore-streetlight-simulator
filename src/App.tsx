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
import AmbientSpotlightBackground from './components/ui/AmbientSpotlightBackground';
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
    backgroundColor: 'var(--color-primary)',
    borderColor: 'var(--color-primary)',
    color: 'var(--color-text-inverse)',
  };

  const inactiveTabStyle = {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
    color: 'var(--color-text-secondary)',
  };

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
      <div className="relative z-10 mx-auto max-w-[1600px] space-y-3.5 p-3.5 sm:p-4">

        {/* Compact System Overview + Expandable Modal */}
        <SystemOverview snapshot={snapshot} />

        {/* Main Simulation Workspace (Both Panels Locked to Consistent Fixed Height) */}
        <div className="grid items-stretch gap-3.5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">

          {/* Left Column: Road Simulation */}
          <div className="min-w-0">
            <DashboardPanel
              id="road"
              title="Road Simulation"
              description="Live road zones, vehicles, and streetlight conditions."
              icon={<FiMap size={15} />}
              className="overflow-hidden"
              style={{ height: 'var(--workspace-panel-height)' }}
            >
              <div className="flex min-h-0 flex-1 flex-col gap-3">
                <RoadVisualization snapshot={snapshot} />

                <div className="shrink-0">
                  <RoadConfigurationSelector
                    currentConfig={snapshot.roadConfig}
                    setRoadConfig={setRoadConfig}
                  />
                </div>
              </div>
            </DashboardPanel>
          </div>

          {/* Right Column: Control Center */}
          <div className="min-w-0">
            <DashboardPanel
              id="control-center"
              title="Control Center"
              description="Manage ambient lighting, vehicle detection, and scenarios."
              icon={<FiSliders size={15} />}
              className="overflow-hidden"
              style={{ height: 'var(--workspace-panel-height)' }}
              headerAction={
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors hover:bg-(--color-surface-hover)"
                  style={{
                    backgroundColor: 'var(--color-surface-elevated)',
                    borderColor: 'var(--color-border-strong)',
                    color: 'var(--color-text)',
                  }}
                >
                  <FiRotateCcw
                    size={12}
                    aria-hidden="true"
                    className="shrink-0"
                    style={{ color: 'var(--color-text-secondary)' }}
                  />
                  <span>Reset</span>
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

        {/* Lower Section: FSM Diagrams & Transition Logs */}
        <section
          className="overflow-hidden rounded-xl border"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          {/* Compact Unified Header with Segmented Section Tabs */}
          <div
            className="flex flex-wrap items-center justify-between gap-2.5 border-b px-4 py-2.5"
            style={{
              backgroundColor: 'var(--color-surface-panel)',
              borderColor: 'var(--color-border)',
            }}
          >
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-flex shrink-0"
                style={{ color: 'var(--color-primary-text)' }}
              >
                {activeTab === 'machines' ? (
                  <FiGitBranch size={15} />
                ) : (
                  <FiFileText size={15} />
                )}
              </span>

              <div className="flex flex-wrap items-baseline gap-x-2">
                <h3
                  className="text-sm font-bold"
                  style={{ color: 'var(--color-text)' }}
                >
                  {activeTab === 'machines'
                    ? 'Finite State Machines'
                    : 'Transition Logs'}
                </h3>
                <span
                  className="hidden text-xs sm:inline"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  {activeTab === 'machines'
                    ? 'States, outputs, and transitions across coordinated Moore machines'
                    : 'Chronological record of simulation transitions'}
                </span>
              </div>
            </div>

            <div
              role="tablist"
              aria-label="Inspection views"
              className="inline-flex items-center gap-1 rounded-lg border p-1"
              style={{
                backgroundColor: 'var(--color-surface-elevated)',
                borderColor: 'var(--color-border)',
              }}
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'machines'}
                onClick={() => setActiveTab('machines')}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-all duration-150"
                style={activeTab === 'machines' ? activeTabStyle : inactiveTabStyle}
              >
                <FiGitBranch size={13} aria-hidden="true" className="shrink-0" />
                <span>FSM Diagrams</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'logs'}
                onClick={() => setActiveTab('logs')}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-all duration-150"
                style={activeTab === 'logs' ? activeTabStyle : inactiveTabStyle}
              >
                <FiFileText size={13} aria-hidden="true" className="shrink-0" />
                <span>Transition Logs</span>
                <span
                  className="rounded-full px-1.5 py-px text-[10px] font-bold tabular-nums"
                  style={{
                    backgroundColor:
                      activeTab === 'logs'
                        ? 'rgba(0, 0, 0, 0.16)'
                        : 'var(--color-surface)',
                    color:
                      activeTab === 'logs'
                        ? 'var(--color-text-inverse)'
                        : 'var(--color-text-muted)',
                  }}
                >
                  {snapshot.logs.length}
                </span>
              </button>
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-3.5 sm:p-4">
            {/* FSM Diagrams */}
            <section hidden={activeTab !== 'machines'}>
              <MachineDiagrams
                graphs={graphs}
                transitionTables={transitionTables}
              />
            </section>

            {/* Transition Logs */}
            <section hidden={activeTab !== 'logs'}>
              <TransitionLogs logs={snapshot.logs} />
            </section>
          </div>
        </section>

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
