
import { useState } from 'react';
import type {
  SimulationGraphs,
  SimulationTransitionTables,
} from '../../backend/types';

import MachineDiagram from './MachineDiagram';
import TransitionTableView from './TransitionTableView';

type MachineTab = 'lux' | 'ir' | 'main';

interface MachineDiagramsProps {
  graphs: SimulationGraphs;
  transitionTables: SimulationTransitionTables;
}

function MachineDiagrams({
  graphs,
  transitionTables,
}: MachineDiagramsProps) {
  const [activeMachine, setActiveMachine] = useState<MachineTab>('lux');
  const [selectedZone, setSelectedZone] = useState('');
  const [activeView, setActiveView] = useState<'diagram' | 'table'>(
    'diagram'
  );

  const irGraphs = Object.entries(graphs.ir);
  const mainGraphs = Object.entries(graphs.main);

  // Keep the selected zone valid if the road configuration changes.
  const activeZone =
    irGraphs.find(([zoneId]) => zoneId === selectedZone) ?? irGraphs[0];
  const activeMainZone =
    mainGraphs.find(([zoneId]) => zoneId === selectedZone) ?? mainGraphs[0];

  const mainActiveStates = Array.from(
    new Set(mainGraphs.map(([, graph]) => graph.activeState)),
  );
  const mainStatusSummary =
    mainActiveStates.length === 1
      ? mainActiveStates[0]
      : `${mainGraphs.filter(([, g]) => g.activeState === 'Object-Detected').length} detect · ${mainGraphs.filter(([, g]) => g.activeState === 'Advance-Illumination').length} adv`;

  const machineTabs: {
    id: MachineTab;
    label: string;
    description: string;
    status: string;
  }[] = [
    {
      id: 'lux',
      label: 'Ambient Light',
      description: 'Classifies ambient light readings into HIGH, MED, or LOW.',
      status: graphs.lux.activeState,
    },
    {
      id: 'ir',
      label: 'IR Detection',
      description: 'Monitors vehicles across the road zones.',
      status: `${irGraphs.filter(([, graph]) => graph.activeState === 'Zone Occupied').length} occupied`,
    },
    {
      id: 'main',
      label: 'Main Controllers',
      description: 'Per-zone 6-state Moore controllers driving each streetlight and advance requests (up to 3 lights ahead and 3 behind).',
      status: mainStatusSummary,
    },
  ];

  return (
    <div className="space-y-4">
      {/* MAIN FSM NAVIGATION */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-2">
        <div className="grid grid-cols-3 gap-2">
          {machineTabs.map((tab) => {
            const isActive = activeMachine === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveMachine(tab.id)}
                className={`min-w-0 rounded-lg px-3 py-3 text-left transition ${
                  isActive
                    ? 'bg-white shadow-sm ring-1 ring-slate-200'
                    : 'text-slate-500 hover:bg-white/70 hover:text-slate-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      isActive ? 'bg-amber-500' : 'bg-slate-300'
                    }`}
                  />
                  <span
                    className={`truncate text-xs font-bold sm:text-sm ${
                      isActive ? 'text-slate-900' : ''
                    }`}
                  >
                    {tab.label}
                  </span>
                </div>

                <p
                  className={`mt-1 truncate pl-4 text-[10px] sm:text-xs ${
                    isActive ? 'text-slate-500' : 'text-slate-400'
                  }`}
                >
                  {tab.status}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* ACTIVE MACHINE CONTENT */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        {/* DIAGRAM / TABLE VIEW SWITCH */}
        <div className="mb-5 flex items-center justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            FSM Visualization
          </p>

          <div className="flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setActiveView('diagram')}
              className={`flex items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold transition ${
                activeView === 'diagram'
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>Diagram</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveView('table')}
              className={`flex items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold transition ${
                activeView === 'table'
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>Transition Table</span>
            </button>
          </div>
        </div>
        
        {/* AMBIENT LIGHT FSM */}
        {activeMachine === 'lux' && (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-bold text-slate-800">
                  Ambient Light Sensor FSM
                </h4>
                <p className="mt-1 text-sm text-slate-500">
                  {machineTabs[0].description}
                </p>
              </div>

              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                Lux Sensor
              </span>
            </div>

            {activeView === 'diagram' ? (
              <MachineDiagram graph={graphs.lux} />
            ) : (
              <TransitionTableView table={transitionTables.lux} />
            )}
          </>
        )}

        {/* IR SENSOR FSM */}
        {activeMachine === 'ir' && (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-bold text-slate-800">
                  Infrared Vehicle Detection FSM
                </h4>
                <p className="mt-1 text-sm text-slate-500">
                  Select a monitored road zone to inspect its state machine.
                </p>
              </div>

              <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                {irGraphs.length} Sensor Machines
              </span>
            </div>

            {irGraphs.length === 0 ? (
              <p className="rounded-lg bg-slate-50 p-5 text-center text-sm text-slate-500">
                No IR sensor machines are currently available.
              </p>
            ) : (
              <>
                {/* ZONE SELECTOR */}
                <div className="mb-5 rounded-lg bg-slate-50 p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Monitored Zones
                    </p>

                    <p className="text-[10px] text-slate-400">
                      {irGraphs.filter(
                        ([, graph]) =>
                          graph.activeState === 'Zone Occupied',
                      ).length}{' '}
                      occupied
                    </p>
                  </div>

                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {irGraphs.map(([zoneId, graph]) => {
                      const isSelected = activeZone?.[0] === zoneId;
                      const isOccupied =
                        graph.activeState === 'Zone Occupied';

                      return (
                        <button
                          key={zoneId}
                          type="button"
                          onClick={() => setSelectedZone(zoneId)}
                          className={`flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                            isSelected
                              ? 'border-blue-500 bg-blue-50 text-blue-800'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${
                              isOccupied
                                ? 'bg-blue-500'
                                : 'bg-slate-300'
                            }`}
                          />
                          {zoneId}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* SELECTED ZONE DIAGRAM */}
                {activeZone && (
                  <div>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs text-slate-400">
                          Selected Sensor
                        </p>
                        <h5 className="mt-0.5 font-bold text-slate-800">
                          Zone: {activeZone[0]}
                        </h5>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          activeZone[1].activeState === 'Zone Occupied'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {activeZone[1].activeState}
                      </span>
                    </div>

                    {activeView === 'diagram' ? (
                      <MachineDiagram graph={activeZone[1]} />
                    ) : (
                      <TransitionTableView
                        table={transitionTables.ir[activeZone[0]]}
                      />
                    )}
                  </div>
                )}
              </>
            )}
          </>
        )}

        {/* MAIN CONTROLLER FSM */}
        {activeMachine === 'main' && (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-bold text-slate-800">
                  Main Streetlight Controller FSMs
                </h4>
                <p className="mt-1 text-sm text-slate-500">
                  Select a road zone to inspect its dedicated 6-state Main Moore Machine.
                </p>
              </div>

              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                {mainGraphs.length} Controllers
              </span>
            </div>

            {mainGraphs.length === 0 ? (
              <p className="rounded-lg bg-slate-50 p-5 text-center text-sm text-slate-500">
                No Main controller machines are currently available.
              </p>
            ) : (
              <>
                <div className="mb-5 rounded-lg bg-slate-50 p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Monitored Zones
                    </p>

                    <p className="text-[10px] text-slate-400">
                      {mainStatusSummary}
                    </p>
                  </div>

                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {mainGraphs.map(([zoneId, graph]) => {
                      const isSelected = activeMainZone?.[0] === zoneId;
                      const isFull = graph.activeOutput.zoneLight === 'full';

                      return (
                        <button
                          key={zoneId}
                          type="button"
                          onClick={() => setSelectedZone(zoneId)}
                          className={`flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                            isSelected
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${
                              graph.activeState === 'Object-Detected'
                                ? 'bg-amber-500'
                                : isFull
                                  ? 'bg-emerald-500'
                                  : 'bg-slate-300'
                            }`}
                          />
                          {zoneId}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {activeMainZone && (
                  <div>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs text-slate-400">
                          Selected Main Controller
                        </p>
                        <h5 className="mt-0.5 font-bold text-slate-800">
                          Zone: {activeMainZone[0]}
                        </h5>
                      </div>

                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                        {activeMainZone[1].activeState}
                      </span>
                    </div>

                    {activeView === 'diagram' ? (
                      <MachineDiagram graph={activeMainZone[1]} />
                    ) : (
                      <TransitionTableView
                        table={transitionTables.main[activeMainZone[0]]}
                      />
                    )}
                  </div>
                )}
              </>
            )}
          </>
        )}
      </section>
    </div>
  );
}

export default MachineDiagrams;