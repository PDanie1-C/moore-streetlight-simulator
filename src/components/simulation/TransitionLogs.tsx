import { useState } from 'react';
import type { CSSProperties } from 'react';

import {
  formatOutput,
  type MachineKind,
  type TransitionLogEntry,
} from '../../backend/types';

interface TransitionLogsProps {
  logs: TransitionLogEntry[];
}

type MachineFilter = 'all' | MachineKind;

const machineLabels: Record<MachineKind, string> = {
  lux: 'Lux Sensor',
  ir: 'IR Sensor',
  main: 'Main Machine',
};

const machineBadgeStyles: Record<MachineKind, CSSProperties> = {
  lux: {
    backgroundColor: 'var(--color-primary-subtle)',
    borderColor: 'var(--color-primary-muted)',
    color: 'var(--color-text)',
  },
  ir: {
    backgroundColor: 'var(--color-surface-elevated)',
    borderColor: 'var(--color-info)',
    color: 'var(--color-info)',
  },
  main: {
    backgroundColor: 'var(--color-surface-elevated)',
    borderColor: 'var(--color-success)',
    color: 'var(--color-success)',
  },
};

function TransitionLogs({ logs }: TransitionLogsProps) {
  const [machineFilter, setMachineFilter] =
    useState<MachineFilter>('all');

  const filteredLogs =
    machineFilter === 'all'
      ? logs
      : logs.filter((log) => log.machine === machineFilter);

  const displayedLogs = [...filteredLogs].reverse();

  const filterOptions: { value: MachineFilter; label: string }[] = [
    { value: 'all', label: 'All Machines' },
    { value: 'lux', label: 'Lux Sensor' },
    { value: 'ir', label: 'IR Sensors' },
    { value: 'main', label: 'Main Machine' },
  ];

  return (
    <div className="space-y-4">
      {/* HEADER AND FILTERS */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h4
            className="font-semibold"
            style={{ color: 'var(--color-text)' }}
          >
            Transition History
          </h4>
          <p
            className="mt-1 text-xs"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            Showing newest transitions first.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {filterOptions.map((option) => {
            const isSelected = machineFilter === option.value;
            const buttonStyle: CSSProperties = isSelected
              ? {
                  backgroundColor: 'var(--color-primary)',
                  borderColor: 'var(--color-primary)',
                  color: 'var(--color-text-inverse)',
                  boxShadow: '0 0 1rem var(--shadow-gold)'
                }
              : {
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-secondary)',
                };

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setMachineFilter(option.value)}
                className="rounded-lg border px-3 py-2 text-xs font-semibold transition"
                style={buttonStyle}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TRANSITION TABLE */}
      {displayedLogs.length === 0 ? (
        <div
          className="rounded-xl border border-dashed p-10 text-center transition-colors duration-200"
          style={{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border-strong)',
          }}
        >
          <p
            className="text-sm font-medium"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {logs.length === 0
              ? 'No transitions recorded yet.'
              : 'No transitions found for this machine.'}
          </p>

          <p
            className="mt-1 text-xs"
            style={{ color: 'var(--color-text-muted)' }}
          >
            {logs.length === 0
              ? 'Change the ambient light or spawn a vehicle to generate transitions.'
              : 'Try selecting another machine filter.'}
          </p>
        </div>
      ) : (
        <div
          className="overflow-x-auto rounded-xl border transition-colors duration-200"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
          }}
        >
          <table className="w-full min-w-[950px] border-collapse text-left text-sm">
            <thead>
              <tr
                className="border-b text-xs uppercase tracking-wider"
                style={{
                  backgroundColor: 'var(--color-primary-subtle)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                <th className="px-4 py-3 font-bold">Timestamp</th>
                <th className="px-4 py-3 font-bold">Machine</th>
                <th className="px-4 py-3 font-bold">Zone</th>
                <th className="px-4 py-3 font-bold">Previous State</th>
                <th className="px-4 py-3 font-bold">Input</th>
                <th className="px-4 py-3 font-bold">Next State</th>
                <th className="px-4 py-3 font-bold">Output</th>
              </tr>
            </thead>

            <tbody>
              {displayedLogs.map((log) => (
                <tr
                  key={log.id}
                  className="transition-colors duration-150"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderBottom: '1px solid var(--color-border-subtle)',
                  }}
                >
                  {/* TIMESTAMP */}
                  <td
                    className="whitespace-nowrap px-4 py-3 text-xs"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </td>

                  {/* MACHINE */}
                  <td className="px-4 py-3">
                    <span
                      className="whitespace-nowrap rounded-full border px-3 py-1 text-xs font-bold"
                      style={machineBadgeStyles[log.machine]}
                    >
                      {machineLabels[log.machine]}
                    </span>
                  </td>

                  {/* ZONE */}
                  <td
                    className="px-4 py-3 text-xs"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    {log.zoneId ?? '—'}
                  </td>

                  {/* PREVIOUS STATE */}
                  <td
                    className="px-4 py-3 font-medium"
                    style={{ color: 'var(--color-text)' }}
                  >
                    {log.fromState}
                  </td>

                  {/* INPUT */}
                  <td className="px-4 py-3">
                    <span
                      className="whitespace-nowrap rounded-md border px-2 py-1 font-mono text-xs font-semibold"
                      style={{
                        backgroundColor: 'var(--color-surface-elevated)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text)',
                      }}
                    >
                      {log.input}
                    </span>
                  </td>

                  {/* NEXT STATE */}
                  <td
                    className="px-4 py-3 font-semibold"
                    style={{ color: 'var(--color-text)' }}
                  >
                    {log.toState}
                  </td>

                  {/* OUTPUT */}
                  <td className="px-4 py-3">
                    <span
                      className="whitespace-nowrap rounded-md border px-2 py-1 font-mono text-xs font-semibold"
                      style={{
                        backgroundColor: 'var(--color-primary-subtle)',
                        borderColor: 'var(--color-primary-muted)',
                        color: 'var(--color-text)',
                      }}
                    >
                      {formatOutput(log.output)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* FOOTER */}
      <div
        className="flex items-center justify-between border-t pt-3"
        style={{
          borderColor: 'var(--color-border)',
          color: 'var(--color-text-muted)',
        }}
      >
        <p className="text-xs">
          Showing {displayedLogs.length} of {logs.length} transitions
        </p>

        <p className="text-xs">
          Live simulation records
        </p>
      </div>
    </div>
  );
}

export default TransitionLogs;