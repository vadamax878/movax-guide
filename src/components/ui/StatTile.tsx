import type { LucideIcon } from 'lucide-react';
import { Info } from 'lucide-react';
import Tooltip from './Tooltip';

type Accent = 'gold' | 'champagne' | 'cyan' | 'emerald' | 'amber';

const ACCENT_STYLES: Record<Accent, { iconBox: string; bar: string; value: string }> = {
  gold: {
    iconBox: 'bg-[#D6AE63]/10 border-[#D6AE63]/25 text-[#C8D5E6]',
    bar: 'from-[#F0D9A0] to-[#B8934A]',
    value: 'text-[#F2F1ED]',
  },
  champagne: {
    iconBox: 'bg-[#F0D9A0]/10 border-[#F0D9A0]/25 text-[#C8D5E6]',
    bar: 'from-[#F0D9A0] to-[#D6AE63]',
    value: 'text-[#F2F1ED]',
  },
  cyan: {
    iconBox: 'bg-[#55C8D9]/10 border-[#55C8D9]/25 text-[#9AE6F2]',
    bar: 'from-[#55C8D9] to-[#2B8FA3]',
    value: 'text-[#F2F1ED]',
  },
  emerald: {
    iconBox: 'bg-emerald-500/10 border-emerald-400/25 text-emerald-300',
    bar: 'from-emerald-400 to-emerald-600',
    value: 'text-[#F2F1ED]',
  },
  amber: {
    iconBox: 'bg-amber-500/10 border-amber-400/25 text-amber-300',
    bar: 'from-amber-400 to-amber-900',
    value: 'text-[#F2F1ED]',
  },
};

interface StatTileProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  sublabel?: string;
  tooltip?: string;
  accent?: Accent;
  className?: string;
}

export default function StatTile({
  icon: Icon,
  label,
  value,
  sublabel,
  tooltip,
  accent = 'gold',
  className = '',
}: StatTileProps) {
  const s = ACCENT_STYLES[accent] ?? ACCENT_STYLES.gold;
  return (
    <div
      className={`lux-panel arctic-panel-interactive relative overflow-hidden rounded-2xl p-4 md:p-5 flex flex-col gap-3 ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={`inline-flex items-center justify-center w-9 h-9 rounded-xl border ${s.iconBox} shrink-0`}>
          <Icon className="w-4 h-4" strokeWidth={1.9} />
        </span>
        {tooltip && (
          <Tooltip content={tooltip}>
            <button
              type="button"
              aria-label={label}
              className="p-1 rounded-lg text-[#7A8FA9] hover:text-[#DCE8F5] transition-colors"
            >
              <Info className="w-3.5 h-3.5" />
            </button>
          </Tooltip>
        )}
      </div>

      <div>
        <p className={`font-heading font-extrabold text-2xl md:text-[28px] leading-none tracking-tight tabular-nums ${s.value}`}>
          {value}
        </p>
        <p className="mt-2 text-xs md:text-[12px] font-semibold text-[#9898A2]">{label}</p>
        {sublabel && <p className="mt-0.5 text-[10.5px] text-[#7A8FA9]">{sublabel}</p>}
      </div>

      <span
        className={`absolute bottom-0 inset-x-0 h-[1px] bg-gradient-to-l ${s.bar} opacity-40`}
        aria-hidden
      />
    </div>
  );
}