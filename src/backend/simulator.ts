import {
  buildIRGraph,
  buildIRTable,
  buildLuxGraph,
  buildLuxTable,
  buildMainGraph,
  buildMainTable,
  buildRoadGraph,
} from './graphs';
import { createIRMachine, type IRMachine } from './irMachine';
import { classifyLux, getPresetLux } from './luxClassifier';
import { createLuxMachine, type LuxMachine } from './luxMachine';
import { createMainMachine, type MainMooreMachine } from './mainMachine';
import { buildRoad, getEntryZones } from './roadBuilder';
import type {
  AnyInput,
  AnyOutput,
  AnyState,
  IROutput,
  LuxInput,
  MachineKind,
  MainInput,
  MainOutput,
  MainState,
  RoadConfig,
  SimulationGraphs,
  SimulationSnapshot,
  SimulationTransitionTables,
  TransitionLogEntry,
  TransitionResult,
  Vehicle,
  WeatherPreset,
  ZoneConfig,
  ZoneLightStatus,
} from './types';

export interface StreetlightSimulator {
  setRoadConfig: (config: RoadConfig) => void;
  reset: () => void;
  setLux: (lux: number) => void;
  setWeatherPreset: (preset: WeatherPreset) => void;
  spawnVehicle: (zoneId?: string) => Vehicle;
  stepVehicle: (vehicleId: string, nextZoneId?: string) => Vehicle | null;
  stepAllVehicles: () => void;
  removeVehicle: (vehicleId: string) => void;
  step: () => void;
  getSnapshot: () => SimulationSnapshot;
  getGraphs: () => SimulationGraphs;
  getTransitionTables: () => SimulationTransitionTables;
  getLogs: () => TransitionLogEntry[];
}

interface StepOptions {
  logLux?: boolean;
  touchedZones?: Set<string>;
}

export function createSimulator(initialConfig: RoadConfig): StreetlightSimulator {
  let roadConfig: RoadConfig = { ...initialConfig };
  let zones: ZoneConfig[] = [];
  let zoneMap = new Map<string, ZoneConfig>();
  let upstreamMap = new Map<string, string[]>();

  let luxMachine: LuxMachine = createLuxMachine();
  let irMachines: Record<string, IRMachine> = {};
  let mainMachines: Record<string, MainMooreMachine> = {};

  let luxValue: number | null = null;
  let luxCategory: LuxInput | null = null;
  let weatherPreset: WeatherPreset | null = null;

  let vehicles: Vehicle[] = [];
  let logs: TransitionLogEntry[] = [];
  let nextLogId = 1;
  let nextVehicleId = 1;

  // reset lahat pag nagbago road config para di mag-mutate ung 2n+1 machines mid-run
  function init(config: RoadConfig): void {
    roadConfig = { ...config };
    zones = buildRoad(config);
    zoneMap = new Map(zones.map((z) => [z.id, z]));
    upstreamMap = new Map(zones.map((z) => [z.id, []]));

    for (const zone of zones) {
      for (const targetId of zone.advanceTargets) {
        upstreamMap.get(targetId)?.push(zone.id);
      }
    }

    luxMachine = createLuxMachine();
    irMachines = {};
    mainMachines = {};
    for (const zone of zones) {
      irMachines[zone.id] = createIRMachine(zone.id);
      mainMachines[zone.id] = createMainMachine(zone.id);
    }

    luxValue = null;
    luxCategory = null;
    weatherPreset = null;

    vehicles = [];
    logs = [];
    nextLogId = 1;
    nextVehicleId = 1;
  }

  function recordLog(
    machine: MachineKind,
    res: TransitionResult<AnyState, AnyInput, AnyOutput>,
    zoneId?: string,
  ): void {
    const output =
      typeof res.output === 'object' ? { ...res.output } : res.output;
    logs.push({
      id: nextLogId++,
      timestamp: Date.now(),
      machine,
      ...(zoneId !== undefined ? { zoneId } : {}),
      fromState: res.fromState,
      input: res.input,
      toState: res.toState,
      output,
    });
  }

  function hasVehicleInZone(zoneId: string): boolean {
    return vehicles.some((v) => v.zoneId === zoneId);
  }

  // deterministic 2n+1 step: lux -> ir -> main(lux+ir) -> binary OR advance -> main(advance) -> med pass
  function runSimulationStep(options: StepOptions = {}): void {
    const { logLux = false, touchedZones } = options;

    // 1. step 1 global lux machine
    if (luxCategory !== null) {
      const luxRes = luxMachine.step(luxCategory);
      if (logLux || luxRes.fromState !== luxRes.toState) {
        recordLog('lux', luxRes);
      }
    }
    const luxOutput = luxMachine.getOutput();

    // 2. step lahat ng N ir machines
    const irOutputs: Record<string, IROutput> = {};
    for (const zone of zones) {
      const input = hasVehicleInZone(zone.id) ? 'DETECT' : 'CLEAR';
      const irRes = irMachines[zone.id].step(input);
      irOutputs[zone.id] = irRes.output;
      if (irRes.fromState !== irRes.toState || touchedZones?.has(zone.id)) {
        recordLog('ir', irRes, zone.id);
      }
    }

    // 3. feed global lux at local ir sa bawat zone main machine
    for (const zone of zones) {
      const main = mainMachines[zone.id];
      if (luxOutput !== 'WAIT') {
        const mainLuxRes = main.step(luxOutput);
        if (mainLuxRes.fromState !== mainLuxRes.toState || logLux) {
          recordLog('main', mainLuxRes, zone.id);
        }
      }

      const irSignal = irOutputs[zone.id];
      const mainIrRes = main.step(irSignal);
      if (
        mainIrRes.fromState !== mainIrRes.toState ||
        (irSignal === 'SIG_DETECT' && touchedZones?.has(zone.id))
      ) {
        recordLog('main', mainIrRes, zone.id);
      }
    }

    // 4. binary logical OR ng upstream advanceRequest bago mag-step sa step 5
    const advanceInputs: Record<string, MainInput> = {};
    for (const zone of zones) {
      const upstreamIds = upstreamMap.get(zone.id) ?? [];
      const hasRequest = upstreamIds.some(
        (upId) => mainMachines[upId].getOutput().advanceRequest === 1,
      );
      advanceInputs[zone.id] = hasRequest ? 'ADVANCE_IN' : 'ADVANCE_CLEAR';
    }

    // 5. feed advance_in / advance_clear sa bawat main machine
    for (const zone of zones) {
      const res = mainMachines[zone.id].step(advanceInputs[zone.id]);
      if (res.fromState !== res.toState) {
        recordLog('main', res, zone.id);
      }
    }

    // 6. post-clear lux pass: pag balik q3 habang med lux, kusa lilipat sa q2 (dim-mode)
    if (luxOutput === 'MED') {
      for (const zone of zones) {
        const main = mainMachines[zone.id];
        if (main.getState() === 'Baseline-Mode') {
          const res = main.step('MED');
          if (res.fromState !== res.toState) {
            recordLog('main', res, zone.id);
          }
        }
      }
    }
  }

  function applyLux(lux: number, preset: WeatherPreset | null): void {
    luxValue = lux;
    luxCategory = classifyLux(lux);
    weatherPreset = preset;
    runSimulationStep({ logLux: true });
  }

  function readZoneLights(): ZoneLightStatus[] {
    return zones.map((zone) => {
      const ir = irMachines[zone.id];
      const main = mainMachines[zone.id];
      const mainState = main.getState();
      const mainOutput = main.getOutput();

      return {
        zoneId: zone.id,
        label: zone.label,
        occupied: ir.getOutput() === 'SIG_DETECT',
        isAdvanceIlluminated: mainState === 'Advance-Illumination',
        level: mainOutput.zoneLight,
        advanceRequest: mainOutput.advanceRequest,
        irState: ir.getState(),
        irOutput: ir.getOutput(),
        mainState,
        mainOutput,
      };
    });
  }

  init(initialConfig);

  return {
    setRoadConfig(config: RoadConfig) {
      init(config);
    },

    reset() {
      init(roadConfig);
    },

    setLux(lux: number) {
      applyLux(lux, null);
    },

    setWeatherPreset(preset: WeatherPreset) {
      applyLux(getPresetLux(preset), preset);
    },

    spawnVehicle(zoneId?: string): Vehicle {
      const targetId = zoneId ?? getEntryZones(zones)[0]?.id;
      if (!targetId || !zoneMap.has(targetId)) {
        throw new Error(`Invalid zoneId for spawnVehicle: ${targetId}`);
      }

      const vehicle: Vehicle = { id: `V${nextVehicleId++}`, zoneId: targetId };
      vehicles.push(vehicle);
      runSimulationStep({ touchedZones: new Set([targetId]) });

      return { ...vehicle };
    },

    stepVehicle(vehicleId: string, nextZoneId?: string): Vehicle | null {
      const idx = vehicles.findIndex((v) => v.id === vehicleId);
      if (idx === -1) {
        throw new Error(`Vehicle not found: ${vehicleId}`);
      }

      const vehicle = vehicles[idx];
      const fromZoneId = vehicle.zoneId;
      const fromZone = zoneMap.get(fromZoneId)!;

      let targetZoneId: string | undefined;
      if (nextZoneId !== undefined) {
        if (!fromZone.nextZones.includes(nextZoneId)) {
          throw new Error(
            `Zone ${nextZoneId} is not reachable from ${fromZoneId} (allowed: ${fromZone.nextZones.join(', ') || 'none'})`,
          );
        }
        targetZoneId = nextZoneId;
      } else {
        targetZoneId = fromZone.nextZones[0];
      }

      if (targetZoneId) {
        vehicle.zoneId = targetZoneId;
      } else {
        vehicles.splice(idx, 1);
      }

      const touched = new Set<string>([fromZoneId]);
      if (targetZoneId) touched.add(targetZoneId);
      runSimulationStep({ touchedZones: touched });

      return targetZoneId ? { ...vehicle } : null;
    },

    stepAllVehicles(): void {
      if (vehicles.length === 0) return;

      const touched = new Set<string>();
      const remaining: Vehicle[] = [];
      let moved = false;

      for (const vehicle of vehicles) {
        const fromZone = zoneMap.get(vehicle.zoneId)!;

        // wag muna pumili ng exit kusa pag nasa branching zone (tulad ng center)
        if (fromZone.nextZones.length > 1) {
          remaining.push(vehicle);
          continue;
        }

        moved = true;
        touched.add(vehicle.zoneId);
        const targetZoneId = fromZone.nextZones[0];

        if (targetZoneId) {
          vehicle.zoneId = targetZoneId;
          touched.add(targetZoneId);
          remaining.push(vehicle);
        }
      }

      if (!moved) return;

      vehicles = remaining;
      runSimulationStep({ touchedZones: touched });
    },

    removeVehicle(vehicleId: string): void {
      const idx = vehicles.findIndex((v) => v.id === vehicleId);
      if (idx === -1) {
        throw new Error(`Vehicle not found: ${vehicleId}`);
      }

      const [removed] = vehicles.splice(idx, 1);
      runSimulationStep({ touchedZones: new Set([removed.zoneId]) });
    },

    step(): void {
      runSimulationStep();
    },

    getSnapshot(): SimulationSnapshot {
      const mainStates: Record<string, MainState> = {};
      const mainOutputs: Record<string, MainOutput> = {};
      for (const zone of zones) {
        mainStates[zone.id] = mainMachines[zone.id].getState();
        mainOutputs[zone.id] = mainMachines[zone.id].getOutput();
      }

      return {
        roadConfig: { ...roadConfig },
        zones: zones.map((z) => ({
          ...z,
          nextZones: [...z.nextZones],
          advanceTargets: [...z.advanceTargets],
        })),
        luxValue,
        luxCategory,
        weatherPreset,
        luxState: luxMachine.getState(),
        luxOutput: luxMachine.getOutput(),
        mainStates,
        mainOutputs,
        vehicles: vehicles.map((v) => ({ ...v })),
        zoneLights: readZoneLights(),
        logs: logs.map((entry) => ({
          ...entry,
          output:
            typeof entry.output === 'object' ? { ...entry.output } : entry.output,
        })),
      };
    },

    getGraphs(): SimulationGraphs {
      const zoneLights = readZoneLights();
      const ir: SimulationGraphs['ir'] = {};
      const main: SimulationGraphs['main'] = {};

      for (const zone of zones) {
        const irMachine = irMachines[zone.id];
        ir[zone.id] = buildIRGraph(
          zone.id,
          irMachine.getState(),
          irMachine.getLastTransition(),
        );

        const mainMachine = mainMachines[zone.id];
        main[zone.id] = buildMainGraph(
          zone.id,
          mainMachine.getState(),
          mainMachine.getLastTransition(),
        );
      }

      return {
        lux: buildLuxGraph(luxMachine.getState(), luxMachine.getLastTransition()),
        ir,
        main,
        road: buildRoadGraph(roadConfig.type, zones, zoneLights),
      };
    },

    getTransitionTables(): SimulationTransitionTables {
      const ir: SimulationTransitionTables['ir'] = {};
      const main: SimulationTransitionTables['main'] = {};

      for (const zone of zones) {
        const irMachine = irMachines[zone.id];
        ir[zone.id] = buildIRTable(
          zone.id,
          irMachine.getState(),
          irMachine.getLastTransition(),
        );

        const mainMachine = mainMachines[zone.id];
        main[zone.id] = buildMainTable(
          zone.id,
          mainMachine.getState(),
          mainMachine.getLastTransition(),
        );
      }

      return {
        lux: buildLuxTable(luxMachine.getState(), luxMachine.getLastTransition()),
        ir,
        main,
      };
    },

    getLogs(): TransitionLogEntry[] {
      return logs.map((entry) => ({
        ...entry,
        output:
          typeof entry.output === 'object' ? { ...entry.output } : entry.output,
      }));
    },
  };
}
