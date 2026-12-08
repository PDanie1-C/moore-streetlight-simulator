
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

  return (
    <section className="rounded-xl border border-slate-200 p-4">

      <div className="mb-3">
        <h4 className="font-semibold text-slate-800">
          Infrared Vehicle Detection
        </h4>

        <p className="mt-1 text-xs text-slate-500">
          Simulate vehicle detection across road zones.
        </p>
      </div>

      {/* IR Status */}
      <div className="mb-3 grid grid-cols-2 gap-2">
        <div className="rounded-lg bg-blue-50 p-3">
          <p className="text-xs text-blue-600">
            Active Vehicles
          </p>

          <p className="mt-1 text-xl font-bold text-blue-800">
            {snapshot.vehicles.length}
          </p>
        </div>

        <div className="rounded-lg bg-slate-100 p-3">
          <p className="text-xs text-slate-500">
            Occupied Zones (IR)
          </p>

          <p className="mt-1 break-words text-sm font-bold text-slate-800">
            {snapshot.zoneLights.some((z) => z.occupied)
              ? snapshot.zoneLights
                  .filter((z) => z.occupied)
                  .map((z) => z.zoneId)
                  .join(', ')
              : 'All Clear'}
          </p>
        </div>
      </div>

      {/* Spawn Vehicle */}
      <div className="flex flex-col gap-2 sm:flex-row">
        <select
          value={validSelectedZone}
          onChange={(event) => setSelectedZone(event.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700"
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
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          + Spawn Vehicle
        </button>
      </div>

      {/* Move All */}
      <button
        type="button"
        onClick={stepAllVehicles}
        disabled={snapshot.vehicles.length === 0}
        className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Move All Vehicles
      </button>

      {/* Vehicle List */}
      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-700">
            Vehicle List
          </p>

          <span className="text-xs text-slate-400">
            {snapshot.vehicles.length} total
          </span>
        </div>

        {snapshot.vehicles.length === 0 ? (
          <div className="rounded-lg border-2 border-dashed border-slate-200 p-4 text-center">
            <p className="text-sm text-slate-500">
              No vehicles detected.
            </p>

            <p className="mt-1 text-xs text-slate-400">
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
                  className="rounded-lg border border-slate-200 p-3"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        🚗 {vehicle.id}
                      </p>

                      <p className="text-xs text-slate-500">
                        Currently in {vehicle.zoneId}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeVehicle(vehicle.id)}
                      className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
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
                          className="rounded-md bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                        >
                          Exit{' '}
                          {zoneDirectionLabels[nextZoneId] ?? nextZoneId}
                        </button>
                      ))
                    ) : (
                      <button
                        type="button"
                        onClick={() => stepVehicle(vehicle.id)}
                        className="rounded-md bg-slate-800 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-700"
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