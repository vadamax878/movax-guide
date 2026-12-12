interface RatingBadgeProps {
  score: number | null;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function RatingBadge({ score, label, size = 'md' }: RatingBadgeProps) {
  const sizes: Record<string, { text: string; bar: string; h: string }> = {
    sm: { text: 'text-xs', bar: 'h-1', h: 'h-6' },
    md: { text: 'text-sm', bar: 'h-2', h: 'h-8' },
    lg: { text: 'text-base', bar: 'h-3', h: 'h-10' },
  };
  const s = sizes[size] ?? sizes['md'];

  const pct = score ?? 0;
  const color =
    pct >= 80 ? 'text-amber-400' : pct >= 60 ? 'text-emerald-400' : pct >= 40 ? 'text-blue-400' : 'text-rose-400';

  return (
    <div className="text-right space-y-1">
      {label && <span className={`text-[10px] font-bold text-white/50 uppercase tracking-wider ${s.text}`}>{label}</span>}
      <div className="flex items-baseline gap-1.5">
        <span className={`font-heading font-bold ${s.text} ${color}`}>{score === null ? '—' : score}</span>
        <span className="text-xs text-white/40">/ 100</span>
      </div>
      <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
        <div
          className="bg-gradient-to-r from-amber-500 to-rose-500 h-full transition-all duration-700"
          style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
        ></div>
      </div>
    </div>
  );
}
