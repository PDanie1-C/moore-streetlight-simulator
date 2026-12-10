import { useState } from 'react';
import type { CSSProperties } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

import {
  formatOutput,
  type MachineKind,
  type TransitionLogEntry,
} from '../../backend/types';

interface TransitionLogsProps {
  logs: TransitionLogEntry[];
}

type MachineFilter = 'all' | MachineKind;

const PAGE_SIZE = 10;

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

function getPageItems(
  currentPage: number,
  totalPages: number,
): (number | 'ellipsis')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, 'ellipsis', totalPages];
  }

  if (currentPage >= totalPages - 3) {
    return [
      1,
      'ellipsis',
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }

  return [
    1,
    'ellipsis',
    currentPage - 1,
    currentPage,
    currentPage + 1,
    'ellipsis',
    totalPages,
  ];
}

function TransitionLogs({ logs }: TransitionLogsProps) {
  const [machineFilter, setMachineFilter] =
    useState<MachineFilter>('all');
  const [currentPage, setCurrentPage] = useState(1);

  // Detect simulation resets (cleared or newly started log stream) to reset back to page 1.
  const logSessionKey =
    logs.length === 0
      ? 'empty'
      : `${logs[0].id}-${logs[0].timestamp}`;
  const [prevSessionKey, setPrevSessionKey] = useState(logSessionKey);
  if (prevSessionKey !== logSessionKey) {
    setPrevSessionKey(logSessionKey);
    if (currentPage !== 1) {
      setCurrentPage(1);
    }
  }

  const filteredLogs =
    machineFilter === 'all'
      ? logs
      : logs.filter((log) => log.machine === machineFilter);

  const displayedLogs = [...filteredLogs].reverse();
  const totalPages = Math.max(1, Math.ceil(displayedLogs.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const endIndex = Math.min(startIndex + PAGE_SIZE, displayedLogs.length);
  const paginatedLogs = displayedLogs.slice(startIndex, endIndex);
  const pageItems = getPageItems(safePage, totalPages);

  const filterOptions: { value: MachineFilter; label: string }[] = [
    { value: 'all', label: 'All Machines' },
    { value: 'lux', label: 'Lux Sensor' },
    { value: 'ir', label: 'IR Sensors' },
    { value: 'main', label: 'Main Machine' },
  ];

  const handleFilterChange = (nextFilter: MachineFilter) => {
    setMachineFilter(nextFilter);
    setCurrentPage(1);
  };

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
                }
              : {
                  backgroundColor: 'var(--color-surface-elevated)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-secondary)',
                };

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => handleFilterChange(option.value)}
                aria-pressed={isSelected}
                className="rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors"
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
                  backgroundColor: 'var(--color-surface-elevated)',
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
              {paginatedLogs.map((log) => (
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
                    className="whitespace-nowrap px-4 py-3 text-xs tabular-nums"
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

      {/* PAGINATION & FOOTER */}
      <div
        className="flex flex-col gap-3 border-t pt-3 sm:flex-row sm:items-center sm:justify-between"
        style={{
          borderColor: 'var(--color-border)',
          color: 'var(--color-text-muted)',
        }}
      >
        <p className="text-xs tabular-nums">
          {displayedLogs.length === 0
            ? 'Showing 0 transitions'
            : `Showing ${startIndex + 1}–${endIndex} of ${displayedLogs.length} transitions`}
        </p>

        {displayedLogs.length > 0 && (
          <nav
            aria-label="Transition log pagination"
            className="flex flex-wrap items-center gap-1"
          >
            <button
              type="button"
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              disabled={safePage <= 1}
              className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-(--color-surface-hover) disabled:cursor-not-allowed disabled:opacity-40"
              style={{
                backgroundColor: 'var(--color-surface-elevated)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text)',
              }}
            >
              <FiChevronLeft size={14} aria-hidden="true" />
              <span>Previous</span>
            </button>

            <div className="flex items-center gap-1">
              {pageItems.map((item, index) => {
                if (item === 'ellipsis') {
                  return (
                    <span
                      key={`ellipsis-${index}`}
                      aria-hidden="true"
                      className="px-2 py-1 text-xs select-none"
                      style={{ color: 'var(--color-text-muted)' }}
                    >
                      …
                    </span>
                  );
                }

                const isCurrent = item === safePage;

                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCurrentPage(item)}
                    aria-current={isCurrent ? 'page' : undefined}
                    className="min-w-8 rounded-lg border px-2.5 py-1.5 text-xs font-semibold tabular-nums transition-colors"
                    style={
                      isCurrent
                        ? {
                            backgroundColor: 'var(--color-primary)',
                            borderColor: 'var(--color-primary)',
                            color: 'var(--color-text-inverse)',
                          }
                        : {
                            backgroundColor: 'var(--color-surface-elevated)',
                            borderColor: 'var(--color-border)',
                            color: 'var(--color-text-secondary)',
                          }
                    }
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() =>
                setCurrentPage((page) => Math.min(totalPages, page + 1))
              }
              disabled={safePage >= totalPages}
              className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-(--color-surface-hover) disabled:cursor-not-allowed disabled:opacity-40"
              style={{
                backgroundColor: 'var(--color-surface-elevated)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text)',
              }}
            >
              <span>Next</span>
              <FiChevronRight size={14} aria-hidden="true" />
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}

export default TransitionLogs;