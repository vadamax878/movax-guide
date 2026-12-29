import type { ReactNode } from 'react';

export type BadgeTone = 'gold' | 'champagne' | 'slate' | 'cyan' | 'emerald' | 'sky' | 'amber' | 'violet' | 'rose';

interface ActionBadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  gold: 'bg-[#D6AE63]/12 text-[#C8D5E6] border-[#D6AE63]/25',
  champagne: 'bg-[#F0D9A0]/10 text-[#C8D5E6] border-[#F0D9A0]/20',
  slate: 'bg-white/[0.04] text-[#9898A2] border-white/[0.06]',
  cyan: 'bg-[#D6AE63]/12 text-[#C8D5E6] border-[#D6AE63]/25',
  emerald: 'bg-[#D6AE63]/12 text-[#C8D5E6] border-[#D6AE63]/25',
  sky: 'bg-[#D6AE63]/12 text-[#C8D5E6] border-[#D6AE63]/25',
  amber: 'bg-[#D6AE63]/12 text-[#C8D5E6] border-[#D6AE63]/25',
  violet: 'bg-[#D6AE63]/12 text-[#C8D5E6] border-[#D6AE63]/25',
  rose: 'bg-[#D6AE63]/12 text-[#C8D5E6] border-[#D6AE63]/25',
};

export default function ActionBadge({ children, tone = 'slate', className = '' }: ActionBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold leading-5 whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}