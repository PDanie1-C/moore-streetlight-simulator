
import { useState } from 'react';

import type { SimulationSnapshot } from '../../backend/types';

interface Props {
  snapshot: SimulationSnapshot;
  spawnVehicle: (zoneId?: string) => void;
  stepVehicle: (vehicleId: string, nextZoneId?: string) => void;
  stepAllVehicles: () => void;
  removeVehicle: (vehicleId: string) => void;
}

const zoneDirectionLabels: Record<string, string> = {
  N_OUT: 'North',
  E_OUT: 'East',
  S_OUT: 'South',
  W_OUT: 'West',
};

function InfraredVehicleControls({
  snapshot,
  spawnVehicle,
  stepVehicle,
  stepAllVehicles,
  removeVehicle,
}: Props) {
  const [selectedZone, setSelectedZone] = useState('');

  const validSelectedZone = snapshot.zones.some(
    (zone) => zone.id === selectedZone
  )
    ? selectedZone
    : '';

  const handleSpawnVehicle = () => {
    spawnVehicle(validSelectedZone || undefined);
  };

  const occupiedZones = snapshot.zoneLights
    .filter((zone) => zone.occupied)
    .map((zone) => zone.zoneId);

  const secondaryButtonStyle = {
    backgroundColor: 'var(--color-surface-elevated)',
    borderColor: 'var(--color-border)',
    color: 'var(--color-text)',
  };

  return (
    <section
      className="rounded-xl border p-4"
      style={{
        backgroundColor: 'var(--color-surface-panel)',
        borderColor: 'var(--color-border)',
      }}
    >
      <div className="mb-3">
        <h4
          className="font-semibold"
          style={{ color: 'var(--color-text)' }}
        >
          Infrared Vehicle Detection
        </h4>

        <p
          className="mt-1 text-xs"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Simulate vehicle detection across road zones.
        </p>
      </div>

      {/* IR Status */}
      <div className="mb-3 grid grid-cols-2 gap-2">
        <div
          className="rounded-lg border p-3"
          style={{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border-subtle)',
          }}
        >
          <p
            className="text-xs"
            style={{ color: 'var(--color-info)' }}
          >
            Active Vehicles
          </p>

          <p
            className="mt-1 text-xl font-bold"
            style={{ color: 'var(--color-info)' }}
          >
            {snapshot.vehicles.length}
          </p>
        </div>

        <div
          className="rounded-lg border p-3"
          style={{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border-subtle)',
          }}
        >
          <p
            className="text-xs"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            Occupied Zones (IR)
          </p>

          <p
            className="mt-1 break-words text-sm font-bold"
            style={{ color: 'var(--color-text)' }}
          >
            {occupiedZones.length > 0
              ? occupiedZones.join(', ')
              : 'All Clear'}
          </p>
        </div>
      </div>

      {/* Spawn Vehicle */}
      <div className="flex flex-col gap-2 sm:flex-row">
        <select
          value={validSelectedZone}
          onChange={(event) => setSelectedZone(event.target.value)}
          className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm outline-none"
          style={{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-text)',
          }}
        >
          <option value="">Default entry zone</option>

          {snapshot.zones.map((zone) => (
            <option key={zone.id} value={zone.id}>
              {zone.id} — {zone.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={handleSpawnVehicle}
          className="rounded-lg px-4 py-2 text-sm font-semibold transition hover:brightness-110 active:scale-[0.98]"
          style={{
            backgroundColor: 'var(--color-primary)',
            color: 'var(--color-text-inverse)',
          }}
        >
          + Spawn Vehicle
        </button>
      </div>

      {/* Move All */}
      <button
        type="button"
        onClick={stepAllVehicles}
        disabled={snapshot.vehicles.length === 0}
        className="mt-2 w-full rounded-lg border px-4 py-2 text-sm font-medium transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
        style={secondaryButtonStyle}
      >
        Move All Vehicles
      </button>

      {/* Vehicle List */}
      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between">
          <p
            className="text-sm font-semibold"
            style={{ color: 'var(--color-text)' }}
          >
            Vehicle List
          </p>

          <span
            className="text-xs"
            style={{ color: 'var(--color-text-muted)' }}
          >
            {snapshot.vehicles.length} total
          </span>
        </div>

        {snapshot.vehicles.length === 0 ? (
          <div
            className="rounded-lg border-2 border-dashed p-4 text-center"
            style={{ borderColor: 'var(--color-border)' }}
          >
            <p
              className="text-sm"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              No vehicles detected.
            </p>

            <p
              className="mt-1 text-xs"
              style={{ color: 'var(--color-text-muted)' }}
            >
              Spawn a vehicle to activate an IR sensor.
            </p>
          </div>
        ) : (
          <div className="max-h-[360px] space-y-2 overflow-y-auto pr-1">
            {snapshot.vehicles.map((vehicle) => {
              const currentZone = snapshot.zones.find(
                (zone) => zone.id === vehicle.zoneId
              );

              const availableNextZones =
                currentZone?.nextZones ?? [];

              const requiresRouteChoice =
                availableNextZones.length > 1;

              return (
                <div
                  key={vehicle.id}
                  className="rounded-lg border p-3"
                  style={{
                    backgroundColor: 'var(--color-surface-elevated)',
                    borderColor: 'var(--color-border)',
                  }}
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div>
                      <p
                        className="text-sm font-semibold"
                        style={{ color: 'var(--color-text)' }}
                      >
                        🚗 {vehicle.id}
                      </p>

                      <p
                        className="text-xs"
                        style={{ color: 'var(--color-text-secondary)' }}
                      >
                        Currently in {vehicle.zoneId}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeVehicle(vehicle.id)}
                      className="rounded-md border px-3 py-1.5 text-xs font-semibold transition hover:brightness-110"
                      style={{
                        borderColor: 'var(--color-danger)',
                        color: 'var(--color-danger)',
                        backgroundColor: 'transparent',
                      }}
                    >
                      Remove
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {requiresRouteChoice ? (
                      availableNextZones.map((nextZoneId) => (
                        <button
                          key={nextZoneId}
                          type="button"
                          onClick={() =>
                            stepVehicle(vehicle.id, nextZoneId)
                          }
                          className="rounded-md px-3 py-2 text-xs font-semibold transition hover:brightness-110"
                          style={{
                            backgroundColor: 'var(--color-primary)',
                            color: 'var(--color-text-inverse)',
                          }}
                        >
                          Exit{' '}
                          {zoneDirectionLabels[nextZoneId] ?? nextZoneId}
                        </button>
                      ))
                    ) : (
                      <button
                        type="button"
                        onClick={() => stepVehicle(vehicle.id)}
                        className="rounded-md px-3 py-2 text-xs font-semibold transition hover:brightness-110"
                        style={{
                          backgroundColor: 'var(--color-surface-hover)',
                          color: 'var(--color-text)',
                        }}
                      >
                        Move →
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default InfraredVehicleControls;