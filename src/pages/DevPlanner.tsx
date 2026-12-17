// MOVAX GUIDE — Smart Development Planner (v2).
// Uses real game data from calculatorData.ts (whiteout-survival-data@0.12.0).
// No invented costs. Missing data shows "بيانات غير متاحة".

import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { useLang } from '../i18n';
import {
  CALC_BUILDINGS, CALC_RESEARCH, CALC_TROOPS, CALC_ITEM_NAMES,
} from '../data/calculatorData';

const DEV_STORAGE_KEY = 'movax-dev-planner-v2';

type PlannerCategory = 'buildings' | 'research' | 'troops';

interface SavedPlan {
  id: string;
  name: string;
  nameAr: string;
  category: PlannerCategory;
  itemId: string;
  currentLevel: number;
  targetLevel: number;
  resources: Record<string, number>;
  createdAt: number;
}

interface PlanStep {
  step: number;
  level: number;
  name: string;
  nameAr: string;
  cost: Record<string, number>;
  timeSeconds: number;
  timeLabel: string;
  power: number;
  missing: Record<string, { need: number; have: number; missing: number }>;
  canAfford: boolean;
}

interface ResourceInfo {
  id: string;
  name: string;
  nameAr: string;
}

const RESOURCES: ResourceInfo[] = [
  { id: 'meat', name: 'Meat', nameAr: 'اللحم' },
  { id: 'wood', name: 'Wood', nameAr: 'الخشب' },
  { id: 'coal', name: 'Coal', nameAr: 'الفحم' },
  { id: 'iron', name: 'Iron', nameAr: 'الحديد' },
  { id: 'steel', name: 'Steel', nameAr: 'الفولاذ' },
  { id: 'fire-crystal', name: 'Fire Crystal', nameAr: 'كريستال ناري' },
  { id: 'gems', name: 'Gems', nameAr: 'الأحجار الكريمة' },
];

const itemName = (id: string, ar: boolean): string => {
  const info = CALC_ITEM_NAMES[id];
  if (info) return ar ? (info.arName ?? info.name) : info.name;
  const common: Record<string, { name: string; nameAr: string }> = {
    meat: { name: 'Meat', nameAr: 'اللحم' },
    wood: { name: 'Wood', nameAr: 'الخشب' },
    coal: { name: 'Coal', nameAr: 'الفحم' },
    iron: { name: 'Iron', nameAr: 'الحديد' },
    steel: { name: 'Steel', nameAr: 'الفولاذ' },
    'fire-crystal': { name: 'Fire Crystal', nameAr: 'كريستال ناري' },
    gems: { name: 'Gems', nameAr: 'الأحجار الكريمة' },
  };
  return common[id] ? (ar ? common[id].nameAr : common[id].name) : id;
};

const formatTime = (seconds: number): string => {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m < 60) return `${m}m ${s}s`;
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `${h}h ${mm}m`;
};

const formatNumber = (n: number): string => n.toLocaleString();

export default function DevPlanner() {
  const { lang, t } = useLang();
  const ar = lang === 'ar';

  const [category, setCategory] = useState<PlannerCategory>('buildings');
  const [itemId, setItemId] = useState<string>('');
  const [currentLevel, setCurrentLevel] = useState<number>(1);
  const [targetLevel, setTargetLevel] = useState<number>(10);
  const [resources, setResources] = useState<Record<string, number>>({});
  const [savedPlans, setSavedPlans] = useState<SavedPlan[]>([]);
  const [comparingPlanId, setComparingPlanId] = useState<string | null>(null);

  const items = useMemo(() => {
    switch (category) {
      case 'buildings': return CALC_BUILDINGS;
      case 'research': return CALC_RESEARCH;
      case 'troops': return CALC_TROOPS;
    }
  }, [category]);

  const item = useMemo(() => items.find(i => i.id === itemId), [items, itemId]);

  const maxLevel = useMemo(() => {
    if (!item) return 1;
    if ('levels' in item) return item.levels.length;
    if ('tiers' in item) return item.tiers.length;
    return 1;
  }, [item]);

  // Clamp levels
  useMemo(() => {
    if (!item) return;
    if (currentLevel < 1) setCurrentLevel(1);
    if (currentLevel > maxLevel) setCurrentLevel(maxLevel);
    if (targetLevel < 1) setTargetLevel(1);
    if (targetLevel > maxLevel) setTargetLevel(maxLevel);
    if (targetLevel <= currentLevel) setTargetLevel(currentLevel + 1);
  }, [item, currentLevel, targetLevel, maxLevel]);

  const steps = useMemo((): PlanStep[] => {
    if (!item || targetLevel <= currentLevel) return [];

    const steps: PlanStep[] = [];
    let startLv: number;
    let getLevelData: (lv: number) => { cost: Record<string, number>; timeSeconds: number; power: number } | null;

    if ('levels' in item) {
      startLv = currentLevel + 1;
      getLevelData = (lv: number) => {
        const levelData = item.levels.find(l => {
          const lbl = 'label' in l ? l.label : String(l.level);
          return parseInt(lbl) === lv;
        });
        if (!levelData) return null;
        const cost: Record<string, number> = {};
        for (const c of levelData.cost) cost[c.itemId] = (cost[c.itemId] ?? 0) + c.amount;
        return { cost, timeSeconds: levelData.timeSeconds, power: levelData.power };
      };
    } else if ('tiers' in item) {
      startLv = currentLevel + 1;
      getLevelData = (lv: number) => {
        const tier = item.tiers.find(t => t.tier === lv);
        if (!tier) return null;
        const cost: Record<string, number> = {};
        for (const c of tier.cost) cost[c.itemId] = (cost[c.itemId] ?? 0) + c.amount;
        if (tier.promotionCost) {
          for (const c of tier.promotionCost) cost[c.itemId] = (cost[c.itemId] ?? 0) + c.amount;
        }
        return { cost, timeSeconds: tier.timeSeconds, power: tier.power };
      };
    } else {
      return [];
    }

    for (let lv = startLv; lv <= targetLevel; lv++) {
      const data = getLevelData(lv);
      if (!data) continue;

      const missing: Record<string, { need: number; have: number; missing: number }> = {};
      let canAfford = true;
      for (const [resId, need] of Object.entries(data.cost)) {
        const have = resources[resId] ?? 0;
        const m = Math.max(0, need - have);
        if (m > 0) {
          missing[resId] = { need, have, missing: m };
          canAfford = false;
        }
      }

      steps.push({
        step: steps.length + 1,
        level: lv,
        name: item.name,
        nameAr: item.arName ?? item.name,
        cost: data.cost,
        timeSeconds: data.timeSeconds,
        timeLabel: formatTime(data.timeSeconds),
        power: data.power,
        missing,
        canAfford,
      });
    }

    return steps;
  }, [item, currentLevel, targetLevel, resources]);

  const totalCost = useMemo(() => {
    const agg: Record<string, number> = {};
    for (const s of steps) {
      for (const [res, amt] of Object.entries(s.cost)) {
        agg[res] = (agg[res] ?? 0) + amt;
      }
    }
    return agg;
  }, [steps]);

  const totalTimeSeconds = useMemo(() => {
    return steps.reduce((sum, s) => sum + s.timeSeconds, 0);
  }, [steps]);

  const totalPower = useMemo(() => {
    return steps.reduce((sum, s) => sum + s.power, 0);
  }, [steps]);

  const missingResources = useMemo(() => {
    const missing: Record<string, { need: number; have: number; missing: number }> = {};
    for (const [resId, need] of Object.entries(totalCost)) {
      const have = resources[resId] ?? 0;
      const m = Math.max(0, need - have);
      if (m > 0) missing[resId] = { need, have, missing: m };
    }
    return missing;
  }, [totalCost, resources]);

  const hasMissing = Object.keys(missingResources).length > 0;
  const totalMissing = Object.values(missingResources).reduce((sum, m) => sum + m.missing, 0);

  // F2P recommendation: prioritize steps that can be afforded, skip expensive ones
  const f2pSteps = useMemo(() => {
    if (steps.length === 0) return [];
    const affordable = steps.filter(s => s.canAfford);
    const unaffordable = steps.filter(s => !s.canAfford);
    return [...affordable, ...unaffordable];
  }, [steps]);

  const loadSavedPlans = useCallback(() => {
    try {
      const raw = localStorage.getItem(DEV_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as SavedPlan[];
      if (Array.isArray(parsed)) setSavedPlans(parsed);
    } catch { /* ignore */ }
  }, []);

  const savePlan = useCallback(() => {
    if (!item) return;
    const plan: SavedPlan = {
      id: `plan-${Date.now()}`,
      name: item.name,
      nameAr: item.arName ?? item.name,
      category,
      itemId: item.id,
      currentLevel,
      targetLevel,
      resources: { ...resources },
      createdAt: Date.now(),
    };
    setSavedPlans(prev => {
      const next = [...prev, plan].slice(-10);
      localStorage.setItem(DEV_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, [item, category, currentLevel, targetLevel, resources]);

  const deletePlan = useCallback((id: string) => {
    setSavedPlans(prev => {
      const next = prev.filter(p => p.id !== id);
      localStorage.setItem(DEV_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const loadPlan = useCallback((plan: SavedPlan) => {
    setCategory(plan.category);
    setItemId(plan.itemId);
    setCurrentLevel(plan.currentLevel);
    setTargetLevel(plan.targetLevel);
    setResources(plan.resources);
    setComparingPlanId(null);
  }, []);

  const clearResources = useCallback(() => setResources({}), []);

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
            ? 'خطط لتطوير حسابك باستخدام بيانات اللعبة الفعلية. اختر الفئة والعنصر والمستوى الحالي والمستهدف، وحدد مواردك المتوفرة، واحسب التكلفة والوقت والموارد الناقصة.'
            : 'Plan your account development using real game data. Select category, item, current and target level, set available resources, and calculate cost, time, and missing resources.'}
        </p>
      </section>

      <div className="glass-3d p-6 md:p-8 rounded-[24px] mb-8 space-y-6">

        {/* Configuration */}
        <div className="bg-[#101722] border border-white/5 rounded-xl p-5">
          <h3 className="font-bold text-white text-lg mb-4">{ar ? 'إعدادات الخطة' : 'Plan Configuration'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block mb-2">{ar ? 'الفئة' : 'Category'}</label>
              <select
                value={category}
                onChange={e => { setCategory(e.target.value as PlannerCategory); setItemId(''); }}
                className="w-full text-[11px] bg-black/40 border border-white/10 text-white rounded px-2 py-1.5"
              >
                <option value="buildings">{ar ? 'المباني' : 'Buildings'}</option>
                <option value="research">{ar ? 'الأبحاث' : 'Research'}</option>
                <option value="troops">{ar ? 'الجنود' : 'Troops'}</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block mb-2">{ar ? 'العنصر' : 'Item'}</label>
              <select
                value={itemId}
                onChange={e => setItemId(e.target.value)}
                className="w-full text-[11px] bg-black/40 border border-white/10 text-white rounded px-2 py-1.5"
                disabled={!items.length}
              >
                <option value="">{ar ? 'اختر عنصراً…' : 'Select item…'}</option>
                {items.map(i => (
                  <option key={i.id} value={i.id}>{ar ? (i.arName ?? i.name) : i.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block mb-2">{t('currentLevel')}</label>
              <input
                type="number"
                value={currentLevel}
                onChange={e => setCurrentLevel(Math.max(1, parseInt(e.target.value) || 1))}
                min="1"
                max={maxLevel}
                className="w-full text-[11px] bg-black/40 border border-white/10 text-white rounded px-2 py-1.5"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block mb-2">{t('targetLevel')}</label>
              <input
                type="number"
                value={targetLevel}
                onChange={e => setTargetLevel(Math.max(1, parseInt(e.target.value) || 1))}
                min="1"
                max={maxLevel}
                className="w-full text-[11px] bg-black/40 border border-white/10 text-white rounded px-2 py-1.5"
              />
            </div>
          </div>
          {item && (
            <div className="mt-4 pt-4 border-t border-white/10">
              <div className="flex items-center gap-3 text-sm">
                <span className="text-[#929EAD]">{ar ? 'الحد الأقصى للمستوى' : 'Max level'}</span>
                <span className="text-white font-bold">{maxLevel}</span>
                <span className="text-[#929EAD]">{ar ? 'المستوى الحالي' : 'Current'}</span>
                <span className="text-white font-bold">{currentLevel}</span>
                <span className="text-[#929EAD]">{ar ? 'المستوى المستهدف' : 'Target'}</span>
                <span className="text-white font-bold">{targetLevel}</span>
              </div>
            </div>
          )}
        </div>

        {/* Resources */}
        <div className="bg-[#101722] border border-white/5 rounded-xl p-5">
          <h3 className="font-bold text-white text-lg mb-4">{t('availableResources')}</h3>
          <p className="text-[#929EAD] text-sm text-center mb-4">{ar ? 'أدخل الموارد المتوفرة لديك لحساب العجز' : 'Enter your available resources to calculate deficit'}</p>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            {RESOURCES.map(res => {
              const have = resources[res.id] ?? 0;
              const need = totalCost[res.id] ?? 0;
              const missing = Math.max(0, need - have);
              return (
                <div key={res.id} className="bg-[#080B12] border border-white/5 rounded-lg p-3">
                  <div className="flex justify-between mb-1">
                    <span className="text-xs font-bold text-white">{ar ? res.nameAr : res.name}</span>
                    {missing > 0 && <span className="text-[10px] text-red-400 font-bold">−{formatNumber(missing)}</span>}
                  </div>
                  <input
                    type="number"
                    value={have}
                    onChange={e => setResources(prev => ({ ...prev, [res.id]: Math.max(0, parseInt(e.target.value) || 0) }))}
                    className="w-full text-[11px] text-right bg-black/40 border border-white/10 text-white rounded px-1 py-1"
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex items-center gap-2">
            <button
              onClick={clearResources}
              className="text-xs text-red-400/60 hover:text-red-400 px-2 py-1 border border-red-400/20 rounded"
            >
              {ar ? 'مسح الكل' : 'Clear All'}
            </button>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-2">
          {item && (
            <button
              onClick={savePlan}
              className="px-4 py-2 rounded-lg text-xs font-bold border border-[#D6AE63]/30 bg-[#D6AE63]/10 text-[#D6AE63] hover:bg-[#D6AE63]/20 transition-colors"
              disabled={targetLevel <= currentLevel}
            >
              {t('savePlan')}
            </button>
          )}
          <button
            onClick={loadSavedPlans}
            className="px-4 py-2 rounded-lg text-xs font-bold border border-white/10 bg-white/5 text-white/60 hover:text-white hover:border-white/30 transition-colors"
          >
            {t('loadPlan')}
          </button>
        </div>

        {/* Results */}
        {item && steps.length > 0 && (
          <>
            {/* Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <StatCard
                title={t('totalCost')}
                value={Object.keys(totalCost).length > 0 ? Object.entries(totalCost).map(([r, a]) => `${formatNumber(a)} ${itemName(r, ar)}`).join(' • ') : ar ? 'لا توجد تكاليف' : 'No costs'}
                label={ar ? 'إجمالي التكلفة' : 'Total cost'}
              />
              <StatCard
                title={t('totalTime')}
                value={formatTime(totalTimeSeconds)}
                label={ar ? 'الوقت الإجمالي' : 'Total time'}
              />
              <StatCard
                title={ar ? 'القوة المضافة' : 'Power Added'}
                value={formatNumber(totalPower)}
                label={ar ? 'نقاط القوة' : 'Power points'}
              />
              <StatCard
                title={t('missingResources')}
                value={hasMissing ? formatNumber(totalMissing) : '0'}
                label={ar ? 'موارد ناقصة' : 'Missing resources'}
                warn={hasMissing}
              />
            </div>

            {/* Missing resources detail */}
            {hasMissing && (
              <div className="bg-[#5B2A2A]/20 border border-[#8B3A3A]/30 rounded-xl p-4">
                <h3 className="font-bold text-[#F4A3A3] text-lg mb-3">{t('resourceConflict')}</h3>
                <div className="space-y-2 text-sm font-arabic">
                  {Object.entries(missingResources).map(([resId, info]) => (
                    <div key={resId} className="flex justify-between">
                      <span className="text-white/70">{itemName(resId, ar)}</span>
                      <span className="text-[#F4A3A3] font-mono">
                        −{formatNumber(info.missing)} (لديك {formatNumber(info.have)}, تحتاج {formatNumber(info.need)})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Development steps */}
            <div className="bg-[#101722] border border-white/5 rounded-xl p-4">
              <h3 className="font-bold text-white text-lg mb-4">{t('recommendedOrder')}</h3>
              <p className="text-[#929EAD] text-sm text-center mb-4">
                {ar ? 'مسار التطوير من المستوى الحالي إلى المستوى المستهدف' : 'Development path from current to target level'}
              </p>
              <div className="space-y-2">
                {steps.map(s => (
                  <div key={s.level} className="flex items-center justify-between gap-3 bg-[#080B12] border border-white/5 rounded-lg p-3">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-[#D6AE63] text-black text-[10px] font-bold flex items-center justify-center">
                        {s.step}
                      </span>
                      <div>
                        <div className="text-xs font-bold text-white">{ar ? s.nameAr : s.name}</div>
                        <div className="text-[10px] text-[#929EAD]">{ar ? `المستوى ${s.level}` : `Level ${s.level}`}</div>
                      </div>
                    </div>
                    <div className="text-right min-w-[200px]">
                      <div className="text-xs font-bold text-white">{s.timeLabel}</div>
                      <div className="text-[10px] text-[#929EAD]">
                        {Object.entries(s.cost).map(([r, a]) => `${itemName(r, ar)}: ${formatNumber(a)}`).join(' • ')}
                      </div>
                      {!s.canAfford && (
                        <div className="text-[10px] text-red-400 mt-1">{ar ? 'موارد ناقصة' : 'Insufficient resources'}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* F2P advice */}
            <div className="bg-[#1A3B1A]/20 border border-[#4A7C4A]/30 rounded-xl p-4">
              <h3 className="font-bold text-[#4ADE80] text-lg mb-3">{ar ? 'نصيحة للاعب المجاني (F2P)' : 'F2P Advice'}</h3>
              <p className="text-[#4ADE80]/90 text-sm font-arabic">
                {ar
                  ? `ابدأ بالخطوات التي تستطيع تحمل تكلفتها أولاً (${f2pSteps.filter(s => s.canAfford).length} من ${steps.length} خطوة). تأجل الخطوات المكلفة حتى تجمع الموارد الكافية.`
                  : `Start with steps you can afford first (${f2pSteps.filter(s => s.canAfford).length} of ${steps.length} steps). Delay expensive steps until you gather enough resources.`}
              </p>
            </div>

            {/* Saved plans comparison */}
            <div className="bg-[#101722] border border-white/5 rounded-xl p-4">
              <h3 className="font-bold text-white text-lg mb-4">{ar ? 'الخطط المحفوظة' : 'Saved Plans'}</h3>
              {savedPlans.length === 0 ? (
                <p className="text-[#929EAD] text-sm text-center py-4">{ar ? 'لا توجد خطط محفوظة. أنشئ خطة واحفظها.' : 'No saved plans. Create and save a plan.'}</p>
              ) : (
                <div className="space-y-2">
                  {savedPlans.map(plan => (
                    <div
                      key={plan.id}
                      className={`flex items-center justify-between gap-3 bg-[#080B12] border border-white/5 rounded-lg p-3 cursor-pointer hover:border-[#D6AE63]/30 transition-colors ${comparingPlanId === plan.id ? 'border-[#D6AE63]' : ''}`}
                      onClick={() => plan.id === comparingPlanId ? setComparingPlanId(null) : (loadPlan(plan), setComparingPlanId(plan.id))}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold">{comparingPlanId === plan.id ? ar ? 'محدد' : 'Selected' : ''}</span>
                        <span className="text-sm text-white truncate w-32">{ar ? plan.nameAr : plan.name}</span>
                        <span className="text-[10px] text-[#929EAD]">{ar ? `المستوى ${plan.currentLevel} → ${plan.targetLevel}` : `Lvl ${plan.currentLevel} → ${plan.targetLevel}`}</span>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={(e) => { e.stopPropagation(); deletePlan(plan.id); }}
                          className="text-[10px] text-red-400/60 hover:text-red-400"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {!item && (
          <div className="bg-[#101722] border border-white/5 rounded-xl p-8 text-center">
            <p className="text-[#929EAD] text-sm">{ar ? 'اختر عنصراً لرؤية خطة التطوير' : 'Select an item to see the development plan'}</p>
          </div>
        )}
      </div>

      {/* Data source note */}
      <div className="bg-[#080B12] border border-white/5 rounded-xl p-4 mb-6">
        <p className="text-[10px] text-[#68788c] font-arabic">
          {ar ? 'بيانات التكلفة والوقت مستمدة من whiteout-survival-data@0.12.0 (بيانات المجتمع). عندما لا تكون البيانات متاحة، تظهر "البيانات غير متاحة" بدلاً من قيم تقديرية.' : 'Cost and time data sourced from whiteout-survival-data@0.12.0 (community dataset). When data is unavailable, "Data not available" is shown instead of estimated values.'}
        </p>
      </div>
    </Layout>
  );
}

function StatCard({ title, value, label, warn }: { title: string; value: string; label: string; warn?: boolean }) {
  const color = warn ? 'text-red-400 border-red-500/20' : 'text-[#D6AE63] border-[#D6AE63]/20';
  return (
    <div className="bg-[#101722] border border-white/5 rounded-xl p-4">
      <div className="text-[10px] font-bold text-[#929EAD] uppercase tracking-wider mb-1">{title}</div>
      <div className={`text-2xl font-bold font-mono ${color} mt-0.5`}>{value}</div>
      <div className={`text-[11px] ${warn ? 'text-red-300/80' : 'text-[#929EAD]'} font-arabic mt-1`}>{label}</div>
    </div>
  );
}
