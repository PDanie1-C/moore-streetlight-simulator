import type {
  LastTransition,
  MainInput,
  MainOutput,
  MainState,
  TransitionResult,
} from './types';

export const MAIN_STATES: readonly MainState[] = [
  'Check',
  'Daytime',
  'Dim-Mode',
  'Baseline-Mode',
  'Object-Detected',
  'Advance-Illumination',
];

export const MAIN_INPUTS: readonly MainInput[] = [
  'HIGH',
  'MED',
  'LOW',
  'SIG_DETECT',
  'SIG_CLEAR',
  'ADVANCE_IN',
  'ADVANCE_CLEAR',
];

export const MAIN_INITIAL_STATE: MainState = 'Check';

export const MAIN_OUTPUTS: Record<MainState, MainOutput> = {
  Check: { zoneLight: 'off', advanceRequest: 0 },
  Daytime: { zoneLight: 'off', advanceRequest: 0 },
  'Dim-Mode': { zoneLight: 'dim', advanceRequest: 0 },
  'Baseline-Mode': { zoneLight: 'normal', advanceRequest: 0 },
  'Object-Detected': { zoneLight: 'full', advanceRequest: 1 },
  'Advance-Illumination': { zoneLight: 'full', advanceRequest: 0 },
};

// ung mga wala sa table (Ø) automatic magiging self-loop sa resolveMainTransition
export const MAIN_DEFINED_TRANSITIONS: Record<
  MainState,
  Partial<Record<MainInput, MainState>>
> = {
  Check: {
    HIGH: 'Daytime',
    MED: 'Dim-Mode',
    LOW: 'Baseline-Mode',
  },
  Daytime: {
    HIGH: 'Daytime',
    MED: 'Dim-Mode',
    LOW: 'Baseline-Mode',
  },
  'Dim-Mode': {
    HIGH: 'Daytime',
    MED: 'Dim-Mode',
    LOW: 'Baseline-Mode',
    SIG_DETECT: 'Object-Detected',
    ADVANCE_IN: 'Advance-Illumination',
  },
  'Baseline-Mode': {
    HIGH: 'Daytime',
    MED: 'Dim-Mode',
    LOW: 'Baseline-Mode',
    SIG_DETECT: 'Object-Detected',
    ADVANCE_IN: 'Advance-Illumination',
  },
  // mas priority ung local detection kaysa advance_in / advance_clear
  'Object-Detected': {
    HIGH: 'Daytime',
    SIG_DETECT: 'Object-Detected',
    SIG_CLEAR: 'Baseline-Mode',
  },
  // walang sasakyan dito sa q5 kaya advance_clear lang ang makakapagbalik sa q3
  'Advance-Illumination': {
    HIGH: 'Daytime',
    SIG_DETECT: 'Object-Detected',
    ADVANCE_IN: 'Advance-Illumination',
    ADVANCE_CLEAR: 'Baseline-Mode',
  },
};

export function resolveMainTransition(state: MainState, input: MainInput): MainState {
  return MAIN_DEFINED_TRANSITIONS[state][input] ?? state;
}

export interface MainMooreMachine {
  readonly zoneId?: string;
  getState: () => MainState;
  getOutput: () => MainOutput;
  getLastTransition: () => LastTransition<MainState, MainInput> | null;
  step: (input: MainInput) => TransitionResult<MainState, MainInput, MainOutput>;
  reset: () => void;
}

export type MainMachine = MainMooreMachine;

export function createMainMachine(zoneId?: string): MainMooreMachine {
  let state: MainState = MAIN_INITIAL_STATE;
  let lastTransition: LastTransition<MainState, MainInput> | null = null;

  return {
    ...(zoneId !== undefined ? { zoneId } : {}),
    getState: () => state,
    getOutput: () => ({ ...MAIN_OUTPUTS[state] }),
    getLastTransition: () => lastTransition,
    step(input: MainInput) {
      const fromState = state;
      const toState = resolveMainTransition(fromState, input);
      state = toState;
      lastTransition = { from: fromState, to: toState, input };

      return {
        fromState,
        input,
        toState,
        output: { ...MAIN_OUTPUTS[toState] },
      };
    },
    reset() {
      state = MAIN_INITIAL_STATE;
      lastTransition = null;
    },
  };
}
