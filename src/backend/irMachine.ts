import type {
  IRInput,
  IROutput,
  IRState,
  LastTransition,
  TransitionResult,
} from './types';

export const IR_STATES: readonly IRState[] = ['Zone Clear', 'Zone Occupied'];

export const IR_INPUTS: readonly IRInput[] = ['CLEAR', 'DETECT'];

export const IR_INITIAL_STATE: IRState = 'Zone Clear';

export const IR_OUTPUTS: Record<IRState, IROutput> = {
  'Zone Clear': 'SIG_CLEAR',
  'Zone Occupied': 'SIG_DETECT',
};

export const IR_TRANSITIONS: Record<IRState, Record<IRInput, IRState>> = {
  'Zone Clear': {
    CLEAR: 'Zone Clear',
    DETECT: 'Zone Occupied',
  },
  'Zone Occupied': {
    CLEAR: 'Zone Clear',
    DETECT: 'Zone Occupied',
  },
};

export interface IRMachine {
  readonly zoneId: string;
  getState: () => IRState;
  getOutput: () => IROutput;
  getLastTransition: () => LastTransition<IRState, IRInput> | null;
  step: (input: IRInput) => TransitionResult<IRState, IRInput, IROutput>;
  reset: () => void;
}

export function createIRMachine(zoneId: string): IRMachine {
  let state: IRState = IR_INITIAL_STATE;
  let lastTransition: LastTransition<IRState, IRInput> | null = null;

  return {
    zoneId,
    getState: () => state,
    getOutput: () => IR_OUTPUTS[state],
    getLastTransition: () => lastTransition,
    step(input: IRInput) {
      const fromState = state;
      const toState = IR_TRANSITIONS[fromState][input];
      state = toState;
      lastTransition = { from: fromState, to: toState, input };

      return {
        fromState,
        input,
        toState,
        output: IR_OUTPUTS[toState],
      };
    },
    reset() {
      state = IR_INITIAL_STATE;
      lastTransition = null;
    },
  };
}
