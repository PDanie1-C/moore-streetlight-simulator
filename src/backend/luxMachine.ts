import type {
  LastTransition,
  LuxInput,
  LuxOutput,
  LuxState,
  TransitionResult,
} from './types';

export const LUX_STATES: readonly LuxState[] = [
  'Start',
  'Bright',
  'Moderate',
  'Dark',
];

export const LUX_INPUTS: readonly LuxInput[] = [
  'HIGH LUX',
  'MED LUX',
  'LOW LUX',
];

export const LUX_INITIAL_STATE: LuxState = 'Start';

export const LUX_OUTPUTS: Record<LuxState, LuxOutput> = {
  Start: 'WAIT',
  Bright: 'HIGH',
  Moderate: 'MED',
  Dark: 'LOW',
};

const LUX_INPUT_TARGET: Record<LuxInput, LuxState> = {
  'HIGH LUX': 'Bright',
  'MED LUX': 'Moderate',
  'LOW LUX': 'Dark',
};

export const LUX_TRANSITIONS: Record<LuxState, Record<LuxInput, LuxState>> = {
  Start: { ...LUX_INPUT_TARGET },
  Bright: { ...LUX_INPUT_TARGET },
  Moderate: { ...LUX_INPUT_TARGET },
  Dark: { ...LUX_INPUT_TARGET },
};

export interface LuxMachine {
  getState: () => LuxState;
  getOutput: () => LuxOutput;
  getLastTransition: () => LastTransition<LuxState, LuxInput> | null;
  step: (input: LuxInput) => TransitionResult<LuxState, LuxInput, LuxOutput>;
  reset: () => void;
}

export function createLuxMachine(): LuxMachine {
  let state: LuxState = LUX_INITIAL_STATE;
  let lastTransition: LastTransition<LuxState, LuxInput> | null = null;

  return {
    getState: () => state,
    getOutput: () => LUX_OUTPUTS[state],
    getLastTransition: () => lastTransition,
    step(input: LuxInput) {
      const fromState = state;
      const toState = LUX_TRANSITIONS[fromState][input];
      state = toState;
      lastTransition = { from: fromState, to: toState, input };

      return {
        fromState,
        input,
        toState,
        output: LUX_OUTPUTS[toState],
      };
    },
    reset() {
      state = LUX_INITIAL_STATE;
      lastTransition = null;
    },
  };
}
