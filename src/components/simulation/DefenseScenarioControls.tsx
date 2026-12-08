
import { useState } from 'react';

import type {
  ScenarioDefinition,
  ScenarioRunResult,
} from '../../backend/types';

import type { ScenarioRunner } from '../../backend/scenarios';

interface Props {
  scenarios: readonly ScenarioDefinition[];

  progress: ReturnType<ScenarioRunner['getProgress']> | null;
  result: ScenarioRunResult | null;

  startScenario: (scenario: ScenarioDefinition) => void;
  nextScenarioStep: () => void;
  runRemainingScenarioSteps: () => void;
  resetScenario: () => void;
}

function DefenseScenarioControls({
  scenarios,
  progress,
  result,
  startScenario,
  nextScenarioStep,
  runRemainingScenarioSteps,
  resetScenario,
}: Props) {
  const [selectedScenarioId, setSelectedScenarioId] =
    useState(scenarios[0]?.id ?? '');

  const selectedScenario = scenarios.find(
    (scenario) => scenario.id === selectedScenarioId
  );

  const isStarted = progress !== null;
  const isDone =
    progress !== null && progress.current >= progress.total;

  const handleStart = () => {
    if (!selectedScenario) return;
    startScenario(selectedScenario);
  };

  return (
    <section className="rounded-xl border border-slate-200 p-4 space-y-5">

      {/* Header */}
      <div>
        <h4 className="font-semibold text-slate-800">
          Defense Scenario Runner
        </h4>

        <p className="mt-1 text-xs text-slate-500">
          Execute predefined scenarios and verify the expected
          behavior of the coordinated Moore machines.
        </p>
      </div>

      {/* Scenario Selection */}
      <div className="space-y-2">
        <label
          htmlFor="scenario-select"
          className="text-sm font-medium text-slate-700"
        >
          Select Defense Scenario
        </label>

        <select
          id="scenario-select"
          value={selectedScenarioId}
          onChange={(event) => {
							resetScenario();
							setSelectedScenarioId(event.target.value);
            }
					}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
        >
          {scenarios.map((scenario) => (
            <option key={scenario.id} value={scenario.id}>
              {scenario.title}
            </option>
          ))}
        </select>

        {selectedScenario && (
          <p className="text-xs leading-relaxed text-slate-500">
            {selectedScenario.description}
          </p>
        )}
      </div>

      {/* Execution Buttons */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <button
          type="button"
          onClick={handleStart}
          disabled={!selectedScenario}
          className="rounded-lg bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-40"
        >
          Start
        </button>

        <button
          type="button"
          onClick={nextScenarioStep}
          disabled={!isStarted || isDone}
          className="rounded-lg border border-slate-300 px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
        >
          Next Step
        </button>

        <button
          type="button"
          onClick={runRemainingScenarioSteps}
          disabled={!isStarted || isDone}
          className="rounded-lg border border-slate-300 px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
        >
          Run All
        </button>

        <button
          type="button"
          onClick={resetScenario}
          disabled={!isStarted}
          className="rounded-lg border border-red-200 px-3 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-40"
        >
          Reset
        </button>
      </div>

      {/* Empty State */}
      {!isStarted && (
        <div className="rounded-lg border-2 border-dashed border-slate-200 p-5 text-center">
          <p className="text-sm font-semibold text-slate-600">
            No scenario running
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Select a scenario and press Start to begin execution.
          </p>
        </div>
      )}

      {/* Progress and Results */}
      {isStarted && progress && (
        <div className="space-y-4">

          {/* Progress */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-700">
                Execution Progress
              </p>

              <span className="text-xs font-semibold text-slate-500">
                {progress.current} / {progress.total}
              </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{
                  width: `${
                    progress.total > 0
                      ? (progress.current / progress.total) * 100
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          {/* Scenario Steps */}
          <div className="space-y-2">
            <h5 className="text-sm font-semibold text-slate-700">
              Scenario Steps
            </h5>

            {selectedScenario?.steps.map((step, index) => {
              const stepNumber = index + 1;

              const stepResult = progress.results.find(
                (item) => item.step === stepNumber
              );

              return (
                <div
                  key={stepNumber}
                  className="rounded-lg border border-slate-200 p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                        {stepNumber}
                      </span>

                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          {step.label}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          Expected full zones:{' '}
                          {step.expected.fullZones.join(', ') || 'None'}
                        </p>
                      </div>
                    </div>

                    {stepResult ? (
                      <span
                        className={`rounded-full px-2 py-1 text-[10px] font-bold ${
                          stepResult.passed
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {stepResult.passed ? 'PASS' : 'FAIL'}
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">
                        Pending
                      </span>
                    )}
                  </div>

                  {/* Verification Details */}
                  {stepResult && (
                    <div className="mt-3 grid gap-3 rounded-md bg-slate-50 p-3 sm:grid-cols-2">

                      <div>
                        <p className="mb-1 text-[10px] font-bold uppercase text-slate-500">
                          Expected
                        </p>

                        <p className="text-xs text-slate-700">
                          Full Zones:{' '}
                          {stepResult.expected.fullZones.join(', ') || 'None'}
                        </p>

                        {stepResult.expected.requestingZones && (
                          <p className="text-xs text-slate-700">
                            Requesting (q4):{' '}
                            {stepResult.expected.requestingZones.join(', ') ||
                              'None'}
                          </p>
                        )}

                        {stepResult.expected.zoneStates && (
                          <p className="text-xs text-slate-700">
                            States:{' '}
                            {Object.entries(stepResult.expected.zoneStates)
                              .map(([z, s]) => `${z}=${s}`)
                              .join(', ')}
                          </p>
                        )}
                      </div>

                      <div>
                        <p className="mb-1 text-[10px] font-bold uppercase text-slate-500">
                          Actual
                        </p>

                        <p className="text-xs text-slate-700">
                          Full Zones:{' '}
                          {stepResult.actual.fullZones.join(', ') || 'None'}
                        </p>

                        <p className="text-xs text-slate-700">
                          Requesting (q4):{' '}
                          {stepResult.actual.requestingZones.join(', ') ||
                            'None'}
                        </p>

                        {stepResult.expected.zoneStates && (
                          <p className="text-xs text-slate-700">
                            States:{' '}
                            {Object.keys(stepResult.expected.zoneStates)
                              .map(
                                (z) => `${z}=${stepResult.actual.zoneStates[z]}`,
                              )
                              .join(', ')}
                          </p>
                        )}
                      </div>

                      {stepResult.mismatches.length > 0 && (
                        <div className="sm:col-span-2">
                          <p className="text-xs font-bold text-red-700">
                            Mismatches
                          </p>

                          <ul className="mt-1 list-inside list-disc text-xs text-red-600">
                            {stepResult.mismatches.map((mismatch, i) => (
                              <li key={i}>{mismatch}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Final Result */}
          {result && (
            <div
              className={`rounded-lg border p-4 ${
                result.passed
                  ? 'border-emerald-200 bg-emerald-50'
                  : 'border-red-200 bg-red-50'
              }`}
            >
              <h5
                className={`text-sm font-bold ${
                  result.passed
                    ? 'text-emerald-800'
                    : 'text-red-800'
                }`}
              >
                {result.passed
                  ? 'Scenario Passed!'
                  : 'Scenario Failed'}
              </h5>

              <p className="mt-1 text-xs text-slate-600">
                {result.steps.filter((step) => step.passed).length}
                {' / '}
                {result.steps.length} steps passed verification.
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default DefenseScenarioControls;