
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

  const neutralButtonStyle = {
    backgroundColor: 'var(--color-surface-elevated)',
    borderColor: 'var(--color-border)',
    color: 'var(--color-text)',
  };

  const goldButtonStyle = {
    backgroundColor: 'var(--color-primary)',
    borderColor: 'var(--color-primary)',
    color: 'var(--color-text-inverse)',
    boxShadow: '0 0 12px rgba(248, 208, 72, 0.25)',
  };

  return (
    <section
      className="space-y-4 rounded-xl border p-3 sm:p-4"
      style={{
        backgroundColor: 'var(--color-surface-panel)',
        borderColor: 'var(--color-border)',
      }}
    >
      {/* HEADER */}
      <div>
        <h4
          className="text-sm font-bold"
          style={{ color: 'var(--color-text)' }}
        >
          Defense Scenario Runner
        </h4>

        <p
          className="mt-1 text-xs leading-relaxed"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Execute predefined scenarios and verify the expected behavior
          of the coordinated Moore machines.
        </p>
      </div>

      {/* SCENARIO SELECTION */}
      <div className="space-y-1.5">
        <label
          htmlFor="scenario-select"
          className="block text-xs font-semibold"
          style={{ color: 'var(--color-text)' }}
        >
          Select Defense Scenario
        </label>

        <select
          id="scenario-select"
          value={selectedScenarioId}
          onChange={(event) => {
            resetScenario();
            setSelectedScenarioId(event.target.value);
          }}
          className="w-full rounded-lg border px-3 py-2 text-xs outline-none transition-colors focus:ring-2"
          style={{
            backgroundColor: 'var(--color-surface-inset)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-text)',
          }}
        >
          {scenarios.map((scenario) => (
            <option key={scenario.id} value={scenario.id}>
              {scenario.title}
            </option>
          ))}
        </select>

        {selectedScenario && (
          <p
            className="text-xs leading-relaxed"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {selectedScenario.description}
          </p>
        )}
      </div>

      {/* EXECUTION BUTTONS */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <button
          type="button"
          onClick={handleStart}
          disabled={!selectedScenario}
          className="rounded-lg border px-3 py-2 text-xs font-bold transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
          style={goldButtonStyle}
        >
          Start
        </button>

        <button
          type="button"
          onClick={nextScenarioStep}
          disabled={!isStarted || isDone}
          className="rounded-lg border px-3 py-2 text-xs font-semibold transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          style={neutralButtonStyle}
        >
          Next Step
        </button>

        <button
          type="button"
          onClick={runRemainingScenarioSteps}
          disabled={!isStarted || isDone}
          className="rounded-lg border px-3 py-2 text-xs font-semibold transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          style={neutralButtonStyle}
        >
          Run All
        </button>

        <button
          type="button"
          onClick={resetScenario}
          disabled={!isStarted}
          className="rounded-lg border px-3 py-2 text-xs font-semibold transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          style={{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-danger)',
            color: 'var(--color-danger)',
          }}
        >
          Reset
        </button>
      </div>

      {/* EMPTY STATE */}
      {!isStarted && (
        <div
          className="rounded-lg border-2 border-dashed p-5 text-center"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <p
            className="text-sm font-semibold"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            No scenario running
          </p>

          <p
            className="mt-1 text-xs"
            style={{ color: 'var(--color-text-muted)' }}
          >
            Select a scenario and press Start to begin execution.
          </p>
        </div>
      )}

      {/* PROGRESS AND RESULTS */}
      {isStarted && progress && (
        <div className="space-y-4">

          {/* EXECUTION PROGRESS */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p
                className="text-xs font-semibold"
                style={{ color: 'var(--color-text)' }}
              >
                Execution Progress
              </p>

              <span
                className="text-xs font-semibold tabular-nums"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                {progress.current} / {progress.total}
              </span>
            </div>

            <div
              className="h-2 overflow-hidden rounded-full"
              style={{ backgroundColor: 'var(--color-surface-elevated)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${
                    progress.total > 0
                      ? (progress.current / progress.total) * 100
                      : 0
                  }%`,
                  backgroundColor: 'var(--color-primary)',
                  boxShadow: '0 0 8px rgba(248, 208, 72, 0.4)',
                }}
              />
            </div>
          </div>

          {/* SCENARIO STEPS */}
          <div className="space-y-2">
            <h5
              className="text-xs font-semibold"
              style={{ color: 'var(--color-text)' }}
            >
              Scenario Steps
            </h5>

            {selectedScenario?.steps.map((step, index) => {
              const stepNumber = index + 1;

              const stepResult = progress.results.find(
                (item) => item.step === stepNumber
              );

              const expectedStates = step.expected.zoneStates
                ? Object.values(step.expected.zoneStates).join(', ')
                : '';

              return (
                <div
                  key={stepNumber}
                  className="rounded-lg border p-2.5"
                  style={{
                    backgroundColor: 'var(--color-surface-elevated)',
                    borderColor: 'var(--color-border)',
                  }}
                >
                  <div className="flex items-start justify-between gap-2">

                    {/* STEP INFORMATION */}
                    <div className="flex min-w-0 items-start gap-2">
                      <span
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold"
                        style={{
                          backgroundColor: 'var(--color-surface-hover)',
                          color: 'var(--color-text)',
                        }}
                      >
                        {stepNumber}
                      </span>

                      <div className="min-w-0">
                        <p
                          className="text-xs font-semibold leading-relaxed"
                          style={{ color: 'var(--color-text)' }}
                        >
                          {step.label}
                        </p>

                        <p
                          className="mt-0.5 text-[11px] leading-relaxed"
                          style={{ color: 'var(--color-text-secondary)' }}
                        >
                          Expected state:{' '}
                          {expectedStates ||
                            step.expected.fullZones.join(', ') ||
                            'None'}
                        </p>
                      </div>
                    </div>

                    {/* STEP STATUS */}
                    {stepResult ? (
                      <span
                        className="shrink-0 rounded-full border px-2 py-1 text-[10px] font-bold"
                        style={{
                          backgroundColor: stepResult.passed
                            ? 'color-mix(in srgb, var(--color-success) 15%, transparent)'
                            : 'color-mix(in srgb, var(--color-danger) 15%, transparent)',
                          borderColor: stepResult.passed
                            ? 'var(--color-success)'
                            : 'var(--color-danger)',
                          color: stepResult.passed
                            ? 'var(--color-success)'
                            : 'var(--color-danger)',
                        }}
                      >
                        {stepResult.passed ? 'PASS' : 'FAIL'}
                      </span>
                    ) : (
                      <span
                        className="shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold"
                        style={{
                          backgroundColor: 'var(--color-surface-hover)',
                          color: 'var(--color-text-muted)',
                        }}
                      >
                        Pending
                      </span>
                    )}
                  </div>

                  {/* VERIFICATION DETAILS */}
                  {stepResult && (
                    <div
                      className="mt-3 grid gap-3 rounded-md border p-3 sm:grid-cols-2"
                      style={{
                        backgroundColor: 'var(--color-surface-inset)',
                        borderColor: 'var(--color-border-subtle)',
                      }}
                    >
                      {/* EXPECTED */}
                      <div>
                        <p
                          className="mb-1 text-[10px] font-bold uppercase tracking-wide"
                          style={{ color: 'var(--color-text-muted)' }}
                        >
                          Expected
                        </p>

                        <p
                          className="text-xs"
                          style={{ color: 'var(--color-text-secondary)' }}
                        >
                          Full Zones:{' '}
                          {stepResult.expected.fullZones.join(', ') || 'None'}
                        </p>

                        {stepResult.expected.requestingZones && (
                          <p
                            className="mt-1 text-xs"
                            style={{ color: 'var(--color-text-secondary)' }}
                          >
                            Requesting (q4):{' '}
                            {stepResult.expected.requestingZones.join(', ') || 'None'}
                          </p>
                        )}

                        {stepResult.expected.zoneStates && (
                          <p
                            className="mt-1 text-xs"
                            style={{ color: 'var(--color-text-secondary)' }}
                          >
                            States:{' '}
                            {Object.entries(stepResult.expected.zoneStates)
                              .map(([zone, state]) => `${zone}=${state}`)
                              .join(', ')}
                          </p>
                        )}
                      </div>

                      {/* ACTUAL */}
                      <div>
                        <p
                          className="mb-1 text-[10px] font-bold uppercase tracking-wide"
                          style={{ color: 'var(--color-text-muted)' }}
                        >
                          Actual
                        </p>

                        <p
                          className="text-xs"
                          style={{ color: 'var(--color-text-secondary)' }}
                        >
                          Full Zones:{' '}
                          {stepResult.actual.fullZones.join(', ') || 'None'}
                        </p>

                        <p
                          className="mt-1 text-xs"
                          style={{ color: 'var(--color-text-secondary)' }}
                        >
                          Requesting (q4):{' '}
                          {stepResult.actual.requestingZones.join(', ') || 'None'}
                        </p>

                        {stepResult.expected.zoneStates && (
                          <p
                            className="mt-1 text-xs"
                            style={{ color: 'var(--color-text-secondary)' }}
                          >
                            States:{' '}
                            {Object.keys(stepResult.expected.zoneStates)
                              .map(
                                (zone) =>
                                  `${zone}=${stepResult.actual.zoneStates[zone]}`
                              )
                              .join(', ')}
                          </p>
                        )}
                      </div>

                      {/* MISMATCHES */}
                      {stepResult.mismatches.length > 0 && (
                        <div className="sm:col-span-2">
                          <p
                            className="text-xs font-bold"
                            style={{ color: 'var(--color-danger)' }}
                          >
                            Mismatches
                          </p>

                          <ul
                            className="mt-1 list-inside list-disc text-xs"
                            style={{ color: 'var(--color-danger)' }}
                          >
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

          {/* FINAL RESULT */}
          {result && (
            <div
              className="rounded-lg border p-3"
              style={{
                backgroundColor: result.passed
                  ? 'color-mix(in srgb, var(--color-success) 10%, var(--color-surface))'
                  : 'color-mix(in srgb, var(--color-danger) 10%, var(--color-surface))',
                borderColor: result.passed
                  ? 'var(--color-success)'
                  : 'var(--color-danger)',
              }}
            >
              <h5
                className="text-sm font-bold"
                style={{
                  color: result.passed
                    ? 'var(--color-success)'
                    : 'var(--color-danger)',
                }}
              >
                {result.passed
                  ? 'Scenario Passed!'
                  : 'Scenario Failed'}
              </h5>

              <p
                className="mt-1 text-xs"
                style={{ color: 'var(--color-text-secondary)' }}
              >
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