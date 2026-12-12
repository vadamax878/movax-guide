interface TroopMixChartProps {
  infantry: number;
  lancer: number;
  marksman: number;
}

export default function TroopMixChart({ infantry, lancer, marksman }: TroopMixChartProps) {
  const total = infantry + lancer + marksman;
  const iPct = total ? Math.round((infantry / total) * 100) : 0;
  const lPct = total ? Math.round((lancer / total) * 100) : 0;
  const mPct = total ? Math.round((marksman / total) * 100) : 0;

  return (
    <div className="glass-3d p-6 rounded-[24px] border border-white/5">
      <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider text-right mb-5">تشكيلة القوات (Troop Mix)</h3>
      <div className="space-y-6">
        {[
          { label: 'مشاة', labelAr: 'Infantry', value: iPct, color: 'bg-blue-500' },
          { label: 'رماح', labelAr: 'Lancer', value: lPct, color: 'bg-emerald-500' },
          { label: 'رماة', labelAr: 'Marksman', value: mPct, color: 'bg-amber-500' },
        ].map((t) => (
          <div key={t.label} className="text-right">
            <div className="flex justify-between mb-1 text-xs font-bold text-white/70">
              <span>{t.label}</span>
              <span>{t.value}%</span>
            </div>
            <div className="w-full bg-white/5 rounded-full h-3 overflow-hidden">
              <div className={`${t.color} h-full`} style={{ width: `${t.value}%` }}></div>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-[10px] text-white/40 font-arabic italic">
        النسبة تعتمد على الحساب القياسي للمراجع؛oupe قد تختلف حسب حسابك الخاص.
      </p>
    </div>
  );
}
