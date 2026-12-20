import type { ReactNode } from 'react';

export type BadgeTone = 'cyan' | 'gold' | 'emerald' | 'sky' | 'amber' | 'violet' | 'slate' | 'rose';

interface ActionBadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  cyan: 'bg-[#55C8D9]/12 text-[#9AE6F2] border-[#55C8D9]/30',
  gold: 'bg-[#D6AE63]/14 text-[#EED9A3] border-[#D6AE63]/35',
  emerald: 'bg-emerald-500/12 text-emerald-300 border-emerald-400/25',
  sky: 'bg-sky-500/12 text-sky-300 border-sky-400/25',
  amber: 'bg-amber-500/12 text-amber-300 border-amber-400/25',
  violet: 'bg-violet-500/12 text-violet-300 border-violet-400/25',
  slate: 'bg-white/[0.06] text-[#B6C5D8] border-white/10',
  rose: 'bg-rose-500/12 text-rose-300 border-rose-400/25',
};

export default function ActionBadge({ children, tone = 'slate', className = '' }: ActionBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold leading-5 whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
