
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

  const detectedCount = mainGraphs.filter(
    ([, graph]) => graph.activeState === 'Object-Detected',
  ).length;

  const advanceLitCount = mainGraphs.filter(
    ([, graph]) => graph.activeState === 'Advance-Illumination',
  ).length;

  const requestingCount = mainGraphs.filter(
    ([, graph]) => graph.activeOutput.advanceRequest === 1,
  ).length;

  const mainStatusSummary =
    `${detectedCount} detected · ${advanceLitCount} advance-lit · ${requestingCount} requesting`;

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
      label: 'Main Controller',
      description: 'Per-zone Moore controllers driving streetlight behavior and advance requests.',
      status: mainStatusSummary,
    },
  ];

  const panelStyle = {
    backgroundColor: 'var(--color-surface-panel)',
    borderColor: 'var(--color-border)',
  };

  const headingStyle = {
    color: 'var(--color-text)',
  };

  const descriptionStyle = {
    color: 'var(--color-text-secondary)',
  };

  const neutralButtonStyle = {
    backgroundColor: 'var(--color-surface-elevated)',
    borderColor: 'var(--color-border)',
    color: 'var(--color-text-secondary)',
  };

  const activeButtonStyle = {
    backgroundColor: 'var(--color-primary)',
    borderColor: 'var(--color-primary)',
    color: 'var(--color-text-inverse)',
  };

  const sectionLabelStyle = {
    color: 'var(--color-text-muted)',
  };

  return (
    <div className="space-y-4">

      {/* MAIN TAB NAVIGATION */}
      <div
        className="rounded-xl border p-2 bg-(--color-surface-elevated)!"
        style={panelStyle}
      >
        <div className="grid grid-cols-3 gap-1">
          {machineTabs.map((tab) => {
            const isActive = activeMachine === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveMachine(tab.id)}
                aria-pressed={isActive}
                className="min-w-0 rounded-lg px-2 py-3 text-left transition-all duration-200 sm:px-3"
                style={isActive ? activeButtonStyle : {}}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{
                      backgroundColor: isActive
                        ? 'var(--color-text-inverse)'
                        : 'var(--color-text-muted)',
                    }}
                  />

                  <span
                    className="truncate text-xs font-bold sm:text-sm"
                    style={{
                      color: isActive
                        ? 'var(--color-text-inverse)'
                        : 'var(--color-text)',
                    }}
                  >
                    {tab.label}
                  </span>
                </div>

                <p
                  className="mt-1 truncate pl-4 text-[10px] sm:text-xs"
                  style={{
                    color: isActive
                      ? 'var(--color-text-inverse)'
                      : 'var(--color-text-secondary)',
                    opacity: isActive ? 0.8 : 1,
                  }}
                >
                  {tab.status}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* ACTIVE MACHINE CONTENT */}
      <section
        className="rounded-xl border p-4 sm:p-5"
        style={panelStyle}
      >
        {/* DIAGRAM / TABLE VIEW SWITCH */}
        <div className="mb-5 flex items-center justify-between gap-3">
          <p
            className="text-xs font-semibold uppercase tracking-wider"
            style={sectionLabelStyle}
          >
            FSM Visualization
          </p>

          <div
            className="flex rounded-lg p-1"
            style={{
              backgroundColor: 'var(--color-surface-elevated)',
            }}
          >
            <button
              type="button"
              onClick={() => setActiveView('diagram')}
              aria-pressed={activeView === 'diagram'}
              className="rounded-md px-3 py-2 text-xs font-semibold transition-all"
              style={
                activeView === 'diagram'
                  ? activeButtonStyle
                  : neutralButtonStyle
              }
            >
              Diagram
            </button>

            <button
              type="button"
              onClick={() => setActiveView('table')}
              aria-pressed={activeView === 'table'}
              className="rounded-md px-3 py-2 text-xs font-semibold transition-all"
              style={
                activeView === 'table'
                  ? activeButtonStyle
                  : neutralButtonStyle
              }
            >
              Transition Table
            </button>
          </div>
        </div>

        {/* AMBIENT LIGHT FSM */}
        {activeMachine === 'lux' && (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-bold" style={headingStyle}>
                  Ambient Light Sensor FSM
                </h4>

                <p className="mt-1 text-sm" style={descriptionStyle}>
                  {machineTabs[0].description}
                </p>
              </div>

              <span
                className="rounded-full border px-3 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--color-primary-subtle)',
                  borderColor: 'var(--color-primary-muted)',
                  color: 'var(--color-primary-text)',
                }}
              >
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
                <h4 className="font-bold" style={headingStyle}>
                  Infrared Vehicle Detection FSM
                </h4>

                <p className="mt-1 text-sm" style={descriptionStyle}>
                  Select a monitored road zone to inspect its state machine.
                </p>
              </div>

              <span
                className="rounded-full border px-3 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--color-primary-subtle)',
                  borderColor: 'var(--color-primary-muted)',
                  color: 'var(--color-primary-text)',
                }}
              >
                {irGraphs.length} Sensor Machines
              </span>
            </div>

            {irGraphs.length === 0 ? (
              <p
                className="rounded-lg p-5 text-center text-sm"
                style={{
                  backgroundColor: 'var(--color-surface-elevated)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                No IR sensor machines are currently available.
              </p>
            ) : (
              <>
                {/* ZONE SELECTOR */}
                <div
                  className="mb-5 rounded-lg p-3"
                  style={{
                    backgroundColor: 'var(--color-surface-elevated)',
                  }}
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p
                      className="text-xs font-bold uppercase tracking-wider"
                      style={sectionLabelStyle}
                    >
                      Monitored Zones
                    </p>

                    <p
                      className="text-[10px]"
                      style={{ color: 'var(--color-text-secondary)' }}
                    >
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
                          aria-pressed={isSelected}
                          className="flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-all"
                          style={{
                            backgroundColor: isSelected
                              ? 'var(--color-primary)'
                              : 'var(--color-surface)',
                            borderColor: isSelected
                              ? 'var(--color-primary)'
                              : 'var(--color-border)',
                            color: isSelected
                              ? 'var(--color-text-inverse)'
                              : 'var(--color-text)',
                          }}
                        >
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{
                              backgroundColor: isSelected
                                ? 'var(--color-text-inverse)'
                                : isOccupied
                                  ? 'var(--color-primary)'
                                  : 'var(--color-text-muted)',
                            }}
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
                        <p
                          className="text-xs"
                          style={sectionLabelStyle}
                        >
                          Selected Sensor
                        </p>

                        <h5
                          className="mt-0.5 font-bold"
                          style={headingStyle}
                        >
                          Zone: {activeZone[0]}
                        </h5>
                      </div>

                      <span
                        className="rounded-full border px-3 py-1 text-xs font-semibold"
                        style={{
                          backgroundColor:
                            activeZone[1].activeState === 'Zone Occupied'
                              ? 'var(--color-primary-subtle)'
                              : 'var(--color-surface-elevated)',
                          borderColor:
                            activeZone[1].activeState === 'Zone Occupied'
                              ? 'var(--color-primary-muted)'
                              : 'var(--color-border)',
                          color:
                            activeZone[1].activeState === 'Zone Occupied'
                              ? 'var(--color-primary-text)'
                              : 'var(--color-text-secondary)',
                        }}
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
                <h4 className="font-bold" style={headingStyle}>
                  Main Streetlight Controller FSMs
                </h4>

                <p className="mt-1 text-sm" style={descriptionStyle}>
                  Select a road zone to inspect its dedicated 6-state Main Moore Machine.
                </p>
              </div>

              <span
                className="rounded-full border px-3 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--color-primary-subtle)',
                  borderColor: 'var(--color-primary-muted)',
                  color: 'var(--color-primary-text)',
                }}
              >
                {mainGraphs.length} Controllers
              </span>
            </div>

            {mainGraphs.length === 0 ? (
              <p
                className="rounded-lg p-5 text-center text-sm"
                style={{
                  backgroundColor: 'var(--color-surface-elevated)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                No Main controller machines are currently available.
              </p>
            ) : (
              <>
                <div
                  className="mb-5 rounded-lg p-3"
                  style={{
                    backgroundColor: 'var(--color-surface-elevated)',
                  }}
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p
                      className="text-xs font-bold uppercase tracking-wider"
                      style={sectionLabelStyle}
                    >
                      Monitored Zones
                    </p>

                    <p
                      className="text-[10px]"
                      style={{ color: 'var(--color-text-secondary)' }}
                    >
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
                          aria-pressed={isSelected}
                          className="flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-all"
                          style={{
                            backgroundColor: isSelected
                              ? 'var(--color-primary)'
                              : 'var(--color-surface)',
                            borderColor: isSelected
                              ? 'var(--color-primary)'
                              : 'var(--color-border)',
                            color: isSelected
                              ? 'var(--color-text-inverse)'
                              : 'var(--color-text)',
                          }}
                        >
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{
                              backgroundColor: isSelected
                                ? 'var(--color-text-inverse)'
                                : graph.activeState === 'Object-Detected'
                                  ? 'var(--color-primary)'
                                  : isFull
                                    ? 'var(--color-success)'
                                    : 'var(--color-text-muted)',
                            }}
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
                        <p
                          className="text-xs"
                          style={sectionLabelStyle}
                        >
                          Selected Main Controller
                        </p>

                        <h5
                          className="mt-0.5 font-bold"
                          style={headingStyle}
                        >
                          Zone: {activeMainZone[0]}
                        </h5>
                      </div>

                      <span
                        className="rounded-full border px-3 py-1 text-xs font-semibold"
                        style={{
                          backgroundColor: 'var(--color-primary-subtle)',
                          borderColor: 'var(--color-primary-muted)',
                          color: 'var(--color-primary-text)',
                        }}
                      >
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