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
    icon: string;
    label: string;
    activeClass: string;
  }[] = [
    {
      id: 'ambient',
      icon: '',
      label: 'Ambient Light',
      activeClass: 'text-amber-700',
    },
    {
      id: 'infrared',
      icon: '',
      label: 'IR Detection',
      activeClass: 'text-blue-700',
    },
    {
      id: 'scenarios',
      icon: '',
      label: 'Scenarios',
      activeClass: 'text-emerald-700',
    },
  ];

  return (
    <div className="space-y-4">

      {/* CONTROL CENTER NAVIGATION */}
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">

        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-pressed={isActive}
              className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-1 py-3 text-xs font-semibold transition sm:flex-row sm:gap-2 sm:px-2 sm:text-sm ${
                isActive
                  ? `bg-white ${tab.activeClass} shadow-sm ring-1 ring-slate-200`
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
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