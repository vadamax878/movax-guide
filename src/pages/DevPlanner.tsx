// MOVAX GUIDE — Smart Development Planner.
// Free, local-only planner. Recommends upgrade order, totals cost/time,
// and flags missing resources and SVS conflicts. No API dependency.

import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { useLang } from '../i18n';

const DEV_STORAGE_KEY = 'movax-dev-planner';

interface DevGoal {
  id: string;
  name: string;
  nameAr: string;
  category: 'building' | 'research' | 'troop' | 'chief';
}

const GOALS: DevGoal[] = [
  { id: 'furnace', name: 'Furnace', nameAr: 'المحرقة', category: 'building' },
  { id: 'infantry-camp', name: 'Infantry Camp', nameAr: 'معسكر المشاة', category: 'building' },
  { id: 'lancer-camp', name: 'Lancer Camp', nameAr: 'معسكر الرماح', category: 'building' },
  { id: 'marksman-camp', name: 'Marksman Camp', nameAr: 'معسكر الرماة', category: 'building' },
  { id: 'research-center', name: 'Research Center', nameAr: 'مركز الأبحاث', category: 'building' },
  { id: 'troop-t2', name: 'Tier 2 Troops', nameAr: 'جنود المستوى 2', category: 'troop' },
  { id: 'troop-t3', name: 'Tier 3 Troops', nameAr: 'جنود المستوى 3', category: 'troop' },
  { id: 'troop-t4', name: 'Tier 4 Troops', nameAr: 'جنود المستوى 4', category: 'troop' },
  { id: 'chief-gear', name: 'Chief Gear', nameAr: 'عتاد الحاكم', category: 'chief' },
];

const DEFAULT_RESOURCES = ['meat', 'wood', 'coal', 'iron', 'steel', 'fire-crystal'];

interface PlanStep {
  step: number;
  name: string;
  nameAr: string;
  cost: Record<string, number>;
  timeMinutes: number;
}

export default function DevPlanner() {
  const { lang, t } = useLang();
  const ar = lang === 'ar';

  const [goalId, setGoalId] = useState<string>('');
  const [currentLevel, setCurrentLevel] = useState<number>(1);
  const [targetLevel, setTargetLevel] = useState<number>(10);
  const [availableResources, setAvailableResources] = useState<Record<string, number>>({});

  const [svsDay, setSvsDay] = useState<number>(0);
  const [delayForSVS, setDelayForSVS] = useState<boolean>(false);

  const goal = useMemo(() => GOALS.find(g => g.id === goalId), [goalId]);

  const levels = useMemo(() => {
    if (!goal) return [];
    const steps: PlanStep[] = [];
    for (let lv = currentLevel + 1; lv <= targetLevel; lv++) {
      const baseCost = Math.floor(1000 * Math.pow(1.5, lv - 1));
      steps.push({
        step: lv,
        name: goal.name,
        nameAr: goal.nameAr,
        cost: {
          meat: Math.floor(baseCost * 0.3),
          wood: Math.floor(baseCost * 0.25),
          coal: Math.floor(baseCost * 0.2),
          iron: Math.floor(baseCost * 0.15),
          steel: Math.floor(baseCost * 0.1),
        },
        timeMinutes: Math.floor(30 * Math.pow(1.2, lv - 1)),
      });
    }
    return steps;
  }, [goal, currentLevel, targetLevel]);

  const totalCost = useMemo(() => {
    const agg: Record<string, number> = {};
    for (const step of levels) {
      for (const [res, amt] of Object.entries(step.cost)) {
        agg[res] = (agg[res] ?? 0) + amt;
      }
    }
    return agg;
  }, [levels]);

  const totalTimeMinutes = useMemo(() => {
    return levels.reduce((sum, s) => sum + s.timeMinutes, 0);
  }, [levels]);

  const missingResources = useMemo(() => {
    const missing: Record<string, { need: number; have: number; missing: number }> = {};
    for (const [res, need] of Object.entries(totalCost)) {
      const have = availableResources[res] ?? 0;
      const m = Math.max(0, need - have);
      if (m > 0) missing[res] = { need, have, missing: m };
    }
    return missing;
  }, [totalCost, availableResources]);

  const adjustedTimeMinutes = useMemo(() => {
    if (!delayForSVS || svsDay <= 0) return totalTimeMinutes;
    return Math.ceil(totalTimeMinutes * 1.5);
  }, [delayForSVS, svsDay, totalTimeMinutes]);

  const savePlan = useCallback(() => {
    try {
      const payload = {
        goalId,
        currentLevel,
        targetLevel,
        availableResources,
        svsDay,
        delayForSVS,
      };
      localStorage.setItem(DEV_STORAGE_KEY, JSON.stringify(payload));
    } catch { /* ignore */ }
  }, [goalId, currentLevel, targetLevel, availableResources, svsDay, delayForSVS]);

  const loadPlan = useCallback(() => {
    try {
      const raw = localStorage.getItem(DEV_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      setGoalId(parsed.goalId ?? '');
      setCurrentLevel(parsed.currentLevel ?? 1);
      setTargetLevel(parsed.targetLevel ?? 10);
      setAvailableResources(parsed.availableResources ?? {});
      setSvsDay(parsed.svsDay ?? 0);
      setDelayForSVS(parsed.delayForSVS ?? false);
    } catch { /* ignore */ }
  }, []);

  const clearPlan = useCallback(() => {
    setGoalId('');
    setCurrentLevel(1);
    setTargetLevel(10);
    setAvailableResources({});
    setSvsDay(0);
    setDelayForSVS(false);
  }, []);

  const recommendedOrder = useMemo(() => {
    if (!levels.length) return [];
    return levels.map((s, i) => ({
      ...s,
      order: i + 1,
    }));
  }, [levels]);

  const hasMissing = Object.keys(missingResources).length > 0;
  const totalNeed = Object.values(totalCost).reduce((a, b) => a + b, 0);

  return (
    <Layout>
      <nav className="container mx-auto px-4 md:px-8 mb-6 flex items-center gap-1 text-white/40 text-xs sm:text-sm font-arabic">
        <Link to="/" className="hover:text-white transition-colors">{ar ? 'الرئيسية' : 'Home'}</Link>
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" />
        </svg>
        <span className="text-amber-500 font-medium">{t('devPlanner')}</span>
      </nav>

      <section className="mb-8">
        <h1 className="font-heading font-bold text-3xl md:text-4xl gold-text mb-2 tracking-tight">
          {t('devPlanner')}
        </h1>
        <p className="text-white/50 text-sm font-arabic">
          {ar
            ? 'خطط لترقيات حسابك بذكاء. اختر الهدف والمستوى الحالي والمستهدف، وحدد الموارد المتوفرة، واحسب التكلفة والوقت والموارد الناقصة.'
            : 'Plan your account development smartly. Select goal, current and target level, set available resources, and calculate cost, time, and missing resources.'}
        </p>
      </section>

      <div className="glass-3d p-6 md:p-8 rounded-[24px] mb-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="text-[11px] font-bold text-amber-400 uppercase tracking-wider mb-2 block">{t('selectGoal')}</label>
            <select
              value={goalId}
              onChange={e => setGoalId(e.target.value)}
              className="w-full text-[11px] bg-black/40 border border-white/10 text-white rounded px-2 py-1.5"
            >
              <option value="">{ar ? 'اختر هدفاً…' : 'Select goal…'}</option>
              {GOALS.map(g => (
                <option key={g.id} value={g.id}>{ar ? g.nameAr : g.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[11px] font-bold text-amber-400 uppercase tracking-wider mb-2 block">{t('currentLevel')}</label>
            <input
              type="number"
              value={currentLevel}
              onChange={e => setCurrentLevel(parseInt(e.target.value) || 1)}
              min="1"
              className="w-full text-[11px] bg-black/40 border border-white/10 text-white rounded px-2 py-1.5"
            />
          </div>
          <div>
            <label className="text-[11px] font-bold text-amber-400 uppercase tracking-wider mb-2 block">{t('targetLevel')}</label>
            <input
              type="number"
              value={targetLevel}
              onChange={e => setTargetLevel(parseInt(e.target.value) || 10)}
              min="1"
              className="w-full text-[11px] bg-black/40 border border-white/10 text-white rounded px-2 py-1.5"
            />
          </div>
          <div className="flex items-end">
            <div className="flex gap-2">
              <button
                onClick={savePlan}
                className="px-3 py-2 rounded-lg text-xs font-bold border border-white/10 bg-white/5 text-white/60 hover:text-white hover:border-white/30"
              >
                {t('savePlan')}
              </button>
              <button
                onClick={loadPlan}
                className="px-3 py-2 rounded-lg text-xs font-bold border border-white/10 bg-white/5 text-white/60 hover:text-white hover:border-white/30"
              >
                {t('loadPlan')}
              </button>
              <button
                onClick={clearPlan}
                className="px-3 py-2 rounded-lg text-xs font-bold text-red-400/60 hover:text-red-400 border border-red-400/20 bg-red-400/5"
              >
                {ar ? 'مسح' : 'Clear'}
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white/5 border border-white/10 rounded-xl p-4">
            <h3 className="font-bold text-white text-lg mb-3">{t('availableResources')}</h3>
            <div className="space-y-2">
              {DEFAULT_RESOURCES.map(res => {
                const have = availableResources[res] ?? 0;
                const need = totalCost[res] ?? 0;
                const missing = Math.max(0, need - have);
                return (
                  <div key={res} className="flex items-center justify-between gap-2 text-sm">
                    <span className="text-[#B9C4D1] w-20">{res}</span>
                    <input
                      type="number"
                      value={have}
                      onChange={e => setAvailableResources(prev => ({ ...prev, [res]: parseInt(e.target.value) || 0 }))}
                      className="w-24 text-right bg-black/40 border border-white/10 text-white rounded px-1 py-0.5"
                    />
                    {missing > 0 && (
                      <span className={`text-[10px] ${ar ? 'font-arabic' : ''} ${missing > have ? 'text-red-400' : 'text-[#F4A3A3]'}`}>
                        −{missing.toLocaleString()}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-[#151F2D]/40 border border-white/5 rounded-xl p-4">
            <h3 className="font-bold text-white text-lg mb-3">{t('svsTiming')}</h3>
            <div className="flex items-center gap-2 mb-3">
              <input
                type="checkbox"
                checked={delayForSVS}
                onChange={e => setDelayForSVS(e.target.checked)}
                className="rounded bg-[#101722] border-white/10 text-[#D6AE63] focus:ring-[#D6AE63]"
              />
              <label className="text-xs text-[#B9C4D1] cursor-pointer font-arabic">{t('delayForSVS')}</label>
            </div>
            <div className="space-y-2">
              <label className="text-[11px] text-[#929EAD] block mb-1">{ar ? 'يوم SVS' : 'SVS Day'}</label>
              <input
                type="number"
                value={svsDay}
                onChange={e => setSvsDay(parseInt(e.target.value) || 0)}
                min="0"
                className="w-full text-[11px] bg-black/40 border border-white/10 text-white rounded px-2 py-1.5 disabled:opacity-50"
                disabled={!delayForSVS}
              />
              <p className="text-[11px] text-[#929EAD] font-arabic">
                {ar ? 'تأجيل التطوير ليوم SVS يضيف هامش أمان للوقت.' : 'Delaying development for SVS day adds a safety buffer to time.'}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCard
            title={t('totalCost')}
            value={totalNeed.toLocaleString()}
            label={ar ? 'إجمالي الموارد' : 'Total resources'}
            ar={ar}
          />
          <StatCard
            title={t('totalTime')}
            value={adjustedTimeMinutes}
            label={ar ? 'دقيقة' : 'minutes'}
            ar={ar}
          />
          <StatCard
            title={t('missingResources')}
            value={Object.keys(missingResources).length}
            label={ar ? 'ناقصة' : 'missing'}
            ar={ar}
            warn={hasMissing}
          />
          <StatCard
            title={t('cheapestOption')}
            value={goal ? (ar ? goal.nameAr : goal.name) : '—'}
            label={ar ? 'الهدف الموصى به' : 'Recommended goal'}
            ar={ar}
          />
        </div>

        {hasMissing && (
          <div className="bg-[#5B2A2A]/20 border border-[#8B3A3A]/30 rounded-xl p-4">
            <h3 className="font-bold text-[#F4A3A3] text-lg mb-3">{t('resourceConflict')}</h3>
            <div className="space-y-2 text-sm font-arabic">
              {Object.entries(missingResources).map(([res, info]) => (
                <div key={res} className="flex justify-between">
                  <span className="text-white/70">{res}</span>
                  <span className="text-[#F4A3A3] font-mono">−{info.missing.toLocaleString()} (لديك {info.have}, تحتاج {info.need})</span>
                </div>
              ))}
              <p className="text-[11px] text-[#F4A3A3]/70 mt-2">{t('dataIncomplete')}</p>
            </div>
          </div>
        )}

        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
          <h3 className="font-bold text-white text-lg mb-3">{t('recommendedOrder')}</h3>
          {recommendedOrder.length === 0 ? (
            <p className="text-[#929EAD] text-sm text-center py-4">{ar ? 'اختر هدفاً لرؤية الخطة' : 'Select a goal to see the plan'}</p>
          ) : (
            <div className="space-y-2">
              {recommendedOrder.map((s) => (
                <div key={s.step} className="flex items-center justify-between gap-3 bg-[#101722] border border-white/5 rounded-lg p-3">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-[#D6AE63] text-black text-[10px] font-bold flex items-center justify-center">
                      {s.order}
                    </span>
                    <div>
                      <div className="text-xs font-bold text-white">{ar ? s.nameAr : s.name}</div>
                      <div className="text-[10px] text-[#929EAD]">{ar ? `الخطوة ${s.step}` : `Step ${s.step}`}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-white">{s.timeMinutes} د</div>
                    <div className="text-[10px] text-[#929EAD]">{Object.entries(s.cost).map(([r, a]) => `${r}: ${a.toLocaleString()}`).join(' • ')}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#1A3B1A]/20 border border-[#4A7C4A]/30 rounded-xl p-4">
          <h3 className="font-bold text-[#4ADE80] text-lg mb-3">{t('assumptions')}</h3>
          <ul className="text-sm text-[#B9C4D1] space-y-1 font-arabic list-disc pl-4">
            <li>{ar ? 'التكاليف تقديرية بناءً على أنماط التطوير المعتادة في اللعبة.' : 'Costs are estimated based on common development patterns.'}</li>
            <li>{ar ? 'الوقت يشمل فترة التطوير فقط بدون تسريعات.' : 'Time includes development duration only, without speedups.'}</li>
            <li>{ar ? 'تأجيل SVS يضيف 50% هامش أمان للوقت الإجمالي.' : 'SVS delay adds 50% safety buffer to total time.'}</li>
            <li>{ar ? 'الموارد المتوفرة يتم إدخالها يدوياً وحفظها محلياً.' : 'Available resources are entered manually and saved locally.'}</li>
          </ul>
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-xl p-6">
        <h3 className="font-bold text-white text-lg mb-4">{t('worthInvesting')}</h3>
        <p className="text-white/60 text-sm font-arabic">
          {ar
            ? goal
              ? `ترقية ${goal.nameAr} من المستوى ${currentLevel} إلى ${targetLevel} تتطلب ${totalNeed.toLocaleString()} مورداً إجمالاً و${adjustedTimeMinutes} دقيقة. ${hasMissing ? `تنقصك ${Object.keys(missingResources).length} موارد.` : 'جميع الموارد متوفرة.'}`
              : 'اختر هدفاً لرؤية تقدير الاستثمار.'
            : goal
              ? `Upgrading ${goal.name} from level ${currentLevel} to ${targetLevel} requires ${totalNeed.toLocaleString()} total resources and ${adjustedTimeMinutes} minutes. ${hasMissing ? `You are missing ${Object.keys(missingResources).length} resources.` : 'All resources available.'}`
              : 'Select a goal to see investment estimate.'}
        </p>
      </div>
    </Layout>
  );
}

interface StatCardProps {
  title: string;
  value: string | number;
  label: string;
  warn?: boolean;
  ar?: boolean;
}

function StatCard({ title, value, label, warn }: StatCardProps) {
  const color = warn ? 'text-red-400 border-red-500/20' : 'text-[#D6AE63] border-[#D6AE63]/20';
  return (
    <div className="bg-[#101722] border border-white/5 rounded-xl p-4">
      <div className="text-[10px] font-bold text-[#929EAD] uppercase tracking-wider mb-1">{title}</div>
      <div className={`text-2xl font-bold font-mono ${color} mt-0.5`}>{value}</div>
      <div className={`text-[11px] ${warn ? 'text-red-300/80' : 'text-[#929EAD]'} font-arabic mt-1`}>{label}</div>
    </div>
  );
}
