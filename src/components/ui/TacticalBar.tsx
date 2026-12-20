interface TacticalBarProps {
  label: string;
  value: number;
  max: number;
  colorClass: string;
  meta?: string;
}

export default function TacticalBar({ label, value, max, colorClass, meta }: TacticalBarProps) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-[#DCE8F5]">{label}</span>
        <span className="tabular-nums text-[#93A5BD]">
          <strong className="text-[#F2F6FB] font-bold">{value}</strong>
          <span className="mx-1 text-[#5D718C]">/</span>
          <span>{pct}%</span>
          {meta && <span className="ms-1.5 text-[#5D718C]">· {meta}</span>}
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-white/[0.06] overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${colorClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
