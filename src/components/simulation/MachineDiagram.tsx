
import { useMemo } from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from '@xyflow/react';

import type { MachineGraph } from '../../backend/types';

interface MachineStateData extends Record<string, unknown> {
  label: string;
  output: string;
  isInitial: boolean;
  isActive: boolean;
}

type MachineFlowNode = Node<MachineStateData, 'machineState'>;

function MachineStateNode({ data }: NodeProps<MachineFlowNode>) {
  const nodeStyle = data.isActive
    ? 'border-amber-400 bg-amber-50 shadow-lg shadow-amber-100'
    : 'border-slate-300 bg-white';

  return (
    <div
      className={`relative min-w-[170px] rounded-full border-[3px] px-5 py-4 text-center transition-all duration-300 ${nodeStyle}`}
    >
      {/* Connection handles */}
      <Handle
        id="target-top"
        type="target"
        position={Position.Top}
        className="!h-2 !w-2 !border-0 !bg-slate-400 !opacity-0"
      />
      <Handle
        id="source-top"
        type="source"
        position={Position.Top}
        className="!h-2 !w-2 !border-0 !bg-slate-400 !opacity-0"
      />
      <Handle
        id="target-right"
        type="target"
        position={Position.Right}
        className="!h-2 !w-2 !border-0 !bg-slate-400 !opacity-0"
      />
      <Handle
        id="source-right"
        type="source"
        position={Position.Right}
        className="!h-2 !w-2 !border-0 !bg-slate-400 !opacity-0"
      />
      <Handle
        id="target-bottom"
        type="target"
        position={Position.Bottom}
        className="!h-2 !w-2 !border-0 !bg-slate-400 !opacity-0"
      />
      <Handle
        id="source-bottom"
        type="source"
        position={Position.Bottom}
        className="!h-2 !w-2 !border-0 !bg-slate-400 !opacity-0"
      />
      <Handle
        id="target-left"
        type="target"
        position={Position.Left}
        className="!h-2 !w-2 !border-0 !bg-slate-400 !opacity-0"
      />
      <Handle
        id="source-left"
        type="source"
        position={Position.Left}
        className="!h-2 !w-2 !border-0 !bg-slate-400 !opacity-0"
      />

      {data.isInitial && (
        <span className="mb-1 block text-[9px] font-bold tracking-widest text-blue-600">
          INITIAL STATE
        </span>
      )}

      <p className="text-sm font-bold text-slate-800">
        {data.label}
      </p>

      <div className="mt-2 border-t border-slate-200 pt-2">
        <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
          Moore Output
        </p>
        <p className="mt-0.5 text-xs font-bold text-emerald-700">
          {data.output}
        </p>
      </div>

      {data.isActive && (
        <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-amber-400 text-[10px] font-bold text-white">
          ✓
        </span>
      )}
    </div>
  );
}

const nodeTypes = {
  machineState: MachineStateNode,
};

interface MachineDiagramProps<
  S extends string,
  I extends string,
  O extends string,
> {
  graph: MachineGraph<S, I, O>;
}

function MachineDiagram<
  S extends string,
  I extends string,
  O extends string,
>({ graph }: MachineDiagramProps<S, I, O>) {
  const { nodes, edges } = useMemo(() => {
    const count = graph.nodes.length;
    const centerX = 350;
    const centerY = 220;
    const radiusX = count === 2 ? 210 : count === 3 ? 230 : 270;
    const radiusY = count === 2 ? 0 : count === 3 ? 150 : 175;

    const positions = new Map<string, { x: number; y: number }>();

    graph.nodes.forEach((node, index) => {
      let x: number;
      let y: number;

      if (count === 1) {
        x = centerX;
        y = centerY;
      } else if (count === 2) {
        x = 100 + index * 420;
        y = centerY;
      } else {
        const angle = -Math.PI / 2 + (2 * Math.PI * index) / count;
        x = centerX + radiusX * Math.cos(angle) - 85;
        y = centerY + radiusY * Math.sin(angle) - 45;
      }

      positions.set(node.id, { x, y });
    });

    const flowNodes: MachineFlowNode[] = graph.nodes.map((node) => ({
      id: node.id,
      type: 'machineState',
      position: positions.get(node.id)!,
      data: {
        label: node.label,
        output: node.output,
        isInitial: node.isInitial,
        isActive: node.isActive,
      },
      draggable: false,
      selectable: false,
    }));

    const flowEdges: Edge[] = graph.edges.map((edge) => {
      const source = positions.get(edge.from)!;
      const target = positions.get(edge.to)!;

      let sourceSide: string;
      let targetSide: string;

      if (edge.from === edge.to) {
        sourceSide = 'source-top';
        targetSide = 'target-right';
      } else {
        const dx = target.x - source.x;
        const dy = target.y - source.y;

        if (Math.abs(dx) >= Math.abs(dy)) {
          sourceSide = dx >= 0 ? 'source-right' : 'source-left';
          targetSide = dx >= 0 ? 'target-left' : 'target-right';
        } else {
          sourceSide = dy >= 0 ? 'source-bottom' : 'source-top';
          targetSide = dy >= 0 ? 'target-top' : 'target-bottom';
        }
      }

      const active = edge.isActive;

      return {
        id: edge.id,
        source: edge.from,
        target: edge.to,
        sourceHandle: sourceSide,
        targetHandle: targetSide,
        type: 'smoothstep',
        label: edge.label,
        animated: active,
        style: {
          stroke: active ? '#f59e0b' : '#94a3b8',
          strokeWidth: active ? 3 : 1.8,
        },
        labelStyle: {
          fill: active ? '#92400e' : '#475569',
          fontSize: 10,
          fontWeight: active ? 700 : 500,
        },
        labelBgStyle: {
          fill: active ? '#fef3c7' : '#ffffff',
          fillOpacity: 0.95,
        },
        labelBgPadding: [5, 3] as [number, number],
        labelBgBorderRadius: 4,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: active ? '#f59e0b' : '#94a3b8',
        },
      };
    });

    return { nodes: flowNodes, edges: flowEdges };
  }, [graph]);

  return (
    <div className="space-y-4">
      {/* MACHINE STATUS */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">Current State</p>
          <p className="mt-1 text-lg font-bold text-slate-900">
            {graph.activeState}
          </p>
        </div>

        <div className="rounded-lg bg-emerald-50 px-4 py-2">
          <p className="text-xs text-emerald-600">Current Output</p>
          <p className="mt-1 text-sm font-bold text-emerald-700">
            {graph.activeOutput}
          </p>
        </div>
      </div>

      {/* FSM DIAGRAM */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-3">
          <div>
            <p className="text-sm font-bold text-slate-700">
              State Transition Diagram
            </p>
            <p className="text-xs text-slate-400">
              Moore Machine · {graph.nodes.length} states · {graph.edges.length} transitions
            </p>
          </div>

          <div className="flex flex-wrap gap-3 text-[10px] font-medium text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border-2 border-slate-400" />
              Inactive
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border-2 border-amber-400 bg-amber-100" />
              Active
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-4 bg-slate-400" />
              Transition
            </span>
          </div>
        </div>

        <div className="h-[440px] w-full">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            fitView
            fitViewOptions={{ padding: 0.2 }}
            minZoom={0.25}
            maxZoom={1.5}
            nodesDraggable={false}
            nodesConnectable={false}
            elementsSelectable={false}
            zoomOnDoubleClick={false}
            proOptions={{ hideAttribution: true }}
          >
            <Background
              variant={BackgroundVariant.Dots}
              gap={18}
              size={1}
              color="#cbd5e1"
            />
            <Controls
              showInteractive={false}
              className="!overflow-hidden !rounded-lg !border-slate-200 !bg-white !shadow-sm"
            />
          </ReactFlow>
        </div>
      </div>

      {/* MOST RECENT TRANSITION */}
      {graph.lastTransition && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
            Most Recent Transition
          </p>
          <p className="mt-1 text-sm text-amber-900">
            {graph.lastTransition.from}
            {' — '}
            <span className="font-semibold">
              {graph.lastTransition.input}
            </span>
            {' → '}
            {graph.lastTransition.to}
          </p>
        </div>
      )}
    </div>
  );
}

export default MachineDiagram;