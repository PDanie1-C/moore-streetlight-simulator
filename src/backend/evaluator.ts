import {
  createIRMachine,
  IR_INITIAL_STATE,
  IR_OUTPUTS,
  IR_TRANSITIONS,
  type IRMachine,
} from './irMachine';
import { classifyLux, getPresetLux } from './luxClassifier';
import {
  createLuxMachine,
  LUX_INITIAL_STATE,
  LUX_OUTPUTS,
  LUX_TRANSITIONS,
} from './luxMachine';
import {
  createMainMachine,
  MAIN_INITIAL_STATE,
  MAIN_OUTPUTS,
  resolveMainTransition,
  type MainMooreMachine,
} from './mainMachine';
import { buildRoad } from './roadBuilder';
import type {
  CoupledEvent,
  CoupledTraceResult,
  CoupledTraceStep,
  EvaluationResult,
  EvaluationStep,
  IRInput,
  IROutput,
  IRState,
  LuxInput,
  LuxOutput,
  LuxState,
  MainInput,
  MainOutput,
  MainState,
  RoadConfig,
  TransitionResult,
} from './types';

function cloneOutput<O>(output: O): O {
  return typeof output === 'object' && output !== null ? { ...output } : output;
}

// sa moore machine (pati jflap 7.1), n inputs = n + 1 states at outputs simula q0 / λ(q0)
function evaluateSequence<S extends string, I extends string, O>(
  initialState: S,
  outputsMap: Record<S, O>,
  transition: (state: S, input: I) => S,
  inputs: readonly I[],
): EvaluationResult<S, I, O> {
  const initialOutput = cloneOutput(outputsMap[initialState]);
  const states: S[] = [initialState];
  const outputs: O[] = [cloneOutput(initialOutput)];
  const steps: EvaluationStep<S, I, O>[] = [];

  let currentState = initialState;

  for (let i = 0; i < inputs.length; i++) {
    const input = inputs[i];
    const toState = transition(currentState, input);
    const output = cloneOutput(outputsMap[toState]);

    steps.push({
      step: i + 1,
      fromState: currentState,
      input,
      toState,
      output,
    });

    states.push(toState);
    outputs.push(cloneOutput(output));
    currentState = toState;
  }

  return {
    initialState,
    initialOutput,
    inputs: [...inputs],
    states,
    outputs,
    steps,
    finalState: currentState,
    finalOutput: cloneOutput(outputsMap[currentState]),
  };
}

export function evaluateLuxSequence(
  inputs: readonly LuxInput[],
): EvaluationResult<LuxState, LuxInput, LuxOutput> {
  return evaluateSequence(
    LUX_INITIAL_STATE,
    LUX_OUTPUTS,
    (state, input) => LUX_TRANSITIONS[state][input],
    inputs,
  );
}

export function evaluateIRSequence(
  inputs: readonly IRInput[],
): EvaluationResult<IRState, IRInput, IROutput> {
  return evaluateSequence(
    IR_INITIAL_STATE,
    IR_OUTPUTS,
    (state, input) => IR_TRANSITIONS[state][input],
    inputs,
  );
}

export function evaluateMainSequence(
  inputs: readonly MainInput[],
): EvaluationResult<MainState, MainInput, MainOutput> {
  return evaluateSequence(
    MAIN_INITIAL_STATE,
    MAIN_OUTPUTS,
    resolveMainTransition,
    inputs,
  );
}

// hiwalay sa live simulator para ma-trace ng pure ang 2n+1 step sequence
export function evaluateCoupledSequence(
  roadConfig: RoadConfig,
  events: readonly CoupledEvent[],
): CoupledTraceResult {
  const zones = buildRoad(roadConfig);
  const upstreamMap = new Map<string, string[]>(zones.map((z) => [z.id, []]));

  for (const zone of zones) {
    for (const targetId of zone.advanceTargets) {
      upstreamMap.get(targetId)?.push(zone.id);
    }
  }

  const luxMachine = createLuxMachine();
  const irMachines: Record<string, IRMachine> = {};
  const mainMachines: Record<string, MainMooreMachine> = {};
  const occupiedZones = new Set<string>();
  let currentLuxCategory: LuxInput | null = null;

  for (const zone of zones) {
    irMachines[zone.id] = createIRMachine(zone.id);
    mainMachines[zone.id] = createMainMachine(zone.id);
  }

  const readStates = (): Record<string, MainState> =>
    Object.fromEntries(zones.map((z) => [z.id, mainMachines[z.id].getState()]));

  const readOutputs = (): Record<string, MainOutput> =>
    Object.fromEntries(zones.map((z) => [z.id, mainMachines[z.id].getOutput()]));

  const steps: CoupledTraceStep[] = [];

  for (let i = 0; i < events.length; i++) {
    const event = events[i];
    let luxCategory: LuxInput | undefined;
    let luxTransition: TransitionResult<LuxState, LuxInput, LuxOutput> | undefined;

    if (event.type === 'lux' || event.type === 'preset') {
      const luxValue =
        event.type === 'preset' ? getPresetLux(event.preset) : event.value;
      luxCategory = classifyLux(luxValue);
      currentLuxCategory = luxCategory;
      luxTransition = luxMachine.step(luxCategory);
    } else {
      if (!irMachines[event.zoneId]) {
        throw new Error(`Invalid zoneId in coupled sequence: ${event.zoneId}`);
      }
      if (event.input === 'DETECT') {
        occupiedZones.add(event.zoneId);
      } else {
        occupiedZones.delete(event.zoneId);
      }
      if (currentLuxCategory !== null) {
        luxMachine.step(currentLuxCategory);
      }
    }

    const luxOutput = luxMachine.getOutput();
    const irTransitions: CoupledTraceStep['irTransitions'] = [];
    const mainTransitions: CoupledTraceStep['mainTransitions'] = [];

    const irOutputs: Record<string, IROutput> = {};
    for (const zone of zones) {
      const irInput: IRInput = occupiedZones.has(zone.id) ? 'DETECT' : 'CLEAR';
      const irRes = irMachines[zone.id].step(irInput);
      irOutputs[zone.id] = irRes.output;
      if (
        irRes.fromState !== irRes.toState ||
        (event.type === 'ir' && event.zoneId === zone.id)
      ) {
        irTransitions.push({ ...irRes, zoneId: zone.id });
      }
    }

    for (const zone of zones) {
      const main = mainMachines[zone.id];
      if (luxOutput !== 'WAIT') {
        const res = main.step(luxOutput);
        if (res.fromState !== res.toState || event.type !== 'ir') {
          mainTransitions.push({ ...res, zoneId: zone.id });
        }
      }

      const irRes = main.step(irOutputs[zone.id]);
      if (
        irRes.fromState !== irRes.toState ||
        (event.type === 'ir' && event.zoneId === zone.id)
      ) {
        mainTransitions.push({ ...irRes, zoneId: zone.id });
      }
    }

    const advanceInputs: Record<string, MainInput> = {};
    for (const zone of zones) {
      const upstreamIds = upstreamMap.get(zone.id) ?? [];
      const hasRequest = upstreamIds.some(
        (upId) => mainMachines[upId].getOutput().advanceRequest === 1,
      );
      advanceInputs[zone.id] = hasRequest ? 'ADVANCE_IN' : 'ADVANCE_CLEAR';
    }

    for (const zone of zones) {
      const res = mainMachines[zone.id].step(advanceInputs[zone.id]);
      if (res.fromState !== res.toState) {
        mainTransitions.push({ ...res, zoneId: zone.id });
      }
    }

    if (luxOutput === 'MED') {
      for (const zone of zones) {
        const main = mainMachines[zone.id];
        if (main.getState() === 'Baseline-Mode') {
          const res = main.step('MED');
          if (res.fromState !== res.toState) {
            mainTransitions.push({ ...res, zoneId: zone.id });
          }
        }
      }
    }

    steps.push({
      step: i + 1,
      event,
      ...(luxCategory !== undefined ? { luxCategory } : {}),
      ...(luxTransition !== undefined ? { luxTransition } : {}),
      irTransitions,
      mainTransitions,
      mainStates: readStates(),
      mainOutputs: readOutputs(),
    });
  }

  return {
    roadConfig: { ...roadConfig },
    zones: zones.map((z) => ({
      ...z,
      nextZones: [...z.nextZones],
      advanceTargets: [...z.advanceTargets],
    })),
    steps,
    finalMainStates: readStates(),
    finalMainOutputs: readOutputs(),
  };
}
