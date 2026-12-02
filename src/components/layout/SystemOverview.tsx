
import type { SimulationSnapshot } from '../../backend/types';

interface SystemOverviewProps {
  snapshot: SimulationSnapshot;
}

function SystemOverview({ snapshot }: SystemOverviewProps) {
  const roadLabel =
    snapshot.roadConfig.type === 'single-lane'
      ? 'Single Lane'
      : snapshot.roadConfig.type === 'double-lane'
        ? 'Double Lane'
        : 'Intersection';

  const roadDescription =
    snapshot.roadConfig.type === 'single-lane'
      ? `${snapshot.roadConfig.lightCount} zones`
      : snapshot.roadConfig.type === 'double-lane'
        ? `${snapshot.roadConfig.lightsPerLane} per lane`
        : '4-way junction';

  const overviewItems = [
    {
      label: 'Ambient Light',
      value: snapshot.luxValue !== null
        ? `${snapshot.luxValue} lux`
        : '--',
      detail: snapshot.luxCategory ?? 'No classification',
      valueColor: 'text-amber-600',
    },
    {
      label: 'Main Machine',
      value: snapshot.mainState,
      detail: `Output: ${snapshot.mainOutput.replaceAll('_', ' ')}`,
      valueColor: 'text-slate-800',
    },
    {
      label: 'Road Configuration',
      value: roadLabel,
      detail: roadDescription,
      valueColor: 'text-slate-800',
    },
    {
      label: 'Active Vehicles',
      value: String(snapshot.vehicles.length),
      detail: 'Vehicles on the road',
      valueColor: 'text-blue-600',
    },
    {
      label: 'Monitored Zones',
      value: String(snapshot.zones.length),
      detail: 'Configured road zones',
      valueColor: 'text-slate-800',
    },
  ];

  return (
    <aside
      id="overview"
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:top-5"
    >
      <div className="mb-3">
        <h2 className="text-sm font-bold text-slate-900">
          System Overview
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Live simulation status
        </p>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {overviewItems.map((item) => (
          <div
            key={item.label}
            className="min-w-0 rounded-lg bg-slate-50 px-3 py-2.5"
          >
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
              {item.label}
            </p>

            <p className={`mt-1 truncate text-sm font-bold ${item.valueColor}`}>
              {item.value}
            </p>

            <p className="mt-0.5 truncate text-[11px] text-slate-500">
              {item.detail}
            </p>
          </div>
        ))}
      </div>
    </aside>
  );
}

export default SystemOverview;
