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
];

export const MAIN_INPUTS: readonly MainInput[] = [
  'HIGH',
  'MED',
  'LOW',
  'SIG_DETECT',
  'SIG_CLEAR',
];

export const MAIN_INITIAL_STATE: MainState = 'Check';

export const MAIN_OUTPUTS: Record<MainState, MainOutput> = {
  Check: 'check_sensor',
  Daytime: 'lights_off',
  'Dim-Mode': 'lights_dim',
  'Baseline-Mode': 'lights_normal',
  'Object-Detected': 'advance_illumination',
};

// Yung mga wala sa table (Ø) automatic magiging self-loop sa resolveMainTransition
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
  },
  'Baseline-Mode': {
    HIGH: 'Daytime',
    MED: 'Dim-Mode',
    LOW: 'Baseline-Mode',
    SIG_DETECT: 'Object-Detected',
  },
  'Object-Detected': {
    HIGH: 'Daytime',
    SIG_DETECT: 'Object-Detected',
    SIG_CLEAR: 'Baseline-Mode',
  },
};

export function resolveMainTransition(state: MainState, input: MainInput): MainState {
  return MAIN_DEFINED_TRANSITIONS[state][input] ?? state;
}

export interface MainMachine {
  getState: () => MainState;
  getOutput: () => MainOutput;
  getLastTransition: () => LastTransition<MainState, MainInput> | null;
  step: (input: MainInput) => TransitionResult<MainState, MainInput, MainOutput>;
  reset: () => void;
}

export function createMainMachine(): MainMachine {
  let state: MainState = MAIN_INITIAL_STATE;
  let lastTransition: LastTransition<MainState, MainInput> | null = null;

  return {
    getState: () => state,
    getOutput: () => MAIN_OUTPUTS[state],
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
        output: MAIN_OUTPUTS[toState],
      };
    },
    reset() {
      state = MAIN_INITIAL_STATE;
      lastTransition = null;
    },
  };
}
