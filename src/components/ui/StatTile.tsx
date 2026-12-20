import type { LucideIcon } from 'lucide-react';
import { Info } from 'lucide-react';
import Tooltip from './Tooltip';

type Accent = 'cyan' | 'gold' | 'emerald' | 'amber' | 'rose';

interface StatTileProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  sublabel?: string;
  tooltip?: string;
  accent?: Accent;
  className?: string;
}

const ACCENT_STYLES: Record<Accent, { iconBox: string; bar: string; value: string }> = {
  cyan: {
    iconBox: 'bg-[#55C8D9]/10 border-[#55C8D9]/25 text-[#55C8D9]',
    bar: 'from-[#55C8D9] to-[#2B8FA3]',
    value: 'text-[#E8F8FB]',
  },
  gold: {
    iconBox: 'bg-[#D6AE63]/10 border-[#D6AE63]/30 text-[#EED9A3]',
    bar: 'from-[#EED9A3] to-[#B8934A]',
    value: 'text-[#F5E6BE]',
  },
  emerald: {
    iconBox: 'bg-emerald-500/10 border-emerald-400/25 text-emerald-300',
    bar: 'from-emerald-400 to-emerald-600',
    value: 'text-emerald-50',
  },
  amber: {
    iconBox: 'bg-amber-500/10 border-amber-400/25 text-amber-300',
    bar: 'from-amber-400 to-amber-600',
    value: 'text-amber-50',
  },
  rose: {
    iconBox: 'bg-rose-500/10 border-rose-400/25 text-rose-300',
    bar: 'from-rose-400 to-rose-600',
    value: 'text-rose-50',
  },
};

export default function StatTile({
  icon: Icon,
  label,
  value,
  sublabel,
  tooltip,
  accent = 'cyan',
  className = '',
}: StatTileProps) {
  const s = ACCENT_STYLES[accent];
  return (
    <div
      className={`arctic-panel arctic-panel-interactive relative overflow-hidden rounded-2xl p-4 md:p-5 flex flex-col gap-3 ${className}`}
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
        <p className={`font-heading font-extrabold text-2xl md:text-[30px] leading-none tracking-tight tabular-nums ${s.value}`}>
          {value}
        </p>
        <p className="mt-2 text-xs md:text-[13px] font-semibold text-[#C8D5E6]">{label}</p>
        {sublabel && <p className="mt-0.5 text-[11px] text-[#7A8FA9]">{sublabel}</p>}
      </div>

      <span
        className={`absolute bottom-0 inset-x-0 h-[2px] bg-gradient-to-l ${s.bar} opacity-65`}
        aria-hidden
      />
    </div>
  );
}
