interface BattleTypeSelectorProps {
  value: string;
  onChange: (v: string) => void;
  types: { id: string; label: string; labelAr: string }[];
}

export default function BattleTypeSelector({ value, onChange, types }: BattleTypeSelectorProps) {
  return (
    <div className="glass-3d p-4 rounded-[20px] border border-white/5">
      <label className="text-[10px] font-bold text-amber-400 uppercase tracking-wider text-right block mb-3">
        اختر نوع المعركة
      </label>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {types.map((t) => (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition-all ${
              value === t.id
                ? 'gold-bg text-black shadow-lg'
                : 'border border-white/5 bg-white/5 text-white/60 hover:text-white hover:border-white/30'
            }`}
          >
            {t.labelAr}
          </button>
        ))}
      </div>
    </div>
  );
}
