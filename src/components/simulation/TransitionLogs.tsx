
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
  main: 'Main Machine',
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
          <h4 className="font-semibold text-slate-800">
            Transition History
          </h4>
          <p className="mt-1 text-xs text-slate-500">
            Showing newest transitions first.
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

      {/* TRANSITION TABLE */}
      {displayedLogs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center">
          <p className="text-sm font-medium text-slate-600">
            {logs.length === 0
              ? 'No transitions recorded yet.'
              : 'No transitions found for this machine.'}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            {logs.length === 0
              ? 'Change the ambient light or spawn a vehicle to generate transitions.'
              : 'Try selecting another machine filter.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[950px] border-collapse text-left text-sm">
            <thead>
              <tr className="bg-slate-100 text-xs uppercase tracking-wider text-slate-600">
                <th className="px-4 py-3 font-bold">Timestamp</th>
                <th className="px-4 py-3 font-bold">Machine</th>
                <th className="px-4 py-3 font-bold">Zone</th>
                <th className="px-4 py-3 font-bold">Previous State</th>
                <th className="px-4 py-3 font-bold">Input</th>
                <th className="px-4 py-3 font-bold">Next State</th>
                <th className="px-4 py-3 font-bold">Output</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {displayedLogs.map((log) => (
                <tr
                  key={log.id}
                  className="bg-white transition hover:bg-slate-50"
                >
                  {/* TIMESTAMP */}
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </td>

                  {/* MACHINE */}
                  <td className="px-4 py-3">
                    <span
                      className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${
                        machineStyles[log.machine]
                      }`}
                    >
                      {machineLabels[log.machine]}
                    </span>
                  </td>

                  {/* ZONE */}
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {log.zoneId ?? '—'}
                  </td>

                  {/* PREVIOUS STATE */}
                  <td className="px-4 py-3 font-medium text-slate-700">
                    {log.fromState}
                  </td>

                  {/* INPUT */}
                  <td className="px-4 py-3">
                    <span className="whitespace-nowrap rounded-md bg-blue-50 px-2 py-1 font-mono text-xs font-semibold text-blue-700">
                      {log.input}
                    </span>
                  </td>

                  {/* NEXT STATE */}
                  <td className="px-4 py-3 font-semibold text-slate-800">
                    {log.toState}
                  </td>

                  {/* OUTPUT */}
                  <td className="px-4 py-3">
                    <span className="whitespace-nowrap rounded-md bg-amber-50 px-2 py-1 font-mono text-xs font-semibold text-amber-700">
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