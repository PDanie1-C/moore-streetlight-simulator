
import { useState, type ReactNode } from 'react';
import { FiPlayCircle, FiRadio, FiSun } from 'react-icons/fi';

import type {
  SimulationSnapshot,
  WeatherPreset,
  ScenarioDefinition,
  ScenarioRunResult,
} from '../../backend/types';

import type { ScenarioRunner } from '../../backend/scenarios';

import AmbientLightControls from './AmbientLightControls';
import InfraredVehicleControls from './InfraredVehicleControls';
import DefenseScenarioControls from './DefenseScenarioControls';

interface SensorControlsProps {
  snapshot: SimulationSnapshot;

  setLux: (lux: number) => void;
  setWeatherPreset: (preset: WeatherPreset) => void;

  spawnVehicle: (zoneId?: string) => void;
  stepVehicle: (vehicleId: string, nextZoneId?: string) => void;
  stepAllVehicles: () => void;
  removeVehicle: (vehicleId: string) => void;

  defenseScenarios: readonly ScenarioDefinition[];
  scenarioProgress: ReturnType<ScenarioRunner['getProgress']> | null;
  scenarioResult: ScenarioRunResult | null;

  startScenario: (scenario: ScenarioDefinition) => void;
  nextScenarioStep: () => void;
  runRemainingScenarioSteps: () => void;
  resetScenario: () => void;
}

type ControlTab = 'ambient' | 'infrared' | 'scenarios';

function SensorControls({
  snapshot,
  setLux,
  setWeatherPreset,
  spawnVehicle,
  stepVehicle,
  stepAllVehicles,
  removeVehicle,

  defenseScenarios,
  scenarioProgress,
  scenarioResult,
  startScenario,
  nextScenarioStep,
  runRemainingScenarioSteps,
  resetScenario,
}: SensorControlsProps) {
  const [activeTab, setActiveTab] =
    useState<ControlTab>('ambient');

  const tabs: {
    id: ControlTab;
    label: string;
    icon: ReactNode;
  }[] = [
    {
      id: 'ambient',
      label: 'Ambient Light',
      icon: <FiSun size={15} />,
    },
    {
      id: 'infrared',
      label: 'IR Detection',
      icon: <FiRadio size={15} />,
    },
    {
      id: 'scenarios',
      label: 'Scenarios',
      icon: <FiPlayCircle size={15} />,
    },
  ];

  return (
    <div className="space-y-4">
      {/* CONTROL CENTER NAVIGATION */}
      <div
        className="grid grid-cols-3 gap-1 rounded-xl border p-1"
        style={{
          backgroundColor: 'var(--color-surface-elevated)',
          borderColor: 'var(--color-border-subtle)',
        }}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-pressed={isActive}
              className="inline-flex min-w-0 items-center justify-center gap-1.5 rounded-lg border px-2 py-2.5 text-xs font-semibold transition-colors duration-150 sm:text-sm"
              style={{
                backgroundColor: isActive
                  ? 'var(--color-primary)'
                  : 'transparent',
                borderColor: isActive
                  ? 'var(--color-primary)'
                  : 'transparent',
                color: isActive
                  ? 'var(--color-text-inverse)'
                  : 'var(--color-text-secondary)',
              }}
            >
              <span
                aria-hidden="true"
                className="inline-flex shrink-0"
                style={{
                  color: isActive
                    ? 'var(--color-text-inverse)'
                    : 'var(--color-text-muted)',
                }}
              >
                {tab.icon}
              </span>
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* AMBIENT LIGHT */}
      {activeTab === 'ambient' && (
        <AmbientLightControls
          snapshot={snapshot}
          setLux={setLux}
          setWeatherPreset={setWeatherPreset}
        />
      )}

      {/* INFRARED DETECTION */}
      {activeTab === 'infrared' && (
        <InfraredVehicleControls
          snapshot={snapshot}
          spawnVehicle={spawnVehicle}
          stepVehicle={stepVehicle}
          stepAllVehicles={stepAllVehicles}
          removeVehicle={removeVehicle}
        />
      )}

      {/* DEFENSE SCENARIOS */}
      {activeTab === 'scenarios' && (
        <DefenseScenarioControls
          scenarios={defenseScenarios}
          progress={scenarioProgress}
          result={scenarioResult}
          startScenario={startScenario}
          nextScenarioStep={nextScenarioStep}
          runRemainingScenarioSteps={runRemainingScenarioSteps}
          resetScenario={resetScenario}
        />
      )}

    </div>
  );
}

export default SensorControls;