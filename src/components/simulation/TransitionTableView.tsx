import type { CSSProperties } from 'react';

import {
  type AnyOutput,
  type TransitionTable,
} from '../../backend/types';

import MachineOutputDisplay from './MachineOutputDisplay';

interface TransitionTableViewProps<
  S extends string,
  I extends string,
  O extends AnyOutput,
> {
  table: TransitionTable<S, I, O>;
}

function TransitionTableView<
  S extends string,
  I extends string,
  O extends AnyOutput,
>({ table }: TransitionTableViewProps<S, I, O>) {
  return (
    <div className="space-y-4">
      {/* LIVE MACHINE STATUS */}
      <div
        className="flex flex-wrap items-center gap-3 rounded-xl border p-4 transition-colors duration-200"
        style={{
          backgroundColor: 'var(--color-surface-elevated)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div>
          <p
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--color-text-muted)' }}
          >
            Current State
          </p>
          <p
            className="mt-1 font-bold"
            style={{ color: 'var(--color-text)' }}
          >
            {table.activeState}
          </p>
        </div>

        <div
          className="hidden h-9 w-px sm:block"
          style={{ backgroundColor: 'var(--color-border)' }}
        />

        <div>
          <p
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--color-text-muted)' }}
          >
            Current Output
          </p>
          <p
            className="mt-1 font-bold"
            style={{ color: 'var(--color-warning)' }}
          >
            <MachineOutputDisplay output={table.activeOutput} />
          </p>
        </div>
      </div>

      {/* TRANSITION TABLE */}
      <div
        className="overflow-x-auto rounded-xl border transition-colors duration-200"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        <table className="w-full min-w-max border-collapse text-left text-sm">
          <thead>
            <tr
              className="border-b text-xs uppercase tracking-wider"
              style={{
                backgroundColor: 'var(--color-surface-elevated)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-secondary)',
              }}
            >
              <th className="px-4 py-3 font-bold">
                State
              </th>

              <th className="px-4 py-3 font-bold">
                Moore Output
              </th>

              {table.columns.map((input) => (
                <th
                  key={input}
                  className="px-4 py-3 text-center font-bold"
                >
                  {input}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {table.rows.map((row) => {
              const rowStyle: CSSProperties = {
                backgroundColor: row.isActive
                  ? 'var(--color-primary-subtle)'
                  : 'var(--color-surface)',
                borderBottom: '1px solid var(--color-border-subtle)',
              };

              return (
                <tr
                  key={row.state}
                  className="transition-colors duration-150"
                  style={rowStyle}
                >
                  {/* STATE */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {row.isActive && (
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: 'var(--color-primary)' }}
                        />
                      )}

                      <span
                        className="font-semibold"
                        style={{
                          color: row.isActive
                            ? 'var(--color-text)'
                            : 'var(--color-text)',
                        }}
                      >
                        {row.state}
                      </span>

                      {row.isInitial && (
                        <span
                          className="rounded-full border px-2 py-0.5 text-[10px] font-bold"
                          style={{
                            backgroundColor: 'var(--color-surface-elevated)',
                            borderColor: 'var(--color-success)',
                            color: 'var(--color-success)',
                          }}
                        >
                          INITIAL
                        </span>
                      )}
                    </div>
                  </td>

                  {/* MOORE OUTPUT */}
                  <td className="px-4 py-3">
                    <span
                      className="rounded-md px-2 py-1 text-xs font-medium"
                      style={{
                        backgroundColor: '',
                        color: 'var(--color-text)',
                      }}
                    >
                      <MachineOutputDisplay
                        output={row.output}
                        compact
                      />
                    </span>
                  </td>

                  {/* TRANSITION CELLS */}
                  {row.cells.map((cell) => {
                    const cellBoxStyle: CSSProperties = cell.isActive
                      ? {
                          backgroundColor: 'var(--color-primary-subtle)',
                          borderColor: 'var(--color-primary)',
                          boxShadow: '0 0 0 2px var(--color-selection)',
                        }
                      : cell.isUndefined
                        ? {
                            backgroundColor: 'var(--color-surface-inset)',
                            borderColor: 'var(--color-danger)',
                            borderStyle: 'dashed',
                          }
                        : {
                            backgroundColor: 'var(--color-surface-inset)',
                            borderColor: 'var(--color-border-subtle)',
                          };

                    return (
                      <td
                        key={cell.input}
                        className="px-3 py-3 text-center"
                      >
                        <div
                          className="mx-auto flex min-w-28 flex-col items-center gap-1 rounded-lg border px-3 py-2 transition-colors duration-150"
                          style={cellBoxStyle}
                        >
                          <span
                            className="font-semibold"
                            style={{
                              color: cell.isActive
                                ? 'var(--color-text)'
                                : cell.isUndefined
                                  ? 'var(--color-text-secondary)'
                                  : 'var(--color-text)',
                            }}
                          >
                            {cell.nextState}
                          </span>

                          {cell.isActive && (
                            <span
                              className="text-[10px] font-bold uppercase"
                              style={{ color: 'var(--color-warning)' }}
                            >
                              Last Transition
                            </span>
                          )}

                          {!cell.isActive && cell.isUndefined && (
                            <span
                              className="text-[10px] font-semibold"
                              style={{ color: 'var(--color-danger)' }}
                            >
                              Undefined
                            </span>
                          )}

                          {cell.isSelfLoop && !cell.isActive && !cell.isUndefined && (
                            <span
                              className="text-[10px]"
                              style={{ color: 'var(--color-text-muted)' }}
                            >
                              Self-loop
                            </span>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* LEGEND */}
      <div
        className="flex flex-wrap gap-x-5 gap-y-2 text-xs"
        style={{ color: 'var(--color-text-secondary)' }}
      >
        <div className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-sm border"
            style={{
              backgroundColor: 'var(--color-primary-subtle)',
              borderColor: 'var(--color-primary)',
            }}
          />
          Active transition
        </div>

        <div className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-sm border border-dashed"
            style={{
              backgroundColor: 'var(--color-surface-inset)',
              borderColor: 'var(--color-danger)',
            }}
          />
          Undefined transition
        </div>

        <div className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-sm border"
            style={{
              backgroundColor: 'var(--color-surface-inset)',
              borderColor: 'var(--color-border-subtle)',
            }}
          />
          Regular transition
        </div>
      </div>
    </div>
  );
}

export default TransitionTableView;