
import { useState } from 'react';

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
  }[] = [
    {
      id: 'ambient',
      label: 'Ambient Light',
    },
    {
      id: 'infrared',
      label: 'IR Detection',
    },
    {
      id: 'scenarios',
      label: 'Scenarios',
    },
  ];

  return (
    <div className="space-y-4">

      {/* CONTROL CENTER HEADING */}
      <div>
        <h3
          className="text-sm font-bold"
          style={{ color: 'var(--color-text)' }}
        >
          Control Center
        </h3>

        <p
          className="mt-1 text-xs"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Manage ambient lighting, vehicle detection, and defense scenarios.
        </p>
      </div>

      {/* CONTROL CENTER NAVIGATION */}
      <div
        className="grid grid-cols-3 gap-1 rounded-xl p-1"
        style={{
          backgroundColor: 'var(--color-surface-elevated)',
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
              className="min-w-0 rounded-lg px-2 py-3 text-xs font-semibold transition-all duration-200 sm:text-sm"
              style={{
                backgroundColor: isActive
                  ? 'var(--color-primary)'
                  : 'transparent',

                color: isActive
                  ? 'var(--color-text-inverse)'
                  : 'var(--color-text-secondary)',

                boxShadow: isActive
                  ? '0 0 1rem var(--shadow-gold)'
                  : 'none',
              }}
            >
              {tab.label}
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