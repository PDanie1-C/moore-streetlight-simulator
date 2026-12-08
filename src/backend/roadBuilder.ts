import type { RoadConfig, ZoneConfig } from './types';

export const ADVANCE_ILLUMINATION_DEPTH = 3;

type BaseZone = Omit<ZoneConfig, 'advanceTargets'>;

function assertPositiveInt(value: number, name: string): void {
  if (!Number.isInteger(value) || value < 1) {
    throw new RangeError(`${name} must be an integer >= 1, received: ${value}`);
  }
}

function buildSingleLane(lightCount: number): BaseZone[] {
  assertPositiveInt(lightCount, 'lightCount');

  const zones: BaseZone[] = [];
  for (let i = 1; i <= lightCount; i++) {
    zones.push({
      id: `Z${i}`,
      label: `Zone ${i}`,
      nextZones: i < lightCount ? [`Z${i + 1}`] : [],
      role: 'segment',
    });
  }
  return zones;
}

function buildDoubleLane(lightsPerLane: number): BaseZone[] {
  assertPositiveInt(lightsPerLane, 'lightsPerLane');

  const zones: BaseZone[] = [];

  // lane a: papuntang kanan (a1 -> a2 -> ... -> an)
  for (let i = 1; i <= lightsPerLane; i++) {
    zones.push({
      id: `A${i}`,
      label: `Lane A - Zone ${i}`,
      nextZones: i < lightsPerLane ? [`A${i + 1}`] : [],
      lane: 'A',
      role: 'segment',
    });
  }

  // lane b: kasalubong na direction (bn -> ... -> b2 -> b1)
  for (let i = 1; i <= lightsPerLane; i++) {
    zones.push({
      id: `B${i}`,
      label: `Lane B - Zone ${i}`,
      nextZones: i > 1 ? [`B${i - 1}`] : [],
      lane: 'B',
      role: 'segment',
    });
  }

  return zones;
}

function buildIntersection(): BaseZone[] {
  return [
    { id: 'N_IN', label: 'North Approach', nextZones: ['CENTER'], role: 'approach' },
    { id: 'S_IN', label: 'South Approach', nextZones: ['CENTER'], role: 'approach' },
    { id: 'E_IN', label: 'East Approach', nextZones: ['CENTER'], role: 'approach' },
    { id: 'W_IN', label: 'West Approach', nextZones: ['CENTER'], role: 'approach' },
    {
      id: 'CENTER',
      label: 'Center Junction',
      nextZones: ['N_OUT', 'S_OUT', 'E_OUT', 'W_OUT'],
      role: 'center',
    },
    { id: 'N_OUT', label: 'North Exit', nextZones: [], role: 'exit' },
    { id: 'S_OUT', label: 'South Exit', nextZones: [], role: 'exit' },
    { id: 'E_OUT', label: 'East Exit', nextZones: [], role: 'exit' },
    { id: 'W_OUT', label: 'West Exit', nextZones: [], role: 'exit' },
  ];
}

// bfs hanggang depth 3 sa nextZones para makuha ung 3 streetlights ahead nang walang duplicates o cycles
export function computeAdvanceTargets(
  zones: readonly BaseZone[],
  startId: string,
  maxDepth = ADVANCE_ILLUMINATION_DEPTH,
): string[] {
  const zoneMap = new Map(zones.map((z) => [z.id, z]));
  const targets: string[] = [];
  const visited = new Set<string>([startId]);
  const queue: Array<{ id: string; depth: number }> = [{ id: startId, depth: 0 }];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current.depth >= maxDepth) continue;

    const zone = zoneMap.get(current.id);
    if (!zone) continue;

    for (const nextId of zone.nextZones) {
      if (!visited.has(nextId) && zoneMap.has(nextId)) {
        visited.add(nextId);
        targets.push(nextId);
        queue.push({ id: nextId, depth: current.depth + 1 });
      }
    }
  }

  return targets;
}

function attachAdvanceTargets(baseZones: BaseZone[]): ZoneConfig[] {
  return baseZones.map((zone) => ({
    ...zone,
    advanceTargets: computeAdvanceTargets(baseZones, zone.id),
  }));
}

export function buildRoad(config: RoadConfig): ZoneConfig[] {
  switch (config.type) {
    case 'single-lane':
      return attachAdvanceTargets(buildSingleLane(config.lightCount));
    case 'double-lane':
      return attachAdvanceTargets(buildDoubleLane(config.lightsPerLane));
    case 'intersection':
      return attachAdvanceTargets(buildIntersection());
  }
}

export function getEntryZones(zones: ZoneConfig[]): ZoneConfig[] {
  const referenced = new Set<string>();
  for (const zone of zones) {
    for (const nextId of zone.nextZones) {
      referenced.add(nextId);
    }
  }
  return zones.filter((zone) => !referenced.has(zone.id));
}
