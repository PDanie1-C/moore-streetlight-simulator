import {
  evaluateCoupledSequence,
  evaluateIRSequence,
  evaluateLuxSequence,
  evaluateMainSequence,
} from './evaluator';
import { getMachineDefinitions, getTransitionTables } from './graphs';
import { exportLogsToCsv, exportLogsToJson } from './logExporter';
import { classifyLux } from './luxClassifier';
import {
  createScenarioRunner,
  DEFENSE_SCENARIOS,
  runAllScenarios,
} from './scenarios';
import { createSimulator, type StreetlightSimulator } from './simulator';
import { formatOutput } from './types';

function assertEqual<T>(actual: T, expected: T, label?: string): void {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a !== b) {
    throw new Error(
      `Assertion failed${label ? ` (${label})` : ''}: expected ${b}, got ${a}`,
    );
  }
}

function assertOk(condition: boolean, label?: string): void {
  if (!condition) {
    throw new Error(`Assertion failed${label ? ` (${label})` : ''}`);
  }
}

function printZoneOutputs(label: string, sim: StreetlightSimulator): void {
  const snap = sim.getSnapshot();
  const zones = snap.zoneLights
    .map((z) => {
      const marker = z.occupied ? '*' : z.isAdvanceIlluminated ? '+' : ' ';
      return `${z.zoneId}[${marker}${z.level},req=${z.advanceRequest}]`;
    })
    .join('  ');

  console.log(`  ${label} | Lux: ${snap.luxState} (${snap.luxOutput})`);
  console.log(`    Zones (*=q4, +=q5): ${zones}`);
}

let logCursor = 0;

function flushLogs(sim: StreetlightSimulator): void {
  const logs = sim.getLogs();
  for (let i = logCursor; i < logs.length; i++) {
    const l = logs[i];
    const tag = l.zoneId ? `${l.machine}:${l.zoneId}` : l.machine;
    console.log(
      `    [#${l.id} ${tag}] ${l.fromState} --(${l.input})--> ${l.toState} => ${formatOutput(l.output)}`,
    );
  }
  logCursor = logs.length;
}

console.log('=== 1. ANSI C136.10 Lux Classification ===');
assertEqual(classifyLux(0), 'LOW LUX');
assertEqual(classifyLux(16), 'LOW LUX');
assertEqual(classifyLux(17), 'MED LUX');
assertEqual(classifyLux(65), 'MED LUX');
assertEqual(classifyLux(66), 'HIGH LUX');
console.log('  Thresholds 0, 16, 17, 65, 66 passed.');

console.log('\n=== 2. 2N+1 3-Light Advance Illumination (Single-Lane, 5 Lights) ===');
const sim = createSimulator({ type: 'single-lane', lightCount: 5 });

// verify advanceTargets depth-3 topology
assertEqual(sim.getSnapshot().zones[0].advanceTargets, ['Z2', 'Z3', 'Z4']);
assertEqual(sim.getSnapshot().zones[1].advanceTargets, ['Z3', 'Z4', 'Z5']);
assertEqual(sim.getSnapshot().zones[4].advanceTargets, []);
assertEqual(sim.getSnapshot().luxState, 'Start');
assertEqual(sim.getSnapshot().mainStates.Z1, 'Check');
assertEqual(sim.getSnapshot().mainOutputs.Z1, { zoneLight: 'off', advanceRequest: 0 });

sim.setWeatherPreset('cloudy'); // MED lux -> all q2 (Dim-Mode)
flushLogs(sim);
assertEqual(sim.getSnapshot().mainStates, {
  Z1: 'Dim-Mode',
  Z2: 'Dim-Mode',
  Z3: 'Dim-Mode',
  Z4: 'Dim-Mode',
  Z5: 'Dim-Mode',
});

// car sa Z1 -> Z1=q4 (full,1), Z2..Z4=q5 (full,0), Z5=q2 (dim,0)
const car1 = sim.spawnVehicle('Z1');
flushLogs(sim);
printZoneOutputs('Car 1 at Z1 (MED lux)', sim);
assertEqual(sim.getSnapshot().mainStates, {
  Z1: 'Object-Detected',
  Z2: 'Advance-Illumination',
  Z3: 'Advance-Illumination',
  Z4: 'Advance-Illumination',
  Z5: 'Dim-Mode',
});
assertEqual(sim.getSnapshot().mainOutputs.Z1, { zoneLight: 'full', advanceRequest: 1 });
assertEqual(sim.getSnapshot().mainOutputs.Z2, { zoneLight: 'full', advanceRequest: 0 });
assertEqual(sim.getSnapshot().mainOutputs.Z3, { zoneLight: 'full', advanceRequest: 0 });
assertEqual(sim.getSnapshot().mainOutputs.Z4, { zoneLight: 'full', advanceRequest: 0 });
assertEqual(sim.getSnapshot().mainOutputs.Z5, { zoneLight: 'dim', advanceRequest: 0 });

console.log('\n=== 3. Two-Car Overlap (Binary OR, Non-Accumulating) ===');
const car2 = sim.spawnVehicle('Z2');
flushLogs(sim);
printZoneOutputs('Car 1 at Z1 + Car 2 at Z2', sim);
assertEqual(sim.getSnapshot().mainStates, {
  Z1: 'Object-Detected',
  Z2: 'Object-Detected',
  Z3: 'Advance-Illumination',
  Z4: 'Advance-Illumination',
  Z5: 'Advance-Illumination',
});
assertEqual(sim.getSnapshot().mainOutputs.Z2, { zoneLight: 'full', advanceRequest: 1 });
assertEqual(sim.getSnapshot().mainOutputs.Z3, { zoneLight: 'full', advanceRequest: 0 });
assertEqual(sim.getSnapshot().mainOutputs.Z5, { zoneLight: 'full', advanceRequest: 0 });

// alisin car2 muna, tapos alisin car1 -> dapat bumalik Z2..Z4 sa q3 then q2 dahil med lux
sim.removeVehicle(car2.id);
flushLogs(sim);
assertEqual(sim.getSnapshot().mainStates.Z2, 'Advance-Illumination');
assertEqual(sim.getSnapshot().mainStates.Z5, 'Dim-Mode');

sim.removeVehicle(car1.id);
flushLogs(sim);
printZoneOutputs('Cleared Z1 (MED lux -> q3 -> q2)', sim);
assertEqual(sim.getSnapshot().mainStates, {
  Z1: 'Dim-Mode',
  Z2: 'Dim-Mode',
  Z3: 'Dim-Mode',
  Z4: 'Dim-Mode',
  Z5: 'Dim-Mode',
});

console.log('\n=== 4. LOW Lux Clear (Returns to q3 Baseline-Mode) & HIGH Lux Override ===');
sim.setWeatherPreset('moonlit'); // LOW lux -> all q3
flushLogs(sim);
const nightCar = sim.spawnVehicle('Z1');
flushLogs(sim);
printZoneOutputs('Night car at Z1 (LOW lux)', sim);
assertEqual(sim.getSnapshot().mainStates, {
  Z1: 'Object-Detected',
  Z2: 'Advance-Illumination',
  Z3: 'Advance-Illumination',
  Z4: 'Advance-Illumination',
  Z5: 'Baseline-Mode',
});

sim.removeVehicle(nightCar.id);
flushLogs(sim);
printZoneOutputs('Cleared Z1 (LOW lux -> all q3)', sim);
assertEqual(sim.getSnapshot().mainStates, {
  Z1: 'Baseline-Mode',
  Z2: 'Baseline-Mode',
  Z3: 'Baseline-Mode',
  Z4: 'Baseline-Mode',
  Z5: 'Baseline-Mode',
});

// biglang umaraw -> daytime override sa lahat ng zones kahit nasa q4/q5
const dayCar = sim.spawnVehicle('Z1');
sim.setLux(200);
flushLogs(sim);
printZoneOutputs('HIGH lux override (200 lux)', sim);
assertEqual(sim.getSnapshot().mainStates, {
  Z1: 'Daytime',
  Z2: 'Daytime',
  Z3: 'Daytime',
  Z4: 'Daytime',
  Z5: 'Daytime',
});
assertOk(
  sim
    .getSnapshot()
    .zoneLights.every((z) => z.level === 'off' && z.advanceRequest === 0),
);
sim.removeVehicle(dayCar.id);

console.log('\n=== 5. Double-Lane & 4-Way Intersection (Config Reset) ===');
sim.setRoadConfig({ type: 'double-lane', lightsPerLane: 4 });
logCursor = 0;
assertEqual(sim.getLogs().length, 0);
assertEqual(sim.getSnapshot().mainStates.A1, 'Check');

sim.setWeatherPreset('cloudy');
sim.spawnVehicle('A1');
sim.spawnVehicle('B4');
flushLogs(sim);
printZoneOutputs('Double-lane A1 & B4', sim);
assertEqual(sim.getSnapshot().mainStates.A1, 'Object-Detected');
assertEqual(sim.getSnapshot().mainStates.A4, 'Advance-Illumination');
assertEqual(sim.getSnapshot().mainStates.B4, 'Object-Detected');
assertEqual(sim.getSnapshot().mainStates.B1, 'Advance-Illumination');

sim.setRoadConfig({ type: 'intersection' });
logCursor = 0;
sim.setWeatherPreset('foggy');
const intCar = sim.spawnVehicle('N_IN');
flushLogs(sim);
printZoneOutputs('Intersection N_IN (depth-3 lights CENTER + all 4 exits)', sim);
assertEqual(sim.getSnapshot().mainStates.N_IN, 'Object-Detected');
assertEqual(sim.getSnapshot().mainStates.CENTER, 'Advance-Illumination');
assertEqual(sim.getSnapshot().mainStates.N_OUT, 'Advance-Illumination');
assertEqual(sim.getSnapshot().mainStates.S_OUT, 'Advance-Illumination');
assertEqual(sim.getSnapshot().mainStates.E_OUT, 'Advance-Illumination');
assertEqual(sim.getSnapshot().mainStates.W_OUT, 'Advance-Illumination');
assertEqual(sim.getSnapshot().mainStates.S_IN, 'Dim-Mode');

sim.stepVehicle(intCar.id); // N_IN -> CENTER
sim.stepVehicle(intCar.id, 'E_OUT'); // CENTER -> E_OUT
flushLogs(sim);
printZoneOutputs('Intersection diverted to E_OUT', sim);
assertEqual(sim.getSnapshot().mainStates.E_OUT, 'Object-Detected');
assertEqual(sim.getSnapshot().mainStates.CENTER, 'Dim-Mode');
assertEqual(sim.getSnapshot().mainStates.N_OUT, 'Dim-Mode');

sim.stepVehicle(intCar.id); // exit
flushLogs(sim);
assertOk(
  Object.values(sim.getSnapshot().mainStates).every((s) => s === 'Dim-Mode'),
);

console.log('\n=== 6. Graph Data Export & Live 2D Transition Tables (2N+1) ===');
const graphs = sim.getGraphs();
const parsed = JSON.parse(JSON.stringify(graphs));
assertEqual(parsed.lux.activeState, 'Moderate');
assertEqual(Object.keys(parsed.ir).length, 9);
assertEqual(Object.keys(parsed.main).length, 9);
assertEqual(parsed.main.E_OUT.activeState, 'Dim-Mode');
assertEqual(parsed.main.E_OUT.activeOutput, { zoneLight: 'dim', advanceRequest: 0 });

const defs = getMachineDefinitions();
assertEqual(defs.main.states.length, 6);
assertEqual(defs.main.inputAlphabet.length, 7);
assertEqual(defs.main.outputs['Object-Detected'], {
  zoneLight: 'full',
  advanceRequest: 1,
});
assertEqual(defs.main.outputs['Advance-Illumination'], {
  zoneLight: 'full',
  advanceRequest: 0,
});

const tables = sim.getTransitionTables();
assertEqual(Object.keys(tables.main).length, 9);
const q4Row = tables.main.CENTER.rows.find((r) => r.state === 'Object-Detected')!;
const q5Row = tables.main.CENTER.rows.find((r) => r.state === 'Advance-Illumination')!;
assertEqual(q4Row.cells.find((c) => c.input === 'ADVANCE_CLEAR')!.isUndefined, true);
assertEqual(q5Row.cells.find((c) => c.input === 'SIG_CLEAR')!.isUndefined, true);
assertEqual(
  q5Row.cells.find((c) => c.input === 'ADVANCE_CLEAR')!.nextState,
  'Baseline-Mode',
);
assertEqual(
  getTransitionTables(sim.getGraphs()).main.CENTER.activeState,
  'Dim-Mode',
);
console.log(
  `  2N+1 graphs & tables verified (1 Lux + ${Object.keys(parsed.ir).length} IR + ${Object.keys(parsed.main).length} Main).`,
);

console.log('\n=== 7. Standalone 6-State Fast Run & Coupled 2N+1 Trace ===');
const emptyRun = evaluateMainSequence([]);
assertEqual(emptyRun.states, ['Check']);
assertEqual(emptyRun.outputs, [{ zoneLight: 'off', advanceRequest: 0 }]);

const luxRun = evaluateLuxSequence(['HIGH LUX', 'MED LUX', 'LOW LUX']);
assertEqual(luxRun.outputs, ['WAIT', 'HIGH', 'MED', 'LOW']);

const irRun = evaluateIRSequence(['DETECT', 'CLEAR']);
assertEqual(irRun.outputs, ['SIG_CLEAR', 'SIG_DETECT', 'SIG_CLEAR']);

const mainRun = evaluateMainSequence([
  'MED',
  'ADVANCE_IN',
  'SIG_CLEAR',
  'SIG_DETECT',
  'ADVANCE_CLEAR',
  'SIG_CLEAR',
  'HIGH',
]);
assertEqual(mainRun.states, [
  'Check',
  'Dim-Mode',
  'Advance-Illumination',
  'Advance-Illumination',
  'Object-Detected',
  'Object-Detected',
  'Baseline-Mode',
  'Daytime',
]);
assertEqual(mainRun.outputs, [
  { zoneLight: 'off', advanceRequest: 0 },
  { zoneLight: 'dim', advanceRequest: 0 },
  { zoneLight: 'full', advanceRequest: 0 },
  { zoneLight: 'full', advanceRequest: 0 },
  { zoneLight: 'full', advanceRequest: 1 },
  { zoneLight: 'full', advanceRequest: 1 },
  { zoneLight: 'normal', advanceRequest: 0 },
  { zoneLight: 'off', advanceRequest: 0 },
]);

const coupled = evaluateCoupledSequence(
  { type: 'single-lane', lightCount: 5 },
  [
    { type: 'preset', preset: 'moonlit' },
    { type: 'ir', zoneId: 'Z1', input: 'DETECT' },
    { type: 'ir', zoneId: 'Z2', input: 'DETECT' },
    { type: 'ir', zoneId: 'Z1', input: 'CLEAR' },
    { type: 'lux', value: 250 },
  ],
);
assertEqual(coupled.steps[1].mainStates, {
  Z1: 'Object-Detected',
  Z2: 'Advance-Illumination',
  Z3: 'Advance-Illumination',
  Z4: 'Advance-Illumination',
  Z5: 'Baseline-Mode',
});
assertEqual(coupled.steps[2].mainStates.Z2, 'Object-Detected');
assertEqual(coupled.steps[2].mainStates.Z5, 'Advance-Illumination');
assertEqual(coupled.finalMainStates, {
  Z1: 'Daytime',
  Z2: 'Daytime',
  Z3: 'Daytime',
  Z4: 'Daytime',
  Z5: 'Daytime',
});
console.log('  Standalone 6-state Fast Run & coupled 2N+1 trace passed.');

console.log('\n=== 8. Predefined Defense Scenarios ===');
const allScenarioResults = runAllScenarios();
assertEqual(allScenarioResults.length, DEFENSE_SCENARIOS.length);
for (const res of allScenarioResults) {
  assertOk(
    res.passed,
    `Scenario "${res.title}" failed: ${JSON.stringify(res.steps)}`,
  );
  console.log(`  [PASS] ${res.title} (${res.steps.length} steps)`);
}

const stepper = createScenarioRunner(DEFENSE_SCENARIOS[0]);
assertOk(stepper.nextStep()?.passed === true);
assertOk(stepper.runRemaining().passed);
assertEqual(stepper.isDone(), true);

console.log('\n=== 9. Log Exporter (CSV & JSON) ===');
const sampleLogs = sim.getLogs();
const csv = exportLogsToCsv(sampleLogs);
const csvLines = csv.split('\n');
assertEqual(
  csvLines[0],
  'id,timestamp,isoTime,machine,zoneId,fromState,input,toState,output',
);
assertEqual(csvLines.length, sampleLogs.length + 1);
assertOk(csv.includes('"(full, 1)"'), 'CSV should format MainOutput cleanly');

const jsonText = exportLogsToJson(sampleLogs);
assertEqual(JSON.parse(jsonText).length, sampleLogs.length);
console.log(
  `  Exported ${sampleLogs.length} logs (${csv.length} bytes CSV, ${jsonText.length} bytes JSON).`,
);

console.log('\nAll 2N+1 backend checks passed!');
