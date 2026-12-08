
import type { SimulationGraphs } from '../../backend/types';

import MachineDiagram from './MachineDiagram';

interface MachineDiagramsProps {
  graphs: SimulationGraphs;
}

function MachineDiagrams({ graphs }: MachineDiagramsProps) {
  const irGraphs = Object.entries(graphs.ir);
  const mainGraphs = Object.entries(graphs.main);

  return (
    <div className="space-y-6">
      {/* LUX SENSOR MACHINE */}
      <section className="rounded-xl border border-slate-200 p-4 sm:p-5">
        <div className="mb-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-bold text-slate-800">
              Lux Sensor Machine
            </h4>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
              Ambient Light
            </span>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Classifies ambient light readings into HIGH, MED, or LOW.
          </p>
        </div>

        <MachineDiagram graph={graphs.lux} />
      </section>

      {/* IR SENSOR MACHINES */}
      <section className="rounded-xl border border-slate-200 p-4 sm:p-5">
        <div className="mb-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-bold text-slate-800">
              Infrared Sensor Machines
            </h4>
            <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
              Vehicle Detection
            </span>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Each monitored road zone has its own IR Sensor Machine.
          </p>
        </div>

        {irGraphs.length === 0 ? (
          <p className="rounded-lg bg-slate-50 p-5 text-center text-sm text-slate-500">
            No IR sensor machines are currently available.
          </p>
        ) : (
          <div className="space-y-5">
            {irGraphs.map(([zoneId, graph]) => (
              <div
                key={zoneId}
                className="rounded-lg bg-slate-50 p-4"
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-slate-800">
                    Zone: {zoneId}
                  </p>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      graph.activeState === 'Zone Occupied'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {graph.activeState}
                  </span>
                </div>

                <MachineDiagram graph={graph} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* MAIN MOORE MACHINES */}
      <section className="rounded-xl border border-slate-200 p-4 sm:p-5">
        <div className="mb-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-bold text-slate-800">
              Main Moore Machines
            </h4>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
              Per-Zone Controllers ({mainGraphs.length})
            </span>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Each streetlight has its own 6-state Main Moore Machine receiving global Lux, local IR, and upstream advance requests.
          </p>
        </div>

        <div className="space-y-5">
          {mainGraphs.map(([zoneId, graph]) => (
            <div key={zoneId} className="rounded-lg bg-slate-50 p-4">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-slate-800">
                  Zone: {zoneId}
                </p>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                  {graph.activeState}
                </span>
              </div>

              <MachineDiagram graph={graph} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default MachineDiagrams;