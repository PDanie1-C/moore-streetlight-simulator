

import { WEATHER_PRESETS } from '../../backend/luxClassifier';
import type {
  SimulationSnapshot,
  WeatherPreset,
} from '../../backend/types';

interface Props {
  snapshot: SimulationSnapshot;
  setLux: (lux: number) => void;
  setWeatherPreset: (preset: WeatherPreset) => void;
}

const weatherPresets = [
  {
    value: 'sunny',
    label: 'Sunny',
    lux: WEATHER_PRESETS.sunny,
    description: 'Bright daylight',
  },
  {
    value: 'cloudy',
    label: 'Cloudy',
    lux: WEATHER_PRESETS.cloudy,
    description: 'Moderate ambient light',
  },
  {
    value: 'foggy',
    label: 'Foggy',
    lux: WEATHER_PRESETS.foggy,
    description: 'Reduced visibility',
  },
  {
    value: 'rainy',
    label: 'Rainy',
    lux: WEATHER_PRESETS.rainy,
    description: 'Moderate ambient light (rainy)',
  },
  {
    value: 'moonlit',
    label: 'Moonlit',
    lux: WEATHER_PRESETS.moonlit,
    description: 'Very dark surroundings',
  },
] satisfies {
  value: WeatherPreset;
  label: string;
  lux: number;
  description: string;
}[];

function AmbientLightControls({
  snapshot,
  setLux,
  setWeatherPreset,
}: Props) {
  const currentLux = snapshot.luxValue ?? 0;

  const currentCategory =
    snapshot.luxCategory?.replace(' LUX', '') ?? 'UNSET';

  return (
    <section
      className="space-y-4 rounded-xl border p-4"
      style={{
        backgroundColor: 'var(--color-surface-panel)',
        borderColor: 'var(--color-border)',
      }}
    >
      <div>
        <h4
          className="font-semibold"
          style={{ color: 'var(--color-text)' }}
        >
          Ambient Light Sensor
        </h4>

        <p
          className="mt-1 text-xs"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Adjust the simulated lux reading or select a weather preset.
        </p>
      </div>

      {/* Current Reading */}
      <div
        className="flex items-center justify-between gap-3 rounded-lg border p-3"
        style={{
          backgroundColor: 'var(--color-primary-subtle)',
          borderColor: 'var(--color-primary-muted)',
        }}
      >
        <div>
          <p
            className="text-xs font-medium"
            style={{ color: 'var(--color-primary)' }}
          >
            Current Lux Reading
          </p>

          <p
            className="mt-1 text-2xl font-bold"
            style={{ color: 'var(--color-text)' }}
          >
            {snapshot.luxValue !== null ? (
              <>
                {snapshot.luxValue}
                <span
                  className="ml-1 text-sm font-medium"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  lux
                </span>
              </>
            ) : (
              '--'
            )}
          </p>
        </div>

        <span
          className="rounded-full border px-3 py-1 text-xs font-bold"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-primary-muted)',
            color: 'var(--color-primary)',
          }}
        >
          {currentCategory}
        </span>
      </div>

      {/* Lux Slider */}
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <label
            htmlFor="lux-slider"
            className="text-sm font-medium"
            style={{ color: 'var(--color-text)' }}
          >
            Adjust Lux Level
          </label>

          <span
            className="text-xs"
            style={{ color: 'var(--color-text-muted)' }}
          >
            0–500 lux
          </span>
        </div>

        <input
          id="lux-slider"
          type="range"
          min="0"
          max="500"
          step="1"
          value={currentLux}
          onChange={(event) =>
            setLux(Number(event.target.value))
          }
          className="w-full cursor-pointer"
          style={{ accentColor: 'var(--color-primary)' }}
        />

        <div
          className="mt-1 flex justify-between text-[10px]"
          style={{ color: 'var(--color-text-muted)' }}
        >
          <span>0 lux</span>
          <span>500 lux</span>
        </div>

        {/* Lux Classification */}
        <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
          {[
            { range: '0–16', category: 'LOW' },
            { range: '17–65', category: 'MED' },
            { range: '>65', category: 'HIGH' },
          ].map((item) => (
            <div
              key={item.category}
              className="rounded-lg border p-2"
              style={{
                backgroundColor: 'var(--color-surface-elevated)',
                borderColor: 'var(--color-border-subtle)',
              }}
            >
              <p
                className="font-bold"
                style={{ color: 'var(--color-text)' }}
              >
                {item.range}
              </p>

              <p
                className="mt-1"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                {item.category}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Weather Presets */}
      <div>
        <p
          className="mb-2 text-sm font-medium"
          style={{ color: 'var(--color-text)' }}
        >
          Weather Presets
        </p>

        <div className="grid grid-cols-3 gap-2">
          {weatherPresets.map((preset) => {
            const isActive =
              snapshot.weatherPreset === preset.value;

            return (
              <button
                key={preset.value}
                type="button"
                onClick={() => setWeatherPreset(preset.value)}
                title={preset.description}
                aria-pressed={isActive}
                className="rounded-lg border p-2 text-center transition-colors hover:brightness-110"
                style={{
                  backgroundColor: isActive
                    ? 'var(--color-primary-subtle)'
                    : 'var(--color-surface-elevated)',
                  borderColor: isActive
                    ? 'var(--color-primary)'
                    : 'var(--color-border)',
                  boxShadow: isActive
                    ? '0 0 1rem var(--shadow-gold)'
                    : 'none',
                }}
              >
                <p
                  className="text-xs font-semibold"
                  style={{
                    color: isActive
                      ? 'var(--color-primary)'
                      : 'var(--color-text)',
                  }}
                >
                  {preset.label}
                </p>

                <p
                  className="mt-1 text-[10px]"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  {preset.lux} lux
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default AmbientLightControls;