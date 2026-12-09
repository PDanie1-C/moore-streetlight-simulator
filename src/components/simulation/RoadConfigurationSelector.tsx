import { useState } from 'react';
import type { CSSProperties } from 'react';

import type { RoadConfig, RoadType } from '../../backend/types';

interface RoadConfigurationSelectorProps {
  currentConfig: RoadConfig;
  setRoadConfig: (config: RoadConfig) => void;
}

function RoadConfigurationSelector({
  currentConfig,
  setRoadConfig,
}: RoadConfigurationSelectorProps) {
  const [selectedType, setSelectedType] = useState<RoadType>(
    currentConfig.type
  );

  const [zoneCount, setZoneCount] = useState(
    currentConfig.type === 'single-lane'
      ? currentConfig.lightCount
      : currentConfig.type === 'double-lane'
        ? currentConfig.lightsPerLane
        : 5
  );

  const handleApply = () => {
    let newConfig: RoadConfig;

    switch (selectedType) {
      case 'single-lane':
        newConfig = {
          type: 'single-lane',
          lightCount: zoneCount,
        };
        break;

      case 'double-lane':
        newConfig = {
          type: 'double-lane',
          lightsPerLane: zoneCount,
        };
        break;

      case 'intersection':
        newConfig = {
          type: 'intersection',
        };
        break;
    }

    setRoadConfig(newConfig);
  };

  const hasValidCount =
    Number.isInteger(zoneCount) &&
    zoneCount >= 1 &&
    zoneCount <= 30;

  const isSameConfiguration = (() => {
    if (selectedType !== currentConfig.type) return false;

    if (selectedType === 'single-lane' && currentConfig.type === 'single-lane') {
      return zoneCount === currentConfig.lightCount;
    }

    if (selectedType === 'double-lane' && currentConfig.type === 'double-lane') {
      return zoneCount === currentConfig.lightsPerLane;
    }

    return selectedType === 'intersection';
  })();

  const isApplyDisabled =
    (selectedType !== 'intersection' && !hasValidCount) ||
    isSameConfiguration;

  const handleTypeChange = (type: RoadType) => {
    setSelectedType(type);

    if (type === 'single-lane' && currentConfig.type === 'single-lane') {
      setZoneCount(currentConfig.lightCount);
    } else if (type === 'double-lane' && currentConfig.type === 'double-lane') {
      setZoneCount(currentConfig.lightsPerLane);
    } else {
      setZoneCount(5);
    }
  };

  const fieldStyle: CSSProperties = {
    backgroundColor: 'var(--color-surface-inset)',
    borderColor: 'var(--color-border-strong)',
    color: 'var(--color-text)',
    ['--tw-ring-color' as string]: 'var(--color-focus)',
  };

  const applyButtonStyle: CSSProperties = isApplyDisabled
    ? {
        backgroundColor: 'var(--color-surface-hover)',
        color: 'var(--color-text-muted)',
      }
    : {
        backgroundColor: 'var(--color-primary)',
        color: 'var(--color-text-inverse)',
      };

  return (
    <div
      className="flex flex-wrap items-center gap-3 rounded-lg border p-3 transition-colors duration-200"
      style={{
        backgroundColor: 'var(--color-surface-elevated)',
        borderColor: 'var(--color-border)',
      }}
    >
      <label
        htmlFor="road-type"
        className="text-xs font-semibold"
        style={{ color: 'var(--color-text)' }}
      >
        Road Configuration
      </label>

      <select
        id="road-type"
        value={selectedType}
        onChange={(event) =>
          handleTypeChange(event.target.value as RoadType)
        }
        className="min-w-36 rounded-lg border px-3 py-2 text-sm outline-none transition focus:ring-2"
        style={fieldStyle}
      >
        <option value="single-lane">Single Lane</option>
        <option value="double-lane">Double Lane</option>
        <option value="intersection">Intersection</option>
      </select>

      {selectedType !== 'intersection' && (
        <div className="flex items-center gap-2">
          <label
            htmlFor="zone-count"
            className="text-xs"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {selectedType === 'single-lane'
              ? 'Zones'
              : 'Zones per lane'}
          </label>

          <input
            id="zone-count"
            type="number"
            min="1"
            max="30"
            step="1"
            value={zoneCount}
            onChange={(event) =>
              setZoneCount(Number(event.target.value))
            }
            className="w-20 rounded-lg border px-3 py-2 text-sm outline-none transition focus:ring-2"
            style={fieldStyle}
          />
        </div>
      )}

      <button
        type="button"
        onClick={handleApply}
        disabled={isApplyDisabled}
        className="rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed"
        style={applyButtonStyle}
      >
        Apply
      </button>

      <p
        className="w-full text-[11px]"
        style={{ color: 'var(--color-text-secondary)' }}
      >
        Applying a different configuration resets the simulation.
      </p>
    </div>
  );
}

export default RoadConfigurationSelector;
