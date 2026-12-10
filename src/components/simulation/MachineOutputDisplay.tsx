
import type { AnyOutput } from '../../backend/types';

interface MachineOutputDisplayProps {
  output: AnyOutput;
  compact?: boolean;
}

function MachineOutputDisplay({
  output,
  compact = false,
}: MachineOutputDisplayProps) {
  // Lux and IR outputs are still simple strings.
  if (typeof output === 'string') {
    return (
      <span className="font-bold text-emerald-700">
        {output}
      </span>
    );
  }

  const lightLabel =
    output.zoneLight.charAt(0).toUpperCase() +
    output.zoneLight.slice(1);

  const isRequesting = output.advanceRequest === 1;

  return (
    <div className={compact ? 'space-y-1' : 'space-y-2'}>
      <div className="flex items-center justify-between gap-2">
        <span className={compact
          ? 'text-[9px] text-slate-500'
          : 'text-xs text-slate-500'
        }>
          Light
        </span>

        <span className={`rounded-full font-bold uppercase ${
          compact
            ? 'px-1.5 py-0.5 text-[8px]'
            : 'px-2 py-1 text-[10px]'
        } ${
          output.zoneLight === 'off'
            ? 'bg-slate-100 text-slate-600'
            : output.zoneLight === 'dim'
              ? 'bg-amber-100 text-amber-700'
              : output.zoneLight === 'normal'
                ? 'bg-yellow-100 text-yellow-700'
                : 'bg-emerald-100 text-emerald-700'
        }`}>
          {lightLabel}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className={compact
          ? 'text-[9px] text-slate-500'
          : 'text-xs text-slate-500'
        }>
          Advance Request
        </span>

        <span className={`rounded-full font-bold ${
          compact
            ? 'px-1.5 py-0.5 text-[8px]'
            : 'px-2 py-1 text-[10px]'
        } ${
          isRequesting
            ? 'bg-emerald-100 text-emerald-700'
            : 'bg-slate-100 text-slate-500'
        }`}>
          {isRequesting ? 'ACTIVE' : 'INACTIVE'}
        </span>
      </div>
    </div>
  );
}

export default MachineOutputDisplay;
