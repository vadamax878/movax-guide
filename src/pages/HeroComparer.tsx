import { useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { HEROES } from '../data/heroes';
import { HERO_PORTRAITS } from '../data/imageMap';
import GameImage from '../components/ui/GameImage';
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

export default function HeroComparer() {
  const { lang, t } = useLang();
  const ar = lang === 'ar';
  const [battleType, setBattleType] = useState<string>('field_march');
  const [formationA, setFormationA] = useState<Formation>({ leader: null, members: [] });
  const [formationB, setFormationB] = useState<Formation>({ leader: null, members: [] });
  const [compareMode, setCompareMode] = useState<boolean>(false);

  const heroBySlug = useMemo(() => new Map(HEROES.map(h => [h.slug, h])), []);

  const getHero = useCallback((slug: string) => heroBySlug.get(slug), [heroBySlug]);

  const formationData = useMemo(() => {
    const compute = (f: Formation) => {
      const leader = f.leader ? getHero(f.leader) : null;
      const members = f.members.map(m => ({ ...m, hero: getHero(m.slug) }));
      const ratings = leader ? leader.ratings.find(r => r.battleType === battleType) : null;
      const totalScore = leader ? ratings?.score ?? 0 : 0;
      return { leader, members, ratings, totalScore };
    };
    return { A: compute(formationA), B: compute(formationB) };
  }, [formationA, formationB, battleType, getHero]);

  const saveFormation = useCallback((side: FormationSide) => {
    const data = side === 'A' ? formationA : formationB;
    try {
      const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      existing[side] = data;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
    } catch { /* ignore */ }
  }, [formationA, formationB]);

  const loadSaved = useCallback(() => {
    try {
      const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      if (existing.A) setFormationA(existing.A);
      if (existing.B) setFormationB(existing.B);
    } catch { /* ignore */ }
  }, []);

  const addHero = useCallback((side: FormationSide, slug: string) => {
    const hero = getHero(slug);
    if (!hero) return;
    const setF = side === 'A' ? setFormationA : setFormationB;
    const curr = side === 'A' ? formationA : formationB;
    if (curr.members.length >= MAX_MEMBERS) return;
    setF(prev => ({
      ...prev,
      members: [...prev.members, { slug, level: 1, stars: hero.rarity === 'mythic' ? 5 : hero.rarity === 'epic' ? 4 : 3, isLeader: false }],
    }));
  }, [formationA, formationB, getHero]);

  const removeHero = useCallback((side: FormationSide, index: number) => {
    const setF = side === 'A' ? setFormationA : setFormationB;
    setF(prev => ({ ...prev, members: prev.members.filter((_, i) => i !== index) }));
  }, []);

  const setLeader = useCallback((side: FormationSide, slug: string | null) => {
    const setF = side === 'A' ? setFormationA : setFormationB;
    setF(prev => ({
      ...prev,
      leader: slug,
      members: prev.members.map(m => ({ ...m, isLeader: m.slug === slug })),
    }));
  }, []);

  const updateMember = useCallback((side: FormationSide, index: number, updates: Partial<SelectedHero>) => {
    const setF = side === 'A' ? setFormationA : setFormationB;
    setF(prev => ({
      ...prev,
      members: prev.members.map((m, i) => i === index ? { ...m, ...updates } : m),
    }));
  }, []);

  const toggleCompare = useCallback(() => setCompareMode(prev => !prev), []);

  const genWarning = useMemo(() => {
    const currentGen = 1;
    const warn: string[] = [];
    [formationA, formationB].forEach(f => {
      const all = [f.leader, ...f.members.map(m => m.slug)].filter(Boolean) as string[];
      all.forEach(slug => {
        const h = getHero(slug);
        if (h && h.generation > currentGen) {
          warn.push(`${h.name} (${ar ? `الجيل ${h.generation}` : `Gen ${h.generation}`})`);
        }
      });
    });
    return warn;
  }, [formationA, formationB, getHero, ar]);

  const copyFormation = useCallback((side: FormationSide) => {
    const f = side === 'A' ? formationA : formationB;
    const text = JSON.stringify(f, null, 2);
    navigator.clipboard.writeText(text);
  }, [formationA, formationB]);

  return (
    <Layout>
      <nav className="container mx-auto px-4 md:px-8 mb-6 flex items-center gap-1 text-white/40 text-xs sm:text-sm font-arabic">
        <Link to="/" className="hover:text-white transition-colors">{ar ? 'الرئيسية' : 'Home'}</Link>
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" />
        </svg>
        <span className="text-amber-500 font-medium">{t('heroComparer')}</span>
      </nav>

      <div className="mb-8">
        <h1 className="font-heading font-bold text-3xl md:text-4xl gold-text mb-2 tracking-tight">
          {t('heroComparer')}
        </h1>
        <p className="text-white/50 text-sm font-arabic">
          {ar
            ? 'اختر أبطالك وقائد التشكيل، ثم قارن بين تشكيلتين جنباً إلى جنب حسب نوع المعركة. الأداة مجانية بالكامل وتعتمد على بيانات الموسوعة.'
            : 'Select your heroes and formation leader, then compare two formations side by side by battle type. Completely free, based on encyclopedia data.'}
        </p>
      </div>

      <div className="glass-3d p-6 md:p-8 rounded-[24px] mb-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="text-[11px] font-bold text-amber-400 uppercase tracking-wider mb-2 block">{t('battleType')}</label>
            <div className="flex flex-wrap gap-2">
              {Object.entries(BATTLE_TYPE_LABELS).map(([key, lbl]) => (
                <button
                  key={key}
                  onClick={() => setBattleType(key)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${battleType === key ? 'gold-bg text-black' : 'border border-white/10 bg-white/5 text-white/60 hover:text-white hover:border-white/30'}`}
                >
                  {ar ? lbl.labelAr : lbl.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-end">
            <button
              onClick={toggleCompare}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${compareMode ? 'gold-bg text-black' : 'border border-white/10 bg-white/5 text-white/60 hover:text-white hover:border-white/30'}`}
            >
              {compareMode ? ar ? 'عرض تشكيلة واحدة' : 'Single Formation' : ar ? 'مقارنة تشكيلتين' : 'Compare Two Formations'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormationPanel
            side="A"
            formation={formationA}
            data={formationData.A}
            onAddHero={slug => addHero('A', slug)}
            onRemoveHero={i => removeHero('A', i)}
            onSetLeader={slug => setLeader('A', slug)}
            onUpdateMember={(i, u) => updateMember('A', i, u)}
            onSave={() => saveFormation('A')}
            onLoad={loadSaved}
            onCopy={() => copyFormation('A')}
            getHero={getHero}
            ar={ar}
            t={t as (k: string) => string}
          />
          {compareMode && (
            <FormationPanel
              side="B"
              formation={formationB}
              data={formationData.B}
              onAddHero={slug => addHero('B', slug)}
              onRemoveHero={i => removeHero('B', i)}
              onSetLeader={slug => setLeader('B', slug)}
              onUpdateMember={(i, u) => updateMember('B', i, u)}
              onSave={() => saveFormation('B')}
              onLoad={loadSaved}
              onCopy={() => copyFormation('B')}
              getHero={getHero}
              ar={ar}
              t={t as (k: string) => string}
            />
          )}
        </div>

        {genWarning.length > 0 && (
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 text-amber-200 text-sm font-arabic">
            <strong>{ar ? 'تحذير الجيل:' : 'Generation Warning:'}</strong> {genWarning.join(', ')}. {t('genNotAvailable')}
          </div>
        )}

        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
          <h3 className="font-bold text-white text-lg mb-4">{ar ? 'نتيجة المقارنة' : 'Comparison Result'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h4 className="text-white font-semibold mb-2">{formationData.A.leader ? formationData.A.leader!.name : ar ? 'التشكيل أ' : 'Formation A'}</h4>
              <p className="text-white/60 text-sm">{formationData.A.totalScore > 0 ? `${ar ? 'النقاط:' : 'Score:'} ${formationData.A.totalScore}` : ar ? 'لا يوجد قائد' : 'No leader selected'}</p>
            </div>
            {compareMode && (
              <div>
                <h4 className="text-white font-semibold mb-2">{formationData.B.leader ? formationData.B.leader!.name : ar ? 'التشكيل ب' : 'Formation B'}</h4>
                <p className="text-white/60 text-sm">{formationData.B.totalScore > 0 ? `${ar ? 'النقاط:' : 'Score:'} ${formationData.B.totalScore}` : ar ? 'لا يوجد قائد' : 'No leader selected'}</p>
              </div>
            )}
          </div>
          <p className="text-white/50 text-xs mt-4 font-arabic">{t('notRecommendation')}</p>
        </div>
      </div>
    </Layout>
  );
}

interface FormationPanelProps {
  side: FormationSide;
  formation: Formation;
  data: { leader: any; members: any[]; ratings: any; totalScore: number };
  onAddHero: (slug: string) => void;
  onRemoveHero: (i: number) => void;
  onSetLeader: (slug: string | null) => void;
  onUpdateMember: (i: number, u: Partial<SelectedHero>) => void;
  onSave: () => void;
  onLoad: () => void;
  onCopy: () => void;
  getHero: (slug: string) => any;
  ar: boolean;
  t: (k: string) => string;
}

function FormationPanel({ side, formation, data, onAddHero, onRemoveHero, onSetLeader, onUpdateMember, onSave, onCopy, getHero, ar, t }: FormationPanelProps) {
  const label = side === 'A' ? t('formationA') : t('formationB');

  return (
    <div className="glass-3d p-5 rounded-[24px] border border-white/5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-white text-lg">{label}</h3>
        <div className="flex gap-2">
          <button onClick={onSave} className="text-[10px] px-2 py-1 rounded bg-white/5 text-white/60 border border-white/10 hover:text-white hover:border-white/30">
            {t('saveFormation')}
          </button>
          <button onClick={onCopy} className="text-[10px] px-2 py-1 rounded bg-white/5 text-white/60 border border-white/10 hover:text-white hover:border-white/30">
            {t('copyFormation')}
          </button>
        </div>
      </div>

      <div className="mb-4">
        <label className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block mb-2">{t('selectLeader')}</label>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onSetLeader(null)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${!formation.leader ? 'gold-bg text-black' : 'border border-white/10 bg-white/5 text-white/60 hover:text-white hover:border-white/30'}`}
          >
            {ar ? 'لا يوجد' : 'None'}
          </button>
          {HEROES.filter(h => h.rarity === 'mythic' || h.rarity === 'epic').map(h => (
            <button
              key={h.slug}
              onClick={() => onSetLeader(h.slug)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${formation.leader === h.slug ? 'gold-bg text-black' : 'border border-white/10 bg-white/5 text-white/60 hover:text-white hover:border-white/30'}`}
            >
              {ar ? h.nameAr : h.name}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <label className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block mb-2">{t('selectMembers')}</label>
        <div className="space-y-2">
          {formation.members.map((m, i) => {
            const hero = getHero(m.slug);
            if (!hero) return null;
            return (
              <div key={i} className="flex items-center gap-2 bg-white/5 rounded-xl p-2 border border-white/10">
                <GameImage src={HERO_PORTRAITS[hero.slug]} alt={hero.name} className="w-10 h-10 rounded-lg object-cover" />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between text-xs font-bold text-white">
                    <span>{ar ? hero.nameAr : hero.name}</span>
                    <span className={m.isLeader ? 'text-amber-400' : 'text-white/60'}>{m.isLeader ? ar ? 'قائد' : 'Leader' : ''}</span>
                  </div>
                  <div className="text-[10px] text-white/50">{ar ? `الجيل ${hero.generation}` : `Gen ${hero.generation}`} • {hero.troopClass}</div>
                </div>
                <div className="flex gap-1">
                  <select
                    value={m.level}
                    onChange={e => onUpdateMember(i, { level: parseInt(e.target.value) })}
                    className="text-[10px] bg-black/40 border border-white/10 text-white rounded px-1 py-0.5"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(l => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                  <select
                    value={m.stars}
                    onChange={e => onUpdateMember(i, { stars: parseInt(e.target.value) })}
                    className="text-[10px] bg-black/40 border border-white/10 text-white rounded px-1 py-0.5"
                  >
                    {[3, 4, 5].map(s => (
                      <option key={s} value={s}>{s}★</option>
                    ))}
                  </select>
                  <button onClick={() => onRemoveHero(i)} className="text-red-400/60 hover:text-red-400">×</button>
                </div>
              </div>
            );
          })}
          {formation.members.length < 4 && (
            <div className="pt-2">
              <select
                id={`hero-select-${side}`}
                onChange={e => {
                  const slug = e.target.value;
                  if (slug) {
                    onAddHero(slug);
                    (e.target as HTMLSelectElement).value = '';
                  }
                }}
                className="w-full text-[10px] bg-black/40 border border-white/10 text-white rounded px-2 py-1.5"
              >
                <option value="">{ar ? 'إضافة بطل…' : 'Add hero…'}</option>
                {HEROES.filter(h => !formation.members.some(m => m.slug === h.slug) && h.slug !== formation.leader).map(h => (
                  <option key={h.slug} value={h.slug}>{ar ? h.nameAr : h.name} ({ar ? `الجيل ${h.generation}` : `Gen ${h.generation}`})</option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {data.leader && (
        <div className="mt-4 pt-4 border-t border-white/10">
          <h4 className="text-[11px] font-bold text-amber-400 uppercase tracking-wider mb-2">{t('skillsAffecting')}</h4>
          <div className="flex flex-wrap gap-2">
            {data.leader.ratings.filter((r: any) => r.battleType === data.leader.ratings.find((x: any) => x.battleType === data.leader.ratings[0].battleType)?.battleType).slice(0, 4).map((r: any) => (
              <span key={r.battleType} className="px-2 py-1 rounded text-[10px] font-bold bg-white/5 text-white/70 border border-white/10">
                {r.score}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
