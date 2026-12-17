// MOVAX GUIDE — Bear Trap Planner & Rally Calculator.
// Free, local-only tool. No API, no Frosty. Computes bear-hunt rally capacity
// and recommends leaders/joiners from encyclopedia hero data.

import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { HEROES } from '../data/heroes';
import { HERO_PORTRAITS } from '../data/imageMap';
import GameImage from '../components/ui/GameImage';
import { useLang } from '../i18n';
import Layout from '../components/layout/Layout';

const BEAR_STORAGE_KEY = 'movax-bear-planner';
const MAX_JOINERS = 4;

type BearRole = 'leader' | 'joiner';

interface BearSlot {
  slug: string;
  level: number;
  stars: number;
}

interface BearFormation {
  leader: BearSlot | null;
  joiners: BearSlot[];
}

export default function BearPlanner() {
  const { lang, t } = useLang();
  const ar = lang === 'ar';

  const [formation, setFormation] = useState<BearFormation>({ leader: null, joiners: [] });
  const [soldiersPerMarch, setSoldiersPerMarch] = useState<number>(200_000);
  const [marchesCount, setMarchesCount] = useState<number>(10);

  const heroBySlug = useMemo(() => new Map(HEROES.map(h => [h.slug, h])), []);

  const getRating = useCallback((slug: string, battleType: string) => {
    const h = heroBySlug.get(slug);
    if (!h) return null;
    return h.ratings.find(r => r.battleType === battleType);
  }, [heroBySlug]);

  const bearLeaders = useMemo(() => {
    return HEROES.filter(h => {
      const r = h.ratings.find(x => x.battleType === 'bear_leader');
      return r && r.score > 0;
    }).sort((a, b) => {
      const ra = a.ratings.find(x => x.battleType === 'bear_leader')!.score;
      const rb = b.ratings.find(x => x.battleType === 'bear_leader')!.score;
      return rb - ra;
    });
  }, []);

  const bearJoiners = useMemo(() => {
    return HEROES.filter(h => {
      const r = h.ratings.find(x => x.battleType === 'bear_join');
      return r && r.score > 0;
    }).sort((a, b) => {
      const ra = a.ratings.find(x => x.battleType === 'bear_join')!.score;
      const rb = b.ratings.find(x => x.battleType === 'bear_join')!.score;
      return rb - ra;
    });
  }, []);

  const leaderBonus = useMemo(() => {
    if (!formation.leader) return 0;
    const r = getRating(formation.leader.slug, 'bear_leader');
    return r ? r.score : 0;
  }, [formation.leader, getRating]);

  const joinerBonuses = useMemo(() => {
    return formation.joiners.map(j => {
      const r = getRating(j.slug, 'bear_join');
      return { slug: j.slug, bonus: r ? r.score : 0 };
    });
  }, [formation.joiners, getRating]);

  const totalJoinerBonus = useMemo(() => {
    return joinerBonuses.reduce((sum, j) => sum + j.bonus, 0);
  }, [joinerBonuses]);

  const soldiersPerJoiner = useMemo(() => {
    if (marchesCount <= 0) return 0;
    return Math.floor(soldiersPerMarch / marchesCount);
  }, [soldiersPerMarch, marchesCount]);

  const totalCapacity = useMemo(() => {
    const perJoiner = soldiersPerJoiner;
    const joinersWithCapacity = formation.joiners.filter(j => j.level > 0);
    return perJoiner * Math.min(joinersWithCapacity.length, MAX_JOINERS);
  }, [soldiersPerJoiner, formation.joiners]);

  const missingCapacity = useMemo(() => {
    return Math.max(0, soldiersPerMarch * marchesCount - totalCapacity);
  }, [soldiersPerMarch, marchesCount, totalCapacity]);

  const setLeader = useCallback((slug: string | null) => {
    setFormation(prev => {
      if (!slug) return { ...prev, leader: null };
      const h = heroBySlug.get(slug);
      if (!h) return prev;
      return {
        ...prev,
        leader: { slug, level: 1, stars: h.rarity === 'mythic' ? 5 : h.rarity === 'epic' ? 4 : 3 },
      };
    });
  }, [heroBySlug]);

  const addJoiner = useCallback((slug: string) => {
    if (formation.joiners.length >= MAX_JOINERS) return;
    const h = heroBySlug.get(slug);
    if (!h) return;
    const already = formation.joiners.some(j => j.slug === slug) || formation.leader?.slug === slug;
    if (already) return;
    setFormation(prev => ({
      ...prev,
      joiners: [...prev.joiners, { slug, level: 1, stars: h.rarity === 'mythic' ? 5 : h.rarity === 'epic' ? 4 : 3 }],
    }));
  }, [formation.joiners, formation.leader, heroBySlug]);

  const removeJoiner = useCallback((index: number) => {
    setFormation(prev => ({
      ...prev,
      joiners: prev.joiners.filter((_, i) => i !== index),
    }));
  }, []);

  const updateMember = useCallback((kind: BearRole, index: number | null, updates: Partial<BearSlot>) => {
    setFormation(prev => {
      if (kind === 'leader' && prev.leader && index === null) {
        return { ...prev, leader: { ...prev.leader, ...updates } };
      }
      if (kind === 'joiner' && index != null) {
        const next = [...prev.joiners];
        next[index] = { ...next[index], ...updates };
        return { ...prev, joiners: next };
      }
      return prev;
    });
  }, []);

  const saveFormation = useCallback(() => {
    try {
      localStorage.setItem(BEAR_STORAGE_KEY, JSON.stringify(formation));
    } catch { /* ignore */ }
  }, [formation]);

  const loadFormation = useCallback(() => {
    try {
      const raw = localStorage.getItem(BEAR_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as BearFormation;
      if (parsed.leader || parsed.joiners.length) setFormation(parsed);
    } catch { /* ignore */ }
  }, []);

  const clearFormation = useCallback(() => setFormation({ leader: null, joiners: [] }), []);

  const copyFormation = useCallback(() => {
    const text = JSON.stringify(formation, null, 2);
    navigator.clipboard.writeText(text);
  }, [formation]);

  const gen19Mix = { infantry: 1, lancer: 1, marksman: 98 };

  return (
    <Layout>
      <nav className="container mx-auto px-4 md:px-8 mb-6 flex items-center gap-1 text-white/40 text-xs sm:text-sm font-arabic">
        <Link to="/" className="hover:text-white transition-colors">{ar ? 'الرئيسية' : 'Home'}</Link>
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" />
        </svg>
        <span className="text-amber-500 font-medium">{t('bearPlanner')}</span>
      </nav>

      <section className="mb-8">
        <h1 className="font-heading font-bold text-3xl md:text-4xl gold-text mb-2 tracking-tight">
          {t('bearPlanner')}
        </h1>
        <p className="text-white/50 text-sm font-arabic">
          {ar
            ? 'خطط لحشود صيد الدببة، اختر القائد والمنضمين، واحسب سعة القوات والنقص. الأداة مجانية بالكامل وتعتمد على بيانات الموسوعة.'
            : 'Plan bear trap rallies, select leader and joiners, calculate troop capacity and missing soldiers. Completely free, based on encyclopedia data.'}
        </p>
      </section>

      <div className="glass-3d p-6 md:p-8 rounded-[24px] mb-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="text-[11px] font-bold text-amber-400 uppercase tracking-wider mb-2 block">{t('selectBearLeader')}</label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setLeader(null)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${!formation.leader ? 'gold-bg text-black' : 'border border-white/10 bg-white/5 text-white/60 hover:text-white hover:border-white/30'}`}
              >
                {ar ? 'لا يوجد' : 'None'}
              </button>
              {bearLeaders.slice(0, 8).map(h => {
                const r = h.ratings.find(x => x.battleType === 'bear_leader')!.score;
                return (
                  <button
                    key={h.slug}
                    onClick={() => setLeader(h.slug)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${formation.leader?.slug === h.slug ? 'gold-bg text-black' : 'border border-white/10 bg-white/5 text-white/60 hover:text-white hover:border-white/30'}`}
                  >
                    {ar ? h.nameAr : h.name} <span className="text-[10px] opacity-70">{r}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <label className="text-[11px] font-bold text-amber-400 uppercase tracking-wider mb-2 block">{t('selectBearJoiners')}</label>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {bearJoiners.slice(0, 10).map(h => {
                const r = h.ratings.find(x => x.battleType === 'bear_join')!.score;
                const alreadyJoiner = formation.joiners.some(j => j.slug === h.slug);
                const isLeader = formation.leader?.slug === h.slug;
                const disabled = alreadyJoiner || isLeader || formation.joiners.length >= MAX_JOINERS;
                return (
                  <button
                    key={h.slug}
                    onClick={() => !disabled && addJoiner(h.slug)}
                    disabled={disabled}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold transition-all border ${disabled
                      ? 'border-white/5 text-white/30 bg-white/5'
                      : formation.joiners.some(j => j.slug === h.slug)
                        ? 'gold-bg text-black border-gold-500'
                        : 'border-white/10 bg-white/5 text-white/60 hover:text-white hover:border-white/30'}`}
                  >
                    <span>{ar ? h.nameAr : h.name} <span className="text-[10px] opacity-70">{r}</span></span>
                    {alreadyJoiner && <span className="text-amber-400">✓</span>}
                  </button>
                );
              })}
              {bearJoiners.length === 0 && <p className="text-[11px] text-white/40">{ar ? 'لا توجد بيانات' : 'No data'}</p>}
            </div>
          </div>
          <div className="flex flex-col justify-end">
            <div className="flex gap-2">
              <button
                onClick={saveFormation}
                className="px-3 py-2 rounded-lg text-xs font-bold border border-white/10 bg-white/5 text-white/60 hover:text-white hover:border-white/30"
              >
                {t('saveBearFormation')}
              </button>
              <button
                onClick={loadFormation}
                className="px-3 py-2 rounded-lg text-xs font-bold border border-white/10 bg-white/5 text-white/60 hover:text-white hover:border-white/30"
              >
                {t('loadBearFormation')}
              </button>
              <button
                onClick={copyFormation}
                className="px-3 py-2 rounded-lg text-xs font-bold border border-white/10 bg-white/5 text-white/60 hover:text-white hover:border-white/30"
              >
                {t('copyFormation')}
              </button>
            </div>
            <button
              onClick={clearFormation}
              className="mt-2 px-3 py-2 rounded-lg text-xs font-bold text-red-400/60 hover:text-red-400 border border-red-400/20 bg-red-400/5"
            >
              {ar ? 'مسح الكل' : 'Clear All'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <BearCard
            title={t('bearLeaderBonus')}
            value={leaderBonus}
            subtitle={formation.leader ? (ar ? heroBySlug.get(formation.leader.slug)!.nameAr : heroBySlug.get(formation.leader.slug)!.name) : ar ? 'غير محدد' : 'Not selected'}
            icon="🐻"
          />
          <BearCard
            title={t('joinerBonus')}
            value={totalJoinerBonus}
            subtitle={`${formation.joiners.length}/${MAX_JOINERS} ${ar ? 'منضم' : 'joiners'}`}
            icon="🛡️"
          />
          <BearCard
            title={t('totalCapacity')}
            value={totalCapacity}
            subtitle={ar ? 'إجمالي الجنود' : 'Total soldiers'}
            icon="⚔️"
          />
          <BearCard
            title={t('missingCapacity')}
            value={missingCapacity}
            subtitle={ar ? 'نقص السعة' : 'Missing capacity'}
            icon="⚠️"
            warn={missingCapacity > 0}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white/5 border border-white/10 rounded-xl p-4">
            <h3 className="font-bold text-white text-lg mb-3">{t('troopCapacity')}</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm text-[#B9C4D1]">
                <span>{t('soldiersPerMarch')}</span>
                <input
                  type="number"
                  value={soldiersPerMarch}
                  onChange={e => setSoldiersPerMarch(parseInt(e.target.value) || 0)}
                  className="w-24 text-right bg-black/40 border border-white/10 text-white rounded px-1 py-0.5"
                />
              </div>
              <div className="flex justify-between text-sm text-[#B9C4D1]">
                <span>{t('participantsCount')}</span>
                <input
                  type="number"
                  value={marchesCount}
                  onChange={e => setMarchesCount(parseInt(e.target.value) || 0)}
                  className="w-24 text-right bg-black/40 border border-white/10 text-white rounded px-1 py-0.5"
                />
              </div>
              <div className="flex justify-between text-sm text-[#B9C4D1]">
                <span>{ar ? 'الجنود لكل منضم' : 'Soldiers per joiner'}</span>
                <span className="text-white font-mono">{soldiersPerJoiner}</span>
              </div>
              <div className="flex justify-between text-sm text-[#B9C4D1]">
                <span>{t('recommendedTroopMix')}</span>
                <span className="text-white font-mono">{ar ? `${gen19Mix.infantry}% مشاة • ${gen19Mix.lancer}% رماح • ${gen19Mix.marksman}% رماة` : `${gen19Mix.infantry}% Infantry • ${gen19Mix.lancer}% Lancer • ${gen19Mix.marksman}% Marksman`}</span>
              </div>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-4">
            <h3 className="font-bold text-white text-lg mb-3">{t('distribution')}</h3>
            <div className="space-y-2">
              {formation.joiners.map((j, i) => {
                const h = heroBySlug.get(j.slug);
                if (!h) return null;
                const r = h.ratings.find(x => x.battleType === 'bear_join');
                const bonus = r ? r.score : 0;
                return (
                  <div key={i} className="flex items-center justify-between gap-2 bg-black/20 rounded-lg p-2">
                    <div className="flex items-center gap-2">
                      <GameImage src={HERO_PORTRAITS[h.slug]} alt={h.name} className="w-8 h-8 rounded-lg object-cover" />
                      <span className="text-xs font-bold truncate w-20">{ar ? h.nameAr : h.name}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-white/60">{bonus}</span>
                      <select
                        value={j.level}
                        onChange={e => updateMember('joiner', i, { level: parseInt(e.target.value) })}
                        className="text-[10px] bg-black/40 border border-white/10 text-white rounded px-1 py-0.5 w-12"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(l => (
                          <option key={l} value={l}>{l}</option>
                        ))}
                      </select>
                      <button onClick={() => removeJoiner(i)} className="text-red-400/60 hover:text-red-400">×</button>
                    </div>
                  </div>
                );
              })}
              {formation.joiners.length === 0 && (
                <p className="text-[11px] text-white/40 text-center py-2">{ar ? 'لم يتم إضافة منضمين بعد' : 'No joiners added yet'}</p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-[#1A3B1A]/20 border border-[#4A7C4A]/30 rounded-xl p-4">
          <h3 className="font-bold text-[#4ADE80] text-lg mb-3">{t('bestBearLeaders')}</h3>
          <div className="flex flex-wrap gap-2">
            {bearLeaders.slice(0, 6).map(h => (
              <span key={h.slug} className="px-2 py-1 rounded text-[11px] font-bold bg-black/30 text-white border border-white/10">
                {ar ? h.nameAr : h.name}
              </span>
            ))}
          </div>
        </div>

        <div className="bg-[#1A3B1A]/20 border border-[#4A7C4A]/30 rounded-xl p-4">
          <h3 className="font-bold text-[#4ADE80] text-lg mb-3">{t('bestBearJoiners')}</h3>
          <div className="flex flex-wrap gap-2">
            {bearJoiners.slice(0, 6).map(h => (
              <span key={h.slug} className="px-2 py-1 rounded text-[11px] font-bold bg-black/30 text-white border border-white/10">
                {ar ? h.nameAr : h.name}
              </span>
            ))}
          </div>
        </div>

        {missingCapacity > 0 && (
          <div className="bg-[#5B2A2A]/20 border border-[#8B3A3A]/30 rounded-xl p-4 text-[#F4A3A3]">
            <p className="text-sm font-bold mb-1">{ar ? 'تنبيه نقص السعة!' : 'Capacity warning!'}</p>
            <p className="text-xs text-[#F4A3A3]/80 font-arabic">
              {ar ? `تحتاج إلى ${missingCapacity} جندي إضافي لتغطية جميع المسيرات.` : `You need ${missingCapacity} more soldiers to cover all marches.`}
            </p>
          </div>
        )}
      </div>

      <div className="bg-white/5 border border-white/10 rounded-xl p-6">
        <h3 className="font-bold text-white text-lg mb-4">{t('sendTime')}</h3>
        <p className="text-white/60 text-sm font-arabic">
          {ar
            ? 'أرسل جميع المسيرات في توقيت واحد لوصولها معاً إلى الفخ. قرب مدينتك من تجمع التحالف لتقليل وقت السفر وزيادة عدد الدورات خلال 30 دقيقة.'
            : 'Send all marches at the same time for unified arrival at the trap. Keep your city close to the alliance rally point to reduce travel time and increase march count within 30 minutes.'}
        </p>
      </div>
    </Layout>
  );
}

interface BearCardProps {
  title: string;
  value: number;
  subtitle: string;
  icon: string;
  warn?: boolean;
}

function BearCard({ title, value, subtitle, icon, warn }: BearCardProps) {
  return (
    <div className="bg-[#101722] border border-white/5 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">{icon}</span>
        <span className="text-[10px] font-bold text-[#929EAD] uppercase tracking-wider">{title}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className={`text-2xl font-bold font-mono ${warn ? 'text-red-400' : 'text-white'}`}>{value.toLocaleString()}</span>
      </div>
      <div className={`text-[11px] ${warn ? 'text-red-300/80' : 'text-[#929EAD]'} font-arabic mt-0.5`}>{subtitle}</div>
    </div>
  );
}
