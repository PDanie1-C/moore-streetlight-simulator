
import { useState } from 'react';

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
  main: 'Main Moore Machine',
};

const machineStyles: Record<MachineKind, string> = {
  lux: 'bg-amber-100 text-amber-800',
  ir: 'bg-blue-100 text-blue-800',
  main: 'bg-emerald-100 text-emerald-800',
};

function TransitionLogs({ logs }: TransitionLogsProps) {
  const [machineFilter, setMachineFilter] =
    useState<MachineFilter>('all');

  const filteredLogs =
    machineFilter === 'all'
      ? logs
      : logs.filter((log) => log.machine === machineFilter);

  // Show the newest transition first without changing the original logs.
  const displayedLogs = [...filteredLogs].reverse();

  const filterOptions: { value: MachineFilter; label: string }[] = [
    { value: 'all', label: 'All Machines' },
    { value: 'lux', label: 'Lux Sensor' },
    { value: 'ir', label: 'IR Sensors' },
    { value: 'main', label: 'Main Machine' },
  ];

  return (
    <div className="space-y-5">
      {/* SUMMARY */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg bg-slate-100 p-3">
          <p className="text-xs text-slate-500">Total Transitions</p>
          <p className="mt-1 text-2xl font-bold text-slate-800">
            {logs.length}
          </p>
        </div>

        <div className="rounded-lg bg-amber-50 p-3">
          <p className="text-xs text-amber-700">Lux Logs</p>
          <p className="mt-1 text-2xl font-bold text-amber-800">
            {logs.filter((log) => log.machine === 'lux').length}
          </p>
        </div>

        <div className="rounded-lg bg-blue-50 p-3">
          <p className="text-xs text-blue-700">IR Logs</p>
          <p className="mt-1 text-2xl font-bold text-blue-800">
            {logs.filter((log) => log.machine === 'ir').length}
          </p>
        </div>

        <div className="rounded-lg bg-emerald-50 p-3">
          <p className="text-xs text-emerald-700">Main Machine Logs</p>
          <p className="mt-1 text-2xl font-bold text-emerald-800">
            {logs.filter((log) => log.machine === 'main').length}
          </p>
        </div>
      </div>

      {/* FILTERS */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h4 className="font-semibold text-slate-800">
            Transition History
          </h4>
          <p className="mt-1 text-xs text-slate-500">
            Newest transitions appear first.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {filterOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setMachineFilter(option.value)}
              className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                machineFilter === option.value
                  ? 'bg-slate-800 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* LOG ENTRIES */}
      {displayedLogs.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-slate-200 p-10 text-center">
          <p className="text-sm font-medium text-slate-600">
            {logs.length === 0
              ? 'No transitions recorded yet.'
              : 'No transitions found for this machine.'}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {logs.length === 0
              ? 'Change the ambient light or spawn a vehicle to generate machine transitions.'
              : 'Try selecting another machine filter.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {displayedLogs.map((log) => (
            <article
              key={log.id}
              className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      machineStyles[log.machine]
                    }`}
                  >
                    {machineLabels[log.machine]}
                  </span>

                  {log.zoneId && (
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                      Zone: {log.zoneId}
                    </span>
                  )}
                </div>

                <time
                  dateTime={new Date(log.timestamp).toISOString()}
                  className="text-xs text-slate-400"
                >
                  {new Date(log.timestamp).toLocaleString()}
                </time>
              </div>

              {/* STATE TRANSITION */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <div className="min-w-0 flex-1 rounded-lg bg-slate-100 px-3 py-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Previous State
                  </p>
                  <p className="mt-1 break-words text-sm font-semibold text-slate-700">
                    {log.fromState}
                  </p>
                </div>

                <span className="text-lg font-bold text-slate-400">
                  →
                </span>

                <div className="min-w-0 flex-1 rounded-lg bg-emerald-50 px-3 py-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600">
                    New State
                  </p>
                  <p className="mt-1 break-words text-sm font-semibold text-emerald-800">
                    {log.toState}
                  </p>
                </div>
              </div>

              {/* INPUT AND OUTPUT */}
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Input
                  </p>
                  <p className="mt-1 break-words font-mono text-xs font-semibold text-blue-700">
                    {log.input}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Output
                  </p>
                  <p className="mt-1 break-words font-mono text-xs font-semibold text-amber-700">
                    {formatOutput(log.output)}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between border-t border-slate-200 pt-3">
        <p className="text-xs text-slate-400">
          Showing {displayedLogs.length} of {logs.length} transitions
        </p>
        <p className="text-xs text-slate-400">
          Live simulation records
        </p>
      </div>
    </div>
  );
}

export default TransitionLogs;