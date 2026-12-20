import { useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Crosshair,
  FolderOpen,
  GitCompare,
  Save,
  Search,
  Shield,
  Swords,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import { HEROES } from '../data/heroes';
import { RARITIES, TROOP_CLASSES } from '../constants';
import { HERO_PORTRAITS } from '../data/imageMap';
import type { Hero, Rarity, TroopClass } from '../types';
import GameImage from '../components/ui/GameImage';
import ArcticCard from '../components/ui/ArcticCard';
import ActionBadge, { type BadgeTone } from '../components/ui/ActionBadge';
import SectionHeading from '../components/ui/SectionHeading';
import { useLang } from '../i18n';
import Layout from '../components/layout/Layout';

type FormationSide = 'A' | 'B';

interface SelectedHero {
  slug: string;
  level: number;
  stars: number;
  isLeader: boolean;
}

interface Formation {
  leader: string | null;
  members: SelectedHero[];
}

const BATTLE_TYPE_LABELS: Record<string, { label: string; labelAr: string }> = {
  field_march: { label: 'Field March', labelAr: 'مسيرة الميدان' },
  rally_lead: { label: 'Rally Lead', labelAr: 'قيادة الهجوم الجماعي' },
  rally_join: { label: 'Rally Join', labelAr: 'انضمام للهجوم الجماعي' },
  garrison_lead: { label: 'Garrison Lead', labelAr: 'قيادة الحامية' },
  garrison_join: { label: 'Garrison Join', labelAr: 'انضمام للحامية' },
  bear_leader: { label: 'Bear Leader', labelAr: 'قائد صيد الدببة' },
  bear_join: { label: 'Bear Join', labelAr: 'انضمام لصيد الدببة' },
  exploration: { label: 'Exploration', labelAr: 'الاستكشاف' },
  arena_attack: { label: 'Arena Attack', labelAr: 'هجوم الساحة' },
};

const STORAGE_KEY = 'movax-hero-comparer';
const MAX_MEMBERS = 4;

const CLASS_META: Record<TroopClass, { Icon: typeof Shield; tone: BadgeTone }> = {
  infantry: { Icon: Shield, tone: 'sky' },
  lancer: { Icon: Zap, tone: 'emerald' },
  marksman: { Icon: Crosshair, tone: 'amber' },
};

const RARITY_TONE: Record<Rarity, BadgeTone> = {
  mythic: 'gold',
  epic: 'violet',
  rare: 'sky',
};

export default function HeroComparer() {
  const { lang, t } = useLang();
  const ar = lang === 'ar';
  const Crumb = ar ? ChevronLeft : ChevronRight;

  const [battleType, setBattleType] = useState<string>('field_march');
  const [formationA, setFormationA] = useState<Formation>({ leader: null, members: [] });
  const [formationB, setFormationB] = useState<Formation>({ leader: null, members: [] });
  const [compareMode, setCompareMode] = useState<boolean>(true);
  const [maxStateGen, setMaxStateGen] = useState<number>(19);

  // Shared hero-picker filters
  const [heroSearch, setHeroSearch] = useState('');
  const [classFilter, setClassFilter] = useState<TroopClass | 'all'>('all');
  const [rarityFilter, setRarityFilter] = useState<Rarity | 'all'>('all');
  const [genFilter, setGenFilter] = useState<number | 'all'>('all');

  const [toast, setToast] = useState<string | null>(null);
  const flash = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  }, []);

  const heroBySlug = useMemo(() => new Map(HEROES.map((h) => [h.slug, h])), []);
  const getHero = useCallback((slug: string) => heroBySlug.get(slug), [heroBySlug]);

  const filteredHeroPool = useMemo(() => {
    const q = heroSearch.trim().toLocaleLowerCase('ar');
    return HEROES.filter((h) => {
      if (classFilter !== 'all' && h.troopClass !== classFilter) return false;
      if (rarityFilter !== 'all' && h.rarity !== rarityFilter) return false;
      if (genFilter !== 'all' && h.generation !== genFilter) return false;
      if (q) {
        return h.name.toLocaleLowerCase('ar').includes(q) || h.nameAr.toLocaleLowerCase('ar').includes(q);
      }
      return true;
    }).sort((a, b) => b.generation - a.generation || a.name.localeCompare(b.name));
  }, [heroSearch, classFilter, rarityFilter, genFilter]);

  const formationData = useMemo(() => {
    const compute = (f: Formation) => {
      const leader = f.leader ? getHero(f.leader) ?? null : null;
      const members = f.members.map((m) => ({ ...m, hero: getHero(m.slug) ?? null }));
      const ratings = leader ? leader.ratings.find((r) => r.battleType === battleType) ?? null : null;
      const totalScore = ratings?.score ?? 0;
      const allHeroes = [leader, ...members.map((m) => m.hero)].filter(Boolean) as Hero[];
      const classCounts: Record<TroopClass, number> = { infantry: 0, lancer: 0, marksman: 0 };
      allHeroes.forEach((h) => { classCounts[h.troopClass] += 1; });
      return { leader, members, ratings, totalScore, classCounts, totalCount: allHeroes.length };
    };
    return { A: compute(formationA), B: compute(formationB) };
  }, [formationA, formationB, battleType, getHero]);

  const saveFormation = useCallback((side: FormationSide) => {
    const data = side === 'A' ? formationA : formationB;
    try {
      const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      existing[side] = data;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
      flash(ar ? `تم حفظ التشكيل ${side === 'A' ? 'أ' : 'ب'}` : `Formation ${side} saved`);
    } catch { /* ignore */ }
  }, [formationA, formationB, ar, flash]);

  const loadSaved = useCallback(() => {
    try {
      const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      if (existing.A) setFormationA(existing.A);
      if (existing.B) setFormationB(existing.B);
      flash(existing.A || existing.B ? (ar ? 'تم تحميل التشكيلات المحفوظة' : 'Saved formations loaded') : (ar ? 'لا توجد تشكيلات محفوظة' : 'No saved formations found'));
    } catch { /* ignore */ }
  }, [ar, flash]);

  const clearFormation = useCallback((side: FormationSide) => {
    const setF = side === 'A' ? setFormationA : setFormationB;
    setF({ leader: null, members: [] });
  }, []);

  const addHero = useCallback((side: FormationSide, slug: string) => {
    const hero = getHero(slug);
    if (!hero) return;
    const setF = side === 'A' ? setFormationA : setFormationB;
    setF((prev) => {
      if (prev.members.length >= MAX_MEMBERS) return prev;
      if (prev.members.some((m) => m.slug === slug) || prev.leader === slug) return prev;
      return {
        ...prev,
        members: [...prev.members, { slug, level: 1, stars: hero.rarity === 'mythic' ? 5 : hero.rarity === 'epic' ? 4 : 3, isLeader: false }],
      };
    });
  }, [getHero]);

  const removeHero = useCallback((side: FormationSide, index: number) => {
    const setF = side === 'A' ? setFormationA : setFormationB;
    setF((prev) => ({ ...prev, members: prev.members.filter((_, i) => i !== index) }));
  }, []);

  const setLeader = useCallback((side: FormationSide, slug: string | null) => {
    const setF = side === 'A' ? setFormationA : setFormationB;
    setF((prev) => ({
      ...prev,
      leader: slug,
      members: prev.members
        .filter((m) => m.slug !== slug)
        .map((m) => ({ ...m, isLeader: false })),
    }));
  }, []);

  const updateMember = useCallback((side: FormationSide, index: number, updates: Partial<SelectedHero>) => {
    const setF = side === 'A' ? setFormationA : setFormationB;
    setF((prev) => ({
      ...prev,
      members: prev.members.map((m, i) => (i === index ? { ...m, ...updates } : m)),
    }));
  }, []);

  const copyFormation = useCallback(async (side: FormationSide) => {
    const f = side === 'A' ? formationA : formationB;
    try {
      await navigator.clipboard.writeText(JSON.stringify(f, null, 2));
      flash(ar ? `تم نسخ التشكيل ${side === 'A' ? 'أ' : 'ب'}` : `Formation ${side} copied`);
    } catch { /* ignore */ }
  }, [formationA, formationB, ar, flash]);

  const genWarning = useMemo(() => {
    if (maxStateGen >= 19) return [];
    const seen = new Set<string>();
    const warn: string[] = [];
    [formationA, ...(compareMode ? [formationB] : [])].forEach((f) => {
      [f.leader, ...f.members.map((m) => m.slug)].filter(Boolean).forEach((slug) => {
        const key = slug as string;
        if (seen.has(key)) return;
        const h = getHero(key);
        if (h && h.generation > maxStateGen) {
          seen.add(key);
          warn.push(`${ar ? h.nameAr : h.name} (${ar ? `الجيل ${h.generation}` : `Gen ${h.generation}`})`);
        }
      });
    });
    return warn;
  }, [formationA, formationB, compareMode, maxStateGen, getHero, ar]);

  const activeBattleLabel = BATTLE_TYPE_LABELS[battleType];
  const scoreDiff = formationData.A.totalScore - formationData.B.totalScore;

  return (
    <Layout>
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-[#7A8FA9]" aria-label={ar ? 'مسار التصفح' : 'Breadcrumb'}>
        <Link to="/" className="hover:text-[#F2F6FB] transition-colors">{ar ? 'الرئيسية' : 'Home'}</Link>
        <Crumb className="w-3.5 h-3.5 text-[#5D718C]" />
        <span className="text-[#9AE6F2] font-semibold">{t('heroComparer')}</span>
      </nav>

      {/* Header */}
      <ArcticCard variant="cyan" hudCorners className="p-6 md:p-8 mb-6 relative overflow-hidden">
        <div
          className="absolute -top-24 -end-16 w-72 h-72 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(85,200,217,0.16) 0%, transparent 70%)' }}
          aria-hidden
        />
        <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <ActionBadge tone="cyan">
                <GitCompare className="w-3 h-3" />
                {ar ? 'مختبر المقارنة التكتيكية' : 'Tactical Comparison Lab'}
              </ActionBadge>
              <ActionBadge tone="gold">{ar ? 'بيانات موثقة فقط' : 'Documented Data Only'}</ActionBadge>
            </div>
            <h1 className="font-heading font-extrabold text-3xl md:text-4xl text-white tracking-tight">
              {t('heroComparer')}
            </h1>
            <p className="mt-2 max-w-2xl text-xs md:text-sm leading-6 text-[#93A5BD]">
              {ar
                ? 'قارن بين قائدين وتشكيلتين (A مقابل B) اعتمادًا على التقييمات والمهارات المسجّلة فعليًا في بيانات الموسوعة دون اختلاق نتائج قتالية.'
                : 'Compare two leaders and formations (A vs B) using documented encyclopedia ratings and skills — no fabricated battle simulations.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={loadSaved}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D1626] border border-white/10 px-4 py-2 text-xs font-semibold text-[#DCE8F5] hover:border-[#55C8D9]/45 transition-colors"
            >
              <FolderOpen className="w-3.5 h-3.5 text-[#55C8D9]" />
              {t('loadFormation')}
            </button>
            <button
              type="button"
              onClick={() => setCompareMode((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                compareMode
                  ? 'bg-[#55C8D9] text-[#05080F]'
                  : 'bg-[#D6AE63]/15 border border-[#D6AE63]/35 text-[#EED9A3]'
              }`}
            >
              <GitCompare className="w-3.5 h-3.5" />
              {compareMode ? (ar ? 'عرض تشكيلة واحدة' : 'Single Formation') : (ar ? 'مقارنة تشكيلتين' : 'Compare A vs B')}
            </button>
          </div>
        </div>
      </ArcticCard>

      {toast && (
        <div className="mb-4 rounded-xl bg-emerald-500/12 border border-emerald-400/30 px-4 py-2.5 text-xs font-semibold text-emerald-200 inline-flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* Battle Mode & Hero Pool Filter Deck */}
      <ArcticCard className="p-4 md:p-6 mb-6 space-y-4">
        <div>
          <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#D6AE63] mb-2">
            {t('battleType')}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(BATTLE_TYPE_LABELS).map(([key, lbl]) => (
              <button
                key={key}
                type="button"
                onClick={() => setBattleType(key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                  battleType === key
                    ? 'bg-gradient-to-l from-[#B8934A] to-[#D6AE63] text-[#080E18] border-[#D6AE63]'
                    : 'bg-[#070C16] text-[#93A5BD] border-white/[0.06] hover:text-white hover:border-white/20'
                }`}
              >
                {ar ? lbl.labelAr : lbl.label}
              </button>
            ))}
          </div>
        </div>

        {/* Hero Picker Filters */}
        <div className="pt-4 border-t border-white/[0.06] grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3 text-[#6D829E] pointer-events-none" />
            <input
              type="search"
              value={heroSearch}
              onChange={(e) => setHeroSearch(e.target.value)}
              placeholder={ar ? 'تصفية قائمة الأبطال بالاسم…' : 'Filter hero list by name…'}
              className="w-full ps-9 pe-9 py-2 rounded-xl bg-[#070C16] border border-white/[0.08] text-xs text-[#F2F6FB] placeholder:text-[#5D718C] focus:outline-none focus:border-[#55C8D9]/60"
            />
            {heroSearch && (
              <button
                type="button"
                onClick={() => setHeroSearch('')}
                aria-label={ar ? 'مسح البحث' : 'Clear search'}
                className="absolute top-1/2 -translate-y-1/2 end-2.5 p-0.5 text-[#7A8FA9] hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value as TroopClass | 'all')}
            aria-label={ar ? 'تصفية الفئة' : 'Filter class'}
            className="md:col-span-2 rounded-xl bg-[#070C16] border border-white/[0.08] px-2.5 py-2 text-xs text-[#DCE8F5] focus:outline-none focus:border-[#55C8D9]/60"
          >
            <option value="all">{ar ? 'كل الفئات' : 'All classes'}</option>
            {(['infantry', 'lancer', 'marksman'] as TroopClass[]).map((c) => (
              <option key={c} value={c}>{ar ? TROOP_CLASSES[c].labelAr : TROOP_CLASSES[c].label}</option>
            ))}
          </select>

          <select
            value={rarityFilter}
            onChange={(e) => setRarityFilter(e.target.value as Rarity | 'all')}
            aria-label={ar ? 'تصفية الندرة' : 'Filter rarity'}
            className="md:col-span-2 rounded-xl bg-[#070C16] border border-white/[0.08] px-2.5 py-2 text-xs text-[#DCE8F5] focus:outline-none focus:border-[#55C8D9]/60"
          >
            <option value="all">{ar ? 'كل الندرات' : 'All rarities'}</option>
            {(['mythic', 'epic', 'rare'] as Rarity[]).map((r) => (
              <option key={r} value={r}>{ar ? RARITIES[r].labelAr : RARITIES[r].label}</option>
            ))}
          </select>

          <select
            value={genFilter}
            onChange={(e) => setGenFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
            aria-label={ar ? 'تصفية الجيل' : 'Filter generation'}
            className="md:col-span-1 rounded-xl bg-[#070C16] border border-white/[0.08] px-2 py-2 text-xs text-[#DCE8F5] tabular-nums focus:outline-none focus:border-[#55C8D9]/60"
          >
            <option value="all">{ar ? 'الكل' : 'All G'}</option>
            {Array.from({ length: 19 }, (_, i) => i + 1).map((g) => (
              <option key={g} value={g}>G{g}</option>
            ))}
          </select>

          <select
            value={maxStateGen}
            onChange={(e) => setMaxStateGen(Number(e.target.value))}
            aria-label={ar ? 'الجيل الحالي لمقاطعتك' : 'Your state max generation'}
            className="md:col-span-2 rounded-xl bg-[#070C16] border border-[#D6AE63]/25 px-2.5 py-2 text-xs text-[#EED9A3] focus:outline-none focus:border-[#D6AE63]/60"
          >
            {Array.from({ length: 19 }, (_, i) => i + 1).reverse().map((g) => (
              <option key={g} value={g}>
                {ar ? `تنبيه فوق الجيل ${g}` : `Warn > Gen ${g}`}
              </option>
            ))}
          </select>
        </div>
        <p className="text-[11px] text-[#7A8FA9] tabular-nums">
          {ar ? `الأبطال المطابقون للفلاتر: ${filteredHeroPool.length} من ${HEROES.length}` : `Filtered hero pool: ${filteredHeroPool.length} of ${HEROES.length}`}
        </p>
      </ArcticCard>

      {/* Generation Warning */}
      {genWarning.length > 0 && (
        <div className="mb-6 rounded-2xl bg-amber-500/10 border border-amber-400/30 p-4 text-amber-200 text-xs md:text-sm flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong>{ar ? 'تحذير الجيل:' : 'Generation Warning:'}</strong> {genWarning.join(' · ')}. {t('genNotAvailable')}
          </div>
        </div>
      )}

      {/* A vs B Formation Panels */}
      <div className={`grid grid-cols-1 ${compareMode ? 'lg:grid-cols-2' : ''} gap-5 mb-6`}>
        <FormationPanel
          side="A"
          accent="cyan"
          formation={formationA}
          data={formationData.A}
          pool={filteredHeroPool}
          battleType={battleType}
          onAddHero={(slug) => addHero('A', slug)}
          onRemoveHero={(i) => removeHero('A', i)}
          onSetLeader={(slug) => setLeader('A', slug)}
          onUpdateMember={(i, u) => updateMember('A', i, u)}
          onSave={() => saveFormation('A')}
          onCopy={() => copyFormation('A')}
          onClear={() => clearFormation('A')}
          ar={ar}
          t={t as (k: string) => string}
        />
        {compareMode && (
          <FormationPanel
            side="B"
            accent="gold"
            formation={formationB}
            data={formationData.B}
            pool={filteredHeroPool}
            battleType={battleType}
            onAddHero={(slug) => addHero('B', slug)}
            onRemoveHero={(i) => removeHero('B', i)}
            onSetLeader={(slug) => setLeader('B', slug)}
            onUpdateMember={(i, u) => updateMember('B', i, u)}
            onSave={() => saveFormation('B')}
            onCopy={() => copyFormation('B')}
            onClear={() => clearFormation('B')}
            ar={ar}
            t={t as (k: string) => string}
          />
        )}
      </div>

      {/* Real Documented Comparison Result */}
      <ArcticCard variant="default" className="p-5 md:p-6">
        <SectionHeading
          kicker={ar ? 'البيانات الموثقة فقط' : 'Documented Telemetry'}
          title={ar ? `نتيجة المقارنة — ${activeBattleLabel ? (ar ? activeBattleLabel.labelAr : activeBattleLabel.label) : battleType}` : `Comparison — ${activeBattleLabel?.label ?? battleType}`}
          subtitle={t('notRecommendation')}
        />

        <div className={`grid grid-cols-1 ${compareMode ? 'md:grid-cols-2' : ''} gap-4 mb-6`}>
          <div className="rounded-xl bg-[#070C16]/80 border border-[#55C8D9]/25 p-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#55C8D9]">{t('formationA')}</p>
              <p className="font-heading font-bold text-lg text-white truncate">
                {formationData.A.leader ? (ar ? formationData.A.leader.nameAr : formationData.A.leader.name) : (ar ? 'لم يُختر قائد' : 'No leader')}
              </p>
              <p className="text-[11px] text-[#8195B0] tabular-nums">
                {ar ? `${formationData.A.totalCount} أبطال في التشكيل` : `${formationData.A.totalCount} hero(es) in squad`}
              </p>
            </div>
            <div className="text-end shrink-0">
              <p className="font-heading font-extrabold text-3xl text-[#9AE6F2] tabular-nums">
                {formationData.A.ratings ? formationData.A.totalScore : '—'}
              </p>
              <p className="text-[10.5px] text-[#7A8FA9]">/ 100</p>
            </div>
          </div>

          {compareMode && (
            <div className="rounded-xl bg-[#070C16]/80 border border-[#D6AE63]/30 p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#EED9A3]">{t('formationB')}</p>
                <p className="font-heading font-bold text-lg text-white truncate">
                  {formationData.B.leader ? (ar ? formationData.B.leader.nameAr : formationData.B.leader.name) : (ar ? 'لم يُختر قائد' : 'No leader')}
                </p>
                <p className="text-[11px] text-[#8195B0] tabular-nums">
                  {ar ? `${formationData.B.totalCount} أبطال في التشكيل` : `${formationData.B.totalCount} hero(es) in squad`}
                </p>
              </div>
              <div className="text-end shrink-0">
                <p className="font-heading font-extrabold text-3xl text-[#EED9A3] tabular-nums">
                  {formationData.B.ratings ? formationData.B.totalScore : '—'}
                </p>
                <p className="text-[10.5px] text-[#7A8FA9]">/ 100</p>
              </div>
            </div>
          )}
        </div>

        {compareMode && formationData.A.ratings && formationData.B.ratings && (
          <div className="mb-6 rounded-xl bg-white/[0.03] border border-white/[0.07] px-4 py-3 text-xs md:text-sm text-center text-[#DCE8F5] tabular-nums">
            {scoreDiff === 0
              ? (ar ? 'التعادل في تقييم القائد الموثّق لهذا النوع من المعارك.' : 'Tie on documented leader rating for this battle type.')
              : scoreDiff > 0
                ? (ar ? `يتقدّم قائد التشكيل أ بفارق +${scoreDiff} نقطة في التقييم الموثّق.` : `Formation A leader leads by +${scoreDiff} documented rating points.`)
                : (ar ? `يتقدّم قائد التشكيل ب بفارق +${Math.abs(scoreDiff)} نقطة في التقييم الموثّق.` : `Formation B leader leads by +${Math.abs(scoreDiff)} documented rating points.`)}
          </div>
        )}

        {/* Side-by-side ratings across all battle types */}
        {(formationData.A.leader || (compareMode && formationData.B.leader)) && (
          <div className="space-y-3 pt-4 border-t border-white/[0.07]">
            <p className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#55C8D9]">
              <BarChart3 className="w-3.5 h-3.5" />
              {ar ? 'مقارنة تقييمات القادة عبر جميع أنواع المعارك' : 'Leader Ratings Across All Battle Modes'}
            </p>
            <div className="space-y-2.5">
              {Object.entries(BATTLE_TYPE_LABELS).map(([bt, lbl]) => {
                const aScore = formationData.A.leader?.ratings.find((r) => r.battleType === bt)?.score ?? null;
                const bScore = compareMode ? (formationData.B.leader?.ratings.find((r) => r.battleType === bt)?.score ?? null) : null;
                if (aScore === null && bScore === null) return null;
                return (
                  <div key={bt} className="rounded-xl bg-[#070C16]/70 border border-white/[0.05] p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className={`font-semibold ${bt === battleType ? 'text-[#EED9A3]' : 'text-[#C8D5E6]'}`}>
                        {ar ? lbl.labelAr : lbl.label}
                      </span>
                      <span className="tabular-nums text-[11px] flex items-center gap-3">
                        <span className="text-[#9AE6F2] font-bold">A: {aScore ?? '—'}</span>
                        {compareMode && <span className="text-[#EED9A3] font-bold">B: {bScore ?? '—'}</span>}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                        <div className="h-full rounded-full bg-gradient-to-l from-[#9AE6F2] to-[#55C8D9] transition-all duration-300" style={{ width: `${aScore ?? 0}%` }} />
                      </div>
                      {compareMode && (
                        <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                          <div className="h-full rounded-full bg-gradient-to-l from-[#EED9A3] to-[#B8934A] transition-all duration-300" style={{ width: `${bScore ?? 0}%` }} />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </ArcticCard>
    </Layout>
  );
}

interface FormationPanelProps {
  side: FormationSide;
  accent: 'cyan' | 'gold';
  formation: Formation;
  data: {
    leader: Hero | null;
    members: Array<SelectedHero & { hero: Hero | null }>;
    ratings: { score: number } | null;
    totalScore: number;
    classCounts: Record<TroopClass, number>;
  };
  pool: Hero[];
  battleType: string;
  onAddHero: (slug: string) => void;
  onRemoveHero: (i: number) => void;
  onSetLeader: (slug: string | null) => void;
  onUpdateMember: (i: number, u: Partial<SelectedHero>) => void;
  onSave: () => void;
  onCopy: () => void;
  onClear: () => void;
  ar: boolean;
  t: (k: string) => string;
}

function FormationPanel({
  side,
  accent,
  formation,
  data,
  pool,
  battleType,
  onAddHero,
  onRemoveHero,
  onSetLeader,
  onUpdateMember,
  onSave,
  onCopy,
  onClear,
  ar,
  t,
}: FormationPanelProps) {
  const label = side === 'A' ? t('formationA') : t('formationB');
  const isCyan = accent === 'cyan';

  return (
    <ArcticCard variant={accent} className="p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center justify-center w-8 h-8 rounded-xl font-heading font-extrabold text-sm ${
              isCyan
                ? 'bg-[#55C8D9]/18 border border-[#55C8D9]/40 text-[#9AE6F2]'
                : 'bg-[#D6AE63]/18 border border-[#D6AE63]/40 text-[#EED9A3]'
            }`}
          >
            {side}
          </span>
          <h2 className="font-heading font-bold text-lg text-white">{label}</h2>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onSave}
            title={t('saveFormation')}
            className="inline-flex items-center gap-1 rounded-lg bg-[#070C16] border border-white/[0.08] px-2.5 py-1.5 text-[11px] font-semibold text-[#C8D5E6] hover:text-white hover:border-[#55C8D9]/40 transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{ar ? 'حفظ' : 'Save'}</span>
          </button>
          <button
            type="button"
            onClick={onCopy}
            title={t('copyFormation')}
            className="inline-flex items-center gap-1 rounded-lg bg-[#070C16] border border-white/[0.08] px-2.5 py-1.5 text-[11px] font-semibold text-[#C8D5E6] hover:text-white hover:border-[#55C8D9]/40 transition-colors"
          >
            <Copy className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{ar ? 'نسخ' : 'Copy'}</span>
          </button>
          <button
            type="button"
            onClick={onClear}
            title={ar ? 'تفريغ' : 'Clear'}
            className="inline-flex items-center justify-center rounded-lg bg-rose-500/10 border border-rose-400/25 p-1.5 text-rose-300 hover:bg-rose-500/20 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Leader Picker */}
      <div className="space-y-2.5">
        <label htmlFor={`leader-select-${side}`} className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#93A5BD] flex items-center gap-1.5">
          <Swords className="w-3.5 h-3.5 text-[#D6AE63]" />
          {t('selectLeader')}
        </label>
        <select
          id={`leader-select-${side}`}
          value={formation.leader ?? ''}
          onChange={(e) => onSetLeader(e.target.value || null)}
          className="w-full rounded-xl bg-[#070C16] border border-white/[0.1] px-3 py-2.5 text-xs md:text-sm text-[#F2F6FB] focus:outline-none focus:border-[#55C8D9]/60"
        >
          <option value="">{ar ? '— اختر قائد التشكيل —' : '— Select leader —'}</option>
          {pool.map((h) => {
            const sc = h.ratings.find((r) => r.battleType === battleType)?.score;
            return (
              <option key={h.slug} value={h.slug}>
                {ar ? h.nameAr : h.name} · G{h.generation} · {ar ? TROOP_CLASSES[h.troopClass].labelAr : TROOP_CLASSES[h.troopClass].label}{sc != null ? ` · ${sc}/100` : ''}
              </option>
            );
          })}
        </select>

        {data.leader && (
          <div className="rounded-xl bg-[#070C16]/80 border border-white/[0.08] p-3 flex items-center gap-3">
            <div className="w-14 h-14 rounded-xl overflow-hidden border border-white/10 bg-[#0D1626] shrink-0">
              <GameImage src={HERO_PORTRAITS[data.leader.slug]} alt={data.leader.name} className="w-full h-full object-cover object-top" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <Link to={`/heroes/${data.leader.slug}`} className="font-heading font-bold text-sm text-white hover:text-[#EED9A3] truncate">
                  {ar ? data.leader.nameAr : data.leader.name}
                </Link>
                <span className="text-xs font-extrabold text-[#EED9A3] tabular-nums shrink-0">
                  {data.ratings ? `${data.totalScore}/100` : '—'}
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <ActionBadge tone={CLASS_META[data.leader.troopClass].tone} className="text-[10px] px-2 py-0">
                  {ar ? TROOP_CLASSES[data.leader.troopClass].labelAr : TROOP_CLASSES[data.leader.troopClass].label}
                </ActionBadge>
                <ActionBadge tone={RARITY_TONE[data.leader.rarity]} className="text-[10px] px-2 py-0">
                  {ar ? RARITIES[data.leader.rarity].labelAr : RARITIES[data.leader.rarity].label}
                </ActionBadge>
                <ActionBadge tone="slate" className="text-[10px] px-2 py-0 tabular-nums">
                  G{data.leader.generation}
                </ActionBadge>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Members */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#93A5BD]">
            {t('selectMembers')}
          </p>
          <span className="text-[10.5px] text-[#7A8FA9] tabular-nums">{formation.members.length}/{MAX_MEMBERS}</span>
        </div>

        <div className="space-y-2">
          {data.members.map((m, i) => {
            const hero = m.hero;
            if (!hero) return null;
            return (
              <div key={m.slug + i} className="flex items-center gap-2.5 bg-[#070C16]/75 rounded-xl p-2.5 border border-white/[0.07]">
                <GameImage src={HERO_PORTRAITS[hero.slug]} alt={hero.name} className="w-10 h-10 rounded-lg object-cover object-top shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-white truncate">{ar ? hero.nameAr : hero.name}</p>
                  <p className="text-[10.5px] text-[#7A8FA9] tabular-nums">
                    G{hero.generation} · {ar ? TROOP_CLASSES[hero.troopClass].labelAr : TROOP_CLASSES[hero.troopClass].label}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <select
                    value={m.level}
                    aria-label={ar ? 'المستوى' : 'Level'}
                    onChange={(e) => onUpdateMember(i, { level: parseInt(e.target.value, 10) })}
                    className="text-[11px] bg-[#0D1626] border border-white/10 text-white rounded-lg px-1.5 py-1 tabular-nums"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((l) => (
                      <option key={l} value={l}>L{l}</option>
                    ))}
                  </select>
                  <select
                    value={m.stars}
                    aria-label={ar ? 'النجوم' : 'Stars'}
                    onChange={(e) => onUpdateMember(i, { stars: parseInt(e.target.value, 10) })}
                    className="text-[11px] bg-[#0D1626] border border-white/10 text-[#EED9A3] rounded-lg px-1.5 py-1 tabular-nums"
                  >
                    {[3, 4, 5].map((s) => (
                      <option key={s} value={s}>{s}★</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => onRemoveHero(i)}
                    aria-label={ar ? 'إزالة' : 'Remove'}
                    className="p-1 rounded-lg text-rose-300/70 hover:text-rose-200 hover:bg-rose-500/15"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}

          {formation.members.length < MAX_MEMBERS && (
            <select
              id={`hero-select-${side}`}
              defaultValue=""
              onChange={(e) => {
                const slug = e.target.value;
                if (slug) {
                  onAddHero(slug);
                  e.target.value = '';
                }
              }}
              className="w-full text-xs bg-[#070C16] border border-dashed border-white/15 text-[#B6C5D8] rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#55C8D9]/55"
            >
              <option value="">{ar ? '+ إضافة عضو إلى التشكيل…' : '+ Add member to squad…'}</option>
              {pool
                .filter((h) => !formation.members.some((m) => m.slug === h.slug) && h.slug !== formation.leader)
                .map((h) => (
                  <option key={h.slug} value={h.slug}>
                    {ar ? h.nameAr : h.name} (G{h.generation} · {ar ? TROOP_CLASSES[h.troopClass].labelAr : TROOP_CLASSES[h.troopClass].label})
                  </option>
                ))}
            </select>
          )}
        </div>
      </div>

      {/* Squad Class Mix & Leader Skills */}
      {(data.leader || data.members.length > 0) && (
        <div className="pt-3 border-t border-white/[0.07] space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {(['infantry', 'lancer', 'marksman'] as TroopClass[]).map((c) => {
              if (!data.classCounts[c]) return null;
              return (
                <ActionBadge key={c} tone={CLASS_META[c].tone} className="text-[10.5px] tabular-nums">
                  {ar ? TROOP_CLASSES[c].labelAr : TROOP_CLASSES[c].label}: {data.classCounts[c]}
                </ActionBadge>
              );
            })}
          </div>
          {data.leader && data.leader.skills.length > 0 && (
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#7A8FA9] mb-1.5">
                {ar ? `مهارات القائد (${data.leader.skills.length})` : `Leader Skills (${data.leader.skills.length})`}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {data.leader.skills.map((s, idx) => (
                  <span key={idx} className="rounded-lg bg-white/[0.04] border border-white/[0.07] px-2 py-0.5 text-[10.5px] text-[#C8D5E6]">
                    {ar ? s.nameAr : s.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </ArcticCard>
  );
}
