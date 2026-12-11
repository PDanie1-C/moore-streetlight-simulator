import { useState, type ReactNode } from 'react';
import { FiCpu, FiGitBranch, FiGrid, FiRadio, FiSun } from 'react-icons/fi';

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
  const [activeView, setActiveView] = useState<'diagram' | 'table'>('diagram');

  const irGraphs = Object.entries(graphs.ir);
  const mainGraphs = Object.entries(graphs.main);

  // Keep the selected zone valid if the road configuration changes.
  const activeZone =
    irGraphs.find(([zoneId]) => zoneId === selectedZone) ?? irGraphs[0];

  const activeMainZone =
    mainGraphs.find(([zoneId]) => zoneId === selectedZone) ?? mainGraphs[0];

  const occupiedCount = irGraphs.filter(
    ([, graph]) => graph.activeState === 'Zone Occupied',
  ).length;

  const detectedCount = mainGraphs.filter(
    ([, graph]) => graph.activeState === 'Object-Detected',
  ).length;

  const advanceLitCount = mainGraphs.filter(
    ([, graph]) => graph.activeState === 'Advance-Illumination',
  ).length;

  const requestingCount = mainGraphs.filter(
    ([, graph]) => graph.activeOutput.advanceRequest === 1,
  ).length;

  const machineTabs: {
    id: MachineTab;
    label: string;
    badge: string;
    icon: ReactNode;
  }[] = [
    {
      id: 'lux',
      label: 'Ambient Light',
      badge: graphs.lux.activeState,
      icon: <FiSun size={13} />,
    },
    {
      id: 'ir',
      label: 'IR Detection',
      badge: `${occupiedCount}/${irGraphs.length}`,
      icon: <FiRadio size={13} />,
    },
    {
      id: 'main',
      label: 'Main Controller',
      badge: `${requestingCount} req`,
      icon: <FiCpu size={13} />,
    },
  ];

  const activePillStyle = {
    backgroundColor: 'var(--color-primary)',
    borderColor: 'var(--color-primary)',
    color: 'var(--color-text-inverse)',
  };

  const inactivePillStyle = {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
    color: 'var(--color-text-secondary)',
  };

  return (
    <div className="space-y-3">
      {/* UNIFIED MACHINE + VIEW TOOLBAR */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* MACHINE SEGMENTED SWITCHER */}
        <div
          role="tablist"
          aria-label="Finite state machines"
          className="flex flex-wrap items-center gap-1 rounded-lg border p-1"
          style={{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border)',
          }}
        >
          {machineTabs.map((tab) => {
            const isActive = activeMachine === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveMachine(tab.id)}
                className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-all duration-150"
                style={isActive ? activePillStyle : inactivePillStyle}
              >
                <span
                  aria-hidden="true"
                  className="inline-flex shrink-0"
                  style={{
                    color: isActive
                      ? 'var(--color-text-inverse)'
                      : 'var(--color-text-muted)',
                  }}
                >
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
                <span
                  className="hidden rounded-full px-1.5 py-px text-[10px] font-bold tabular-nums sm:inline-flex"
                  style={{
                    backgroundColor: isActive
                      ? 'rgba(0, 0, 0, 0.16)'
                      : 'var(--color-surface)',
                    color: isActive
                      ? 'var(--color-text-inverse)'
                      : 'var(--color-text-muted)',
                  }}
                >
                  {tab.badge}
                </span>
              </button>
            );
          })}
        </div>

        {/* DIAGRAM / TABLE VIEW SWITCH */}
        <div
          className="inline-flex items-center gap-1 rounded-lg border p-1"
          style={{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border)',
          }}
        >
          <button
            type="button"
            onClick={() => setActiveView('diagram')}
            aria-pressed={activeView === 'diagram'}
            className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-all duration-150"
            style={activeView === 'diagram' ? activePillStyle : inactivePillStyle}
          >
            <FiGitBranch size={12} aria-hidden="true" />
            <span>Diagram</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('table')}
            aria-pressed={activeView === 'table'}
            className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-all duration-150"
            style={activeView === 'table' ? activePillStyle : inactivePillStyle}
          >
            <FiGrid size={12} aria-hidden="true" />
            <span>Transition Table</span>
          </button>
        </div>
      </div>

      {/* COMPACT ZONE BAR FOR IR & MAIN MACHINES */}
      {activeMachine === 'ir' && irGraphs.length > 0 && (
        <div
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-1.5"
          style={{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border)',
          }}
        >
          <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-0.5">
            <span
              className="shrink-0 text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: 'var(--color-text-muted)' }}
            >
              Zone
            </span>

            <div className="flex items-center gap-1.5">
              {irGraphs.map(([zoneId, graph]) => {
                const isSelected = activeZone?.[0] === zoneId;
                const isOccupied = graph.activeState === 'Zone Occupied';

                return (
                  <button
                    key={zoneId}
                    type="button"
                    onClick={() => setSelectedZone(zoneId)}
                    aria-pressed={isSelected}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[11px] font-semibold transition-colors"
                    style={{
                      backgroundColor: isSelected
                        ? 'var(--color-primary)'
                        : 'var(--color-surface)',
                      borderColor: isSelected
                        ? 'var(--color-primary)'
                        : 'var(--color-border-subtle)',
                      color: isSelected
                        ? 'var(--color-text-inverse)'
                        : 'var(--color-text)',
                    }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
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

          <span
            className="shrink-0 text-[11px]"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {occupiedCount} occupied &middot; {irGraphs.length} IR sensors
          </span>
        </div>
      )}

      {activeMachine === 'main' && mainGraphs.length > 0 && (
        <div
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-1.5"
          style={{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border)',
          }}
        >
          <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-0.5">
            <span
              className="shrink-0 text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: 'var(--color-text-muted)' }}
            >
              Zone
            </span>

            <div className="flex items-center gap-1.5">
              {mainGraphs.map(([zoneId, graph]) => {
                const isSelected = activeMainZone?.[0] === zoneId;
                const isFull = graph.activeOutput.zoneLight === 'full';

                return (
                  <button
                    key={zoneId}
                    type="button"
                    onClick={() => setSelectedZone(zoneId)}
                    aria-pressed={isSelected}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[11px] font-semibold transition-colors"
                    style={{
                      backgroundColor: isSelected
                        ? 'var(--color-primary)'
                        : 'var(--color-surface)',
                      borderColor: isSelected
                        ? 'var(--color-primary)'
                        : 'var(--color-border-subtle)',
                      color: isSelected
                        ? 'var(--color-text-inverse)'
                        : 'var(--color-text)',
                    }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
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

          <span
            className="shrink-0 text-[11px]"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {detectedCount} detected &middot; {advanceLitCount} advance-lit &middot;{' '}
            {requestingCount} requesting
          </span>
        </div>
      )}

      {/* ACTIVE VISUALIZATION */}
      {activeMachine === 'lux' &&
        (activeView === 'diagram' ? (
          <MachineDiagram graph={graphs.lux} />
        ) : (
          <TransitionTableView table={transitionTables.lux} />
        ))}

      {activeMachine === 'ir' &&
        (activeZone ? (
          activeView === 'diagram' ? (
            <MachineDiagram graph={activeZone[1]} />
          ) : (
            <TransitionTableView table={transitionTables.ir[activeZone[0]]} />
          )
        ) : (
          <p
            className="rounded-lg border border-dashed p-5 text-center text-xs"
            style={{
              backgroundColor: 'var(--color-surface-elevated)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
          >
            No IR sensor machines are currently available.
          </p>
        ))}

      {activeMachine === 'main' &&
        (activeMainZone ? (
          activeView === 'diagram' ? (
            <MachineDiagram graph={activeMainZone[1]} />
          ) : (
            <TransitionTableView
              table={transitionTables.main[activeMainZone[0]]}
            />
          )
        ) : (
          <p
            className="rounded-lg border border-dashed p-5 text-center text-xs"
            style={{
              backgroundColor: 'var(--color-surface-elevated)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
          >
            No Main controller machines are currently available.
          </p>
        ))}
    </div>
  );
}

export default MachineDiagrams;
