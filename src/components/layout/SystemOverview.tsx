
import { FiActivity } from 'react-icons/fi';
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

  // Count zones in each distinct Main FSM condition.
  const detectedCount = Object.values(snapshot.mainStates).filter(
    (state) => state === 'Object-Detected',
  ).length;

  const advanceLitCount = snapshot.zoneLights.filter(
    (zone) => zone.isAdvanceIlluminated,
  ).length;

  const requestingCount = Object.values(snapshot.mainOutputs).filter(
    (output) => output.advanceRequest === 1,
  ).length;

  const totalMachines = snapshot.zones.length * 2 + 1;

  const overviewItems = [
    {
      label: 'Ambient Light',
      value:
        snapshot.luxValue !== null
          ? `${snapshot.luxValue} lux`
          : '--',
      detail: snapshot.luxCategory ?? 'No classification',
      valueColor: 'var(--color-primary-text)',
    },
    {
      label: 'Main Controllers',
      value: `${requestingCount} requesting`,
      detail: `${detectedCount} detected · ${advanceLitCount} advance-lit · ${totalMachines} machines`,
      valueColor: 'var(--color-text)',
    },
    {
      label: 'Road Configuration',
      value: roadLabel,
      detail: roadDescription,
      valueColor: 'var(--color-text)',
    },
    {
      label: 'Active Vehicles',
      value: String(snapshot.vehicles.length),
      detail: 'Vehicles on the road',
      valueColor: 'var(--color-info)',
    },
    {
      label: 'Monitored Zones',
      value: String(snapshot.zones.length),
      detail: 'Configured road zones',
      valueColor: 'var(--color-text)',
    },
  ];

  return (
    <aside
      id="overview"
      className="rounded-xl border p-4"
      style={{
        backgroundColor: 'var(--color-surface)',
        borderColor: 'var(--color-border)',
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      <div className="mb-3">
        <div className="flex items-center gap-2">
          <FiActivity
            size={15}
            aria-hidden="true"
            className="shrink-0"
            style={{ color: 'var(--color-text-muted)' }}
          />
          <h2
            className="text-sm font-bold"
            style={{ color: 'var(--color-text)' }}
          >
            System Overview
          </h2>
        </div>

        <p
          className="mt-1 text-xs"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Live simulation status
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
        {overviewItems.map((item) => (
          <div
            key={item.label}
            className="min-w-0 rounded-lg border px-3 py-2.5 transition-colors"
            style={{
              backgroundColor:
                item.label === 'Ambient Light'
                  ? 'var(--color-primary-subtle)'
                  : 'var(--color-surface-elevated)',
              borderColor:
                item.label === 'Ambient Light'
                  ? 'var(--color-primary-muted)'
                  : 'var(--color-border-subtle)',
            }}
          >
            <p
              className="text-[10px] font-semibold uppercase tracking-wide"
              style={{ color: 'var(--color-text-muted)' }}
            >
              {item.label}
            </p>

            <p
              className="mt-1 truncate text-sm font-bold"
              style={{ color: item.valueColor }}
            >
              {item.value}
            </p>

            <p
              className="mt-0.5 truncate text-[11px]"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              {item.detail}
            </p>
          </div>
        ))}
      </div>
    </aside>
  );
}

export default SystemOverview;
