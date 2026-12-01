
import { useCallback, useState } from 'react';

import {
  createSimulator,
  type StreetlightSimulator,
} from '../backend';

import type {
  RoadConfig,
  SimulationSnapshot,
  SimulationGraphs,
  WeatherPreset,
} from '../backend/types';

const INITIAL_ROAD_CONFIG: RoadConfig = {
  type: 'single-lane',
  lightCount: 5,
};

export function useStreetlightSimulation() {
  // Create the simulator only once.
  const [simulator] = useState<StreetlightSimulator>(
    () => createSimulator(INITIAL_ROAD_CONFIG)
  );

  // Store the latest simulation data in React state.
  const [snapshot, setSnapshot] = useState<SimulationSnapshot>(
    () => simulator.getSnapshot()
  );

  const [graphs, setGraphs] = useState<SimulationGraphs>(
    () => simulator.getGraphs()
  );

  // Synchronize React with the simulator.
  const refresh = useCallback(() => {
    setSnapshot(simulator.getSnapshot());
    setGraphs(simulator.getGraphs());
  }, [simulator]);

  // Sensor controls
  const setLux = useCallback(
    (lux: number) => {
      simulator.setLux(lux);
      refresh();
    },
    [simulator, refresh]
  );

  const setWeatherPreset = useCallback(
    (preset: WeatherPreset) => {
      simulator.setWeatherPreset(preset);
      refresh();
    },
    [simulator, refresh]
  );

  // Vehicle controls
  const spawnVehicle = useCallback(
    (zoneId?: string) => {
      const vehicle = simulator.spawnVehicle(zoneId);
      refresh();
      return vehicle;
    },
    [simulator, refresh]
  );

  const stepVehicle = useCallback(
    (vehicleId: string, nextZoneId?: string) => {
      const vehicle = simulator.stepVehicle(vehicleId, nextZoneId);
      refresh();
      return vehicle;
    },
    [simulator, refresh]
  );

  const stepAllVehicles = useCallback(() => {
    simulator.stepAllVehicles();
    refresh();
  }, [simulator, refresh]);

  const removeVehicle = useCallback(
    (vehicleId: string) => {
      simulator.removeVehicle(vehicleId);
      refresh();
    },
    [simulator, refresh]
  );

  // General simulation controls
  const reset = useCallback(() => {
    simulator.reset();
    refresh();
  }, [simulator, refresh]);

  const setRoadConfig = useCallback(
    (config: RoadConfig) => {
      simulator.setRoadConfig(config);
      refresh();
    },
    [simulator, refresh]
  );

  return {
    snapshot,
    graphs,

    setLux,
    setWeatherPreset,

    spawnVehicle,
    stepVehicle,
    stepAllVehicles,
    removeVehicle,

    reset,
    setRoadConfig,
  };
}
