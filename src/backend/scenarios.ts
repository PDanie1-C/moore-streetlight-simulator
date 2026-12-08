import { createSimulator, type StreetlightSimulator } from './simulator';
import type {
  MainState,
  ScenarioAction,
  ScenarioDefinition,
  ScenarioExpectation,
  ScenarioRunResult,
  ScenarioStepResult,
} from './types';

export const DEFENSE_SCENARIOS: readonly ScenarioDefinition[] = [
  {
    id: 'daytime-override',
    title: 'Daytime Override',
    description:
      'Proves HIGH ambient light forces all zone controllers to Daytime (off, 0) and ignores vehicle detection.',
    roadConfig: { type: 'single-lane', lightCount: 5 },
    steps: [
      {
        label: 'Set Sunny (500 lux → HIGH)',
        action: { type: 'setWeatherPreset', preset: 'sunny' },
        expected: {
          zoneStates: { Z1: 'Daytime', Z2: 'Daytime', Z5: 'Daytime' },
          fullZones: [],
          requestingZones: [],
        },
      },
      {
        label: 'Spawn vehicle at Z1 during Daytime',
        action: { type: 'spawnVehicle', zoneId: 'Z1', alias: 'car1' },
        expected: {
          zoneStates: { Z1: 'Daytime', Z2: 'Daytime', Z4: 'Daytime' },
          fullZones: [],
          requestingZones: [],
        },
      },
      {
        label: 'Switch to Rainy (25 lux → MED) while car is at Z1',
        action: { type: 'setWeatherPreset', preset: 'rainy' },
        expected: {
          zoneStates: {
            Z1: 'Object-Detected',
            Z2: 'Advance-Illumination',
            Z3: 'Advance-Illumination',
            Z4: 'Advance-Illumination',
            Z5: 'Dim-Mode',
          },
          fullZones: ['Z1', 'Z2', 'Z3', 'Z4'],
          requestingZones: ['Z1'],
        },
      },
      {
        label: 'Override with 200 lux (HIGH) while Z1–Z4 are full',
        action: { type: 'setLux', value: 200 },
        expected: {
          zoneStates: {
            Z1: 'Daytime',
            Z2: 'Daytime',
            Z3: 'Daytime',
            Z4: 'Daytime',
            Z5: 'Daytime',
          },
          fullZones: [],
          requestingZones: [],
        },
      },
    ],
  },
  {
    id: 'two-car-overlap-and-clear',
    title: 'Two-Car Overlap & Clear (MED Lux)',
    description:
      'Verifies binary OR advance requests when cars occupy Z1 and Z2, and clean return to Dim-Mode via q3 → q2 on clear.',
    roadConfig: { type: 'single-lane', lightCount: 5 },
    steps: [
      {
        label: 'Set Cloudy (55 lux → MED)',
        action: { type: 'setWeatherPreset', preset: 'cloudy' },
        expected: {
          zoneStates: { Z1: 'Dim-Mode', Z5: 'Dim-Mode' },
          fullZones: [],
          requestingZones: [],
        },
      },
      {
        label: 'Spawn Car 1 at Z1 (lights Z1 q4 + Z2–Z4 q5)',
        action: { type: 'spawnVehicle', zoneId: 'Z1', alias: 'car1' },
        expected: {
          zoneStates: {
            Z1: 'Object-Detected',
            Z2: 'Advance-Illumination',
            Z3: 'Advance-Illumination',
            Z4: 'Advance-Illumination',
            Z5: 'Dim-Mode',
          },
          fullZones: ['Z1', 'Z2', 'Z3', 'Z4'],
          requestingZones: ['Z1'],
        },
      },
      {
        label: 'Spawn Car 2 at Z2 (Z2 upgrades q5→q4, Z3 non-accumulating, Z5 lights q5)',
        action: { type: 'spawnVehicle', zoneId: 'Z2', alias: 'car2' },
        expected: {
          zoneStates: {
            Z1: 'Object-Detected',
            Z2: 'Object-Detected',
            Z3: 'Advance-Illumination',
            Z4: 'Advance-Illumination',
            Z5: 'Advance-Illumination',
          },
          fullZones: ['Z1', 'Z2', 'Z3', 'Z4', 'Z5'],
          requestingZones: ['Z1', 'Z2'],
        },
      },
      {
        label: 'Clear Car 1 from Z1 (Z1 returns to Dim-Mode; Z2 stays q4)',
        action: { type: 'removeVehicle', alias: 'car1' },
        expected: {
          zoneStates: {
            Z1: 'Dim-Mode',
            Z2: 'Object-Detected',
            Z3: 'Advance-Illumination',
            Z4: 'Advance-Illumination',
            Z5: 'Advance-Illumination',
          },
          fullZones: ['Z2', 'Z3', 'Z4', 'Z5'],
          requestingZones: ['Z2'],
        },
      },
      {
        label: 'Clear Car 2 from Z2 (all zones return to Dim-Mode)',
        action: { type: 'removeVehicle', alias: 'car2' },
        expected: {
          zoneStates: {
            Z1: 'Dim-Mode',
            Z2: 'Dim-Mode',
            Z3: 'Dim-Mode',
            Z4: 'Dim-Mode',
            Z5: 'Dim-Mode',
          },
          fullZones: [],
          requestingZones: [],
        },
      },
    ],
  },
  {
    id: 'single-lane-advance-wave',
    title: 'Single-Lane 3-Light Advance Wave',
    description:
      'Tracks a vehicle across 5 zones under moonlit (LOW) conditions with 3-light advance illumination.',
    roadConfig: { type: 'single-lane', lightCount: 5 },
    steps: [
      {
        label: 'Set Moonlit (5 lux → LOW)',
        action: { type: 'setWeatherPreset', preset: 'moonlit' },
        expected: {
          zoneStates: { Z1: 'Baseline-Mode', Z5: 'Baseline-Mode' },
          fullZones: [],
          requestingZones: [],
        },
      },
      {
        label: 'Spawn vehicle at Z1 (Z1 q4, Z2–Z4 q5, Z5 q3)',
        action: { type: 'spawnVehicle', zoneId: 'Z1', alias: 'car1' },
        expected: {
          zoneStates: {
            Z1: 'Object-Detected',
            Z2: 'Advance-Illumination',
            Z3: 'Advance-Illumination',
            Z4: 'Advance-Illumination',
            Z5: 'Baseline-Mode',
          },
          fullZones: ['Z1', 'Z2', 'Z3', 'Z4'],
          requestingZones: ['Z1'],
        },
      },
      {
        label: 'Step Z1 → Z2 (Z1 clears to q3, Z2 q4, Z3–Z5 q5)',
        action: { type: 'stepVehicle', alias: 'car1' },
        expected: {
          zoneStates: {
            Z1: 'Baseline-Mode',
            Z2: 'Object-Detected',
            Z3: 'Advance-Illumination',
            Z4: 'Advance-Illumination',
            Z5: 'Advance-Illumination',
          },
          fullZones: ['Z2', 'Z3', 'Z4', 'Z5'],
          requestingZones: ['Z2'],
        },
      },
      {
        label: 'Step Z2 → Z3',
        action: { type: 'stepVehicle', alias: 'car1' },
        expected: {
          zoneStates: {
            Z1: 'Baseline-Mode',
            Z2: 'Baseline-Mode',
            Z3: 'Object-Detected',
            Z4: 'Advance-Illumination',
            Z5: 'Advance-Illumination',
          },
          fullZones: ['Z3', 'Z4', 'Z5'],
          requestingZones: ['Z3'],
        },
      },
      {
        label: 'Step Z3 → Z4',
        action: { type: 'stepVehicle', alias: 'car1' },
        expected: {
          zoneStates: { Z4: 'Object-Detected', Z5: 'Advance-Illumination' },
          fullZones: ['Z4', 'Z5'],
          requestingZones: ['Z4'],
        },
      },
      {
        label: 'Step Z4 → Z5 (boundary)',
        action: { type: 'stepVehicle', alias: 'car1' },
        expected: {
          zoneStates: { Z5: 'Object-Detected' },
          fullZones: ['Z5'],
          requestingZones: ['Z5'],
        },
      },
      {
        label: 'Vehicle exits road (all return to Baseline-Mode)',
        action: { type: 'stepVehicle', alias: 'car1' },
        expected: {
          zoneStates: { Z1: 'Baseline-Mode', Z5: 'Baseline-Mode' },
          fullZones: [],
          requestingZones: [],
        },
      },
    ],
  },
  {
    id: 'double-lane-opposite-flow',
    title: 'Double-Lane Opposite Flow',
    description:
      'Runs two oncoming vehicles on Lane A (A1→A4) and Lane B (B4→B1) with independent 3-light advance paths.',
    roadConfig: { type: 'double-lane', lightsPerLane: 4 },
    steps: [
      {
        label: 'Set Cloudy (55 lux → MED)',
        action: { type: 'setWeatherPreset', preset: 'cloudy' },
        expected: {
          zoneStates: { A1: 'Dim-Mode', B4: 'Dim-Mode' },
          fullZones: [],
          requestingZones: [],
        },
      },
      {
        label: 'Spawn eastbound car at A1 (A1 q4, A2–A4 q5)',
        action: { type: 'spawnVehicle', zoneId: 'A1', alias: 'east' },
        expected: {
          zoneStates: {
            A1: 'Object-Detected',
            A2: 'Advance-Illumination',
            A4: 'Advance-Illumination',
            B4: 'Dim-Mode',
          },
          fullZones: ['A1', 'A2', 'A3', 'A4'],
          requestingZones: ['A1'],
        },
      },
      {
        label: 'Spawn westbound car at B4 (B4 q4, B3–B1 q5)',
        action: { type: 'spawnVehicle', zoneId: 'B4', alias: 'west' },
        expected: {
          zoneStates: {
            A1: 'Object-Detected',
            B4: 'Object-Detected',
            B1: 'Advance-Illumination',
          },
          fullZones: ['A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'B3', 'B4'],
          requestingZones: ['A1', 'B4'],
        },
      },
      {
        label: 'Step all vehicles (A2 & B3; A1 and B4 return to Dim-Mode)',
        action: { type: 'stepAllVehicles' },
        expected: {
          zoneStates: {
            A1: 'Dim-Mode',
            A2: 'Object-Detected',
            B4: 'Dim-Mode',
            B3: 'Object-Detected',
          },
          fullZones: ['A2', 'A3', 'A4', 'B1', 'B2', 'B3'],
          requestingZones: ['A2', 'B3'],
        },
      },
    ],
  },
  {
    id: 'intersection-diverting-paths',
    title: '4-Way Intersection Diverting Paths',
    description:
      'Traverses up to depth 3 across CENTER and all four exits from N_IN before diverting to E_OUT.',
    roadConfig: { type: 'intersection' },
    steps: [
      {
        label: 'Set Foggy (35 lux → MED)',
        action: { type: 'setWeatherPreset', preset: 'foggy' },
        expected: {
          zoneStates: { N_IN: 'Dim-Mode', CENTER: 'Dim-Mode' },
          fullZones: [],
          requestingZones: [],
        },
      },
      {
        label: 'Vehicle enters North Approach (N_IN q4 lights CENTER + all 4 exits q5)',
        action: { type: 'spawnVehicle', zoneId: 'N_IN', alias: 'car1' },
        expected: {
          zoneStates: {
            N_IN: 'Object-Detected',
            CENTER: 'Advance-Illumination',
            N_OUT: 'Advance-Illumination',
            E_OUT: 'Advance-Illumination',
            S_IN: 'Dim-Mode',
          },
          fullZones: ['N_IN', 'CENTER', 'N_OUT', 'S_OUT', 'E_OUT', 'W_OUT'],
          requestingZones: ['N_IN'],
        },
      },
      {
        label: 'Enter CENTER (N_IN clears to Dim-Mode; all 4 exits stay q5)',
        action: { type: 'stepVehicle', alias: 'car1' },
        expected: {
          zoneStates: {
            N_IN: 'Dim-Mode',
            CENTER: 'Object-Detected',
            N_OUT: 'Advance-Illumination',
            E_OUT: 'Advance-Illumination',
          },
          fullZones: ['CENTER', 'N_OUT', 'S_OUT', 'E_OUT', 'W_OUT'],
          requestingZones: ['CENTER'],
        },
      },
      {
        label: 'Divert to East Exit (E_OUT q4; CENTER & other exits return to Dim-Mode)',
        action: { type: 'stepVehicle', alias: 'car1', nextZoneId: 'E_OUT' },
        expected: {
          zoneStates: {
            CENTER: 'Dim-Mode',
            N_OUT: 'Dim-Mode',
            E_OUT: 'Object-Detected',
          },
          fullZones: ['E_OUT'],
          requestingZones: ['E_OUT'],
        },
      },
      {
        label: 'Exit intersection (all return to Dim-Mode)',
        action: { type: 'stepVehicle', alias: 'car1' },
        expected: {
          zoneStates: { E_OUT: 'Dim-Mode', CENTER: 'Dim-Mode' },
          fullZones: [],
          requestingZones: [],
        },
      },
    ],
  },
];

function applyAction(
  sim: StreetlightSimulator,
  action: ScenarioAction,
  aliases: Map<string, string>,
): void {
  switch (action.type) {
    case 'setLux':
      sim.setLux(action.value);
      return;
    case 'setWeatherPreset':
      sim.setWeatherPreset(action.preset);
      return;
    case 'spawnVehicle': {
      const vehicle = sim.spawnVehicle(action.zoneId);
      if (action.alias) aliases.set(action.alias, vehicle.id);
      return;
    }
    case 'stepVehicle': {
      const id = aliases.get(action.alias);
      if (!id) throw new Error(`Unknown vehicle alias: ${action.alias}`);
      const updated = sim.stepVehicle(id, action.nextZoneId);
      if (!updated) aliases.delete(action.alias);
      return;
    }
    case 'stepAllVehicles':
      sim.stepAllVehicles();
      return;
    case 'removeVehicle': {
      const id = aliases.get(action.alias);
      if (!id) throw new Error(`Unknown vehicle alias: ${action.alias}`);
      sim.removeVehicle(id);
      aliases.delete(action.alias);
      return;
    }
  }
}

function compareExpectation(
  expected: ScenarioExpectation,
  actual: {
    zoneStates: Record<string, MainState>;
    fullZones: string[];
    requestingZones: string[];
  },
): string[] {
  const mismatches: string[] = [];

  if (expected.zoneStates) {
    for (const [zoneId, expectedState] of Object.entries(expected.zoneStates)) {
      if (expectedState && actual.zoneStates[zoneId] !== expectedState) {
        mismatches.push(
          `${zoneId} state: expected ${expectedState}, got ${actual.zoneStates[zoneId]}`,
        );
      }
    }
  }

  const expFull = [...expected.fullZones].sort().join(',');
  const actFull = [...actual.fullZones].sort().join(',');
  if (actFull !== expFull) {
    mismatches.push(`fullZones: expected [${expFull}], got [${actFull}]`);
  }

  if (expected.requestingZones) {
    const expReq = [...expected.requestingZones].sort().join(',');
    const actReq = [...actual.requestingZones].sort().join(',');
    if (actReq !== expReq) {
      mismatches.push(`requestingZones: expected [${expReq}], got [${actReq}]`);
    }
  }

  return mismatches;
}

export interface ScenarioRunner {
  readonly scenario: ScenarioDefinition;
  nextStep: () => ScenarioStepResult | null;
  runRemaining: () => ScenarioRunResult;
  reset: () => void;
  isDone: () => boolean;
  getProgress: () => { current: number; total: number; results: ScenarioStepResult[] };
  getSimulator: () => StreetlightSimulator;
}

// pwedeng ipasa ung live simulator ng ui para makita step-by-step sa defense
export function createScenarioRunner(
  scenario: ScenarioDefinition,
  externalSim?: StreetlightSimulator,
): ScenarioRunner {
  const sim = externalSim ?? createSimulator(scenario.roadConfig);
  const aliases = new Map<string, string>();
  let index = 0;
  let results: ScenarioStepResult[] = [];

  function reset(): void {
    sim.setRoadConfig(scenario.roadConfig);
    aliases.clear();
    index = 0;
    results = [];
  }

  if (externalSim) {
    reset();
  }

  function nextStep(): ScenarioStepResult | null {
    if (index >= scenario.steps.length) return null;

    const stepDef = scenario.steps[index];
    applyAction(sim, stepDef.action, aliases);

    const snap = sim.getSnapshot();
    const actual = {
      zoneStates: { ...snap.mainStates },
      fullZones: snap.zoneLights
        .filter((z) => z.level === 'full')
        .map((z) => z.zoneId),
      requestingZones: snap.zoneLights
        .filter((z) => z.advanceRequest === 1)
        .map((z) => z.zoneId),
    };

    const mismatches = compareExpectation(stepDef.expected, actual);
    const stepResult: ScenarioStepResult = {
      step: index + 1,
      label: stepDef.label,
      passed: mismatches.length === 0,
      expected: {
        ...(stepDef.expected.zoneStates
          ? { zoneStates: { ...stepDef.expected.zoneStates } }
          : {}),
        fullZones: [...stepDef.expected.fullZones],
        ...(stepDef.expected.requestingZones
          ? { requestingZones: [...stepDef.expected.requestingZones] }
          : {}),
      },
      actual,
      mismatches,
    };

    results.push(stepResult);
    index++;
    return stepResult;
  }

  return {
    scenario,
    nextStep,
    runRemaining(): ScenarioRunResult {
      while (index < scenario.steps.length) {
        nextStep();
      }
      return {
        scenarioId: scenario.id,
        title: scenario.title,
        passed: results.every((r) => r.passed),
        steps: [...results],
      };
    },
    reset,
    isDone: () => index >= scenario.steps.length,
    getProgress: () => ({
      current: index,
      total: scenario.steps.length,
      results: [...results],
    }),
    getSimulator: () => sim,
  };
}

export function runScenario(scenario: ScenarioDefinition): ScenarioRunResult {
  return createScenarioRunner(scenario).runRemaining();
}

export function runAllScenarios(): ScenarioRunResult[] {
  return DEFENSE_SCENARIOS.map((scenario) => runScenario(scenario));
}
