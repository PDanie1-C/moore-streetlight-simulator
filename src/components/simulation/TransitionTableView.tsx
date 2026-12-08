import {
  formatOutput,
  type AnyOutput,
  type TransitionTable,
} from '../../backend/types';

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
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Current State
          </p>
          <p className="mt-1 font-bold text-slate-800">
            {table.activeState}
          </p>
        </div>

        <div className="hidden h-9 w-px bg-slate-200 sm:block" />

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Current Output
          </p>
          <p className="mt-1 font-bold text-blue-700">
            {formatOutput(table.activeOutput)}
          </p>
        </div>
      </div>

      {/* TRANSITION TABLE */}
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full min-w-max border-collapse text-left text-sm">
          <thead>
            <tr className="bg-slate-100 text-xs uppercase tracking-wider text-slate-600">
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

          <tbody className="divide-y divide-slate-100">
            {table.rows.map((row) => (
              <tr
                key={row.state}
                className={
                  row.isActive
                    ? 'bg-blue-50/80'
                    : 'bg-white hover:bg-slate-50'
                }
              >
                {/* STATE */}
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    {row.isActive && (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-blue-500" />
                    )}

                    <span
                      className={`font-semibold ${
                        row.isActive
                          ? 'text-blue-800'
                          : 'text-slate-700'
                      }`}
                    >
                      {row.state}
                    </span>

                    {row.isInitial && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        INITIAL
                      </span>
                    )}
                  </div>
                </td>

                {/* MOORE OUTPUT */}
                <td className="px-4 py-3">
                  <span className="font-medium text-slate-600">
                    {formatOutput(row.output)}
                  </span>
                </td>

                {/* TRANSITION CELLS */}
                {row.cells.map((cell) => (
                  <td
                    key={cell.input}
                    className="px-3 py-3 text-center"
                  >
                    <div
                      className={`mx-auto flex min-w-28 flex-col items-center gap-1 rounded-lg border px-3 py-2 ${
                        cell.isActive
                          ? 'border-blue-500 bg-blue-100 ring-2 ring-blue-200'
                          : cell.isUndefined
                            ? 'border-dashed border-amber-300 bg-amber-50'
                            : 'border-slate-200 bg-slate-50'
                      }`}
                    >
                      <span
                        className={`font-semibold ${
                          cell.isActive
                            ? 'text-blue-800'
                            : 'text-slate-700'
                        }`}
                      >
                        {cell.nextState}
                      </span>

                      {cell.isActive && (
                        <span className="text-[10px] font-bold uppercase text-blue-700">
                          Last Transition
                        </span>
                      )}

                      {!cell.isActive && cell.isUndefined && (
                        <span className="text-[10px] font-semibold text-amber-700">
                          Undefined
                        </span>
                      )}

                      {cell.isSelfLoop && !cell.isActive && !cell.isUndefined && (
                        <span className="text-[10px] text-slate-400">
                          Self-loop
                        </span>
                      )}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* LEGEND */}
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm border border-blue-500 bg-blue-100" />
          Active transition
        </div>

        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm border border-dashed border-amber-400 bg-amber-50" />
          Undefined transition
        </div>

        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm border border-slate-200 bg-slate-50" />
          Regular transition
        </div>
      </div>
    </div>
  );
}

export default TransitionTableView;