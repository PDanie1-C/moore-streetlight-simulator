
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
    <section className="rounded-xl border border-slate-200 p-4">

      <div className="mb-3">
        <h4 className="font-semibold text-slate-800">
          Ambient Light Sensor
        </h4>

        <p className="mt-1 text-xs text-slate-500">
          Adjust the simulated lux reading or select a weather preset.
        </p>
      </div>

      {/* Current Reading */}
      <div className="mb-4 flex items-center justify-between rounded-lg bg-amber-50 p-3">
        <div>
          <p className="text-xs font-medium text-amber-700">
            Current Lux Reading
          </p>

          <p className="mt-1 text-2xl font-bold text-amber-800">
            {snapshot.luxValue !== null ? (
              <>
                {snapshot.luxValue}
                <span className="ml-1 text-sm font-medium">
                  lux
                </span>
              </>
            ) : (
              '--'
            )}
          </p>
        </div>

        <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-amber-800">
          {currentCategory}
        </span>
      </div>

      {/* Lux Slider */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label
            htmlFor="lux-slider"
            className="text-sm font-medium text-slate-700"
          >
            Adjust Lux Level
          </label>

          <span className="text-xs text-slate-500">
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
          className="w-full cursor-pointer accent-amber-500"
        />

        <div className="mt-1 flex justify-between text-[10px] text-slate-400">
          <span>0 lux</span>
          <span>500 lux</span>
        </div>

        {/* Lux Classification */}
        <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded-lg bg-slate-100 p-2">
            <p className="font-bold text-slate-700">0–16</p>
            <p className="mt-1 text-slate-500">LOW</p>
          </div>

          <div className="rounded-lg bg-slate-100 p-2">
            <p className="font-bold text-slate-700">17–65</p>
            <p className="mt-1 text-slate-500">MED</p>
          </div>

          <div className="rounded-lg bg-slate-100 p-2">
            <p className="font-bold text-slate-700">&gt;65</p>
            <p className="mt-1 text-slate-500">HIGH</p>
          </div>
        </div>
      </div>

      {/* Weather Presets */}
      <div className="mt-4">
        <p className="mb-2 text-sm font-medium text-slate-700">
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
                className={`rounded-lg border p-2 text-center transition ${
                  isActive
                    ? 'border-amber-400 bg-amber-50 ring-1 ring-amber-300'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <p className="text-xs font-semibold text-slate-800">
                  {preset.label}
                </p>

                <p className="mt-1 text-[10px] text-slate-500">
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