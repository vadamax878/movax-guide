// MOVAX GUIDE — Hero Comparison by Usage.
// Free, local-only tool. Compares heroes by battle-type ratings, skills, stars,
// exclusive gear, and investment worth. No API dependency.

import { useMemo, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { HEROES } from '../data/heroes';
import { HERO_PORTRAITS } from '../data/imageMap';
import GameImage from '../components/ui/GameImage';
import { useLang } from '../i18n';
import Layout from '../components/layout/Layout';

const USAGE_STORAGE_KEY = 'movax-usage-comparison';

type UsageType =
  | 'rally_lead'
  | 'rally_join'
  | 'field_march'
  | 'garrison_lead'
  | 'garrison_join'
  | 'bear_leader'
  | 'bear_join'
  | 'exploration'
  | 'arena_attack';

const USAGE_LABELS: Record<UsageType, { label: string; labelAr: string }> = {
  rally_lead: { label: 'Rally Lead', labelAr: 'قيادة الهجوم الجماعي' },
  rally_join: { label: 'Rally Join', labelAr: 'انضمام للهجوم الجماعي' },
  field_march: { label: 'Field March', labelAr: 'مسيرة الميدان' },
  garrison_lead: { label: 'Garrison Lead', labelAr: 'قيادة الحامية' },
  garrison_join: { label: 'Garrison Join', labelAr: 'انضمام للحامية' },
  bear_leader: { label: 'Bear Leader', labelAr: 'قائد صيد الدببة' },
  bear_join: { label: 'Bear Join', labelAr: 'انضمام لصيد الدببة' },
  exploration: { label: 'Exploration', labelAr: 'الاستكشاف' },
  arena_attack: { label: 'Arena Attack', labelAr: 'هجوم الساحة' },
};

export default function HeroUsageComparison() {
  const { lang, t } = useLang();
  const ar = lang === 'ar';

  const [usage, setUsage] = useState<UsageType>('rally_lead');
  const [selected, setSelected] = useState<string[]>([]);

  const heroBySlug = useMemo(() => new Map(HEROES.map(h => [h.slug, h])), []);

  const ratedHeroes = useMemo(() => {
    return HEROES.filter(h => {
      const r = h.ratings.find(x => x.battleType === usage);
      return r && r.score > 0;
    }).sort((a, b) => {
      const ra = a.ratings.find(x => x.battleType === usage)!.score;
      const rb = b.ratings.find(x => x.battleType === usage)!.score;
      return rb - ra;
    });
  }, [usage]);

  const isSelected = (slug: string) => selected.includes(slug);

  const toggleHero = useCallback((slug: string) => {
    setSelected(prev => (prev.includes(slug) ? prev.filter(s => s !== slug) : [...prev, slug]));
  }, []);

  const clearSelection = useCallback(() => setSelected([]), []);

  const compareData = useMemo(() => {
    return selected.map(slug => {
      const h = heroBySlug.get(slug);
      if (!h) return null;
      const rating = h.ratings.find(r => r.battleType === usage);
      const allRatings = h.ratings.map(r => ({ type: r.battleType, score: r.score }));
      return {
        hero: h,
        rating: rating?.score ?? 0,
        allRatings,
      };
    }).filter(Boolean);
  }, [selected, heroBySlug, usage]);

  const bestFor = useMemo(() => {
    const categories: Array<{ key: string; label: string; labelAr: string; slug: string | null; score: number }> = [
      { key: 'rally_lead', label: t('bestForRallyLead'), labelAr: t('bestForRallyLead'), slug: null, score: 0 },
      { key: 'rally_join', label: t('bestForRallyJoin'), labelAr: t('bestForRallyJoin'), slug: null, score: 0 },
      { key: 'field_march', label: t('bestForAttack'), labelAr: t('bestForAttack'), slug: null, score: 0 },
      { key: 'garrison_lead', label: t('bestForDefense'), labelAr: t('bestForDefense'), slug: null, score: 0 },
      { key: 'exploration', label: t('bestForF2P'), labelAr: t('bestForF2P'), slug: null, score: 0 },
    ];

    for (const h of HEROES) {
      for (const cat of categories) {
        const r = h.ratings.find(x => x.battleType === cat.key);
        if (r && r.score > cat.score) {
          cat.slug = h.slug;
          cat.score = r.score;
        }
      }
    }
    return categories;
  }, []);

  const worthInvesting = useMemo(() => {
    return compareData.map(d => {
      if (!d) return null;
      const rating = d.rating;
      let worth: string;
      let reason: string;
      if (rating >= 95) {
        worth = ar ? 'ممتاز' : 'Excellent';
        reason = ar ? 'أحد الأفضل لهذا الاستخدام، يستحق الاستثمار الكامل.' : 'One of the best for this usage, worth full investment.';
      } else if (rating >= 80) {
        worth = ar ? 'جيد جداً' : 'Very Good';
        reason = ar ? 'خيار قوي، يستحق التطوير إذا كان البطل متاحاً.' : 'Strong choice, worth developing if hero is available.';
      } else if (rating >= 60) {
        worth = ar ? 'مقبول' : 'Fair';
        reason = ar ? 'خيار متوسط، استخدمه كحل مؤقت حتى الحصول على بديل أفضل.' : 'Average option, use as temporary until better alternative.';
      } else {
        worth = ar ? 'غير موصى به' : 'Not Recommended';
        reason = ar ? 'لا يستحق الاستثمار، ابحث عن بديل أفضل.' : 'Not worth investing, look for a better alternative.';
      }
      return { ...d, worth, reason };
    });
  }, [compareData, ar]);

  const betterAlternative = useMemo(() => {
    return compareData.map(d => {
      if (!d) return null;
      const h = d.hero;
      const better = ratedHeroes.find(rh => rh.slug !== h.slug && rh.ratings.find(x => x.battleType === usage)!.score > d.rating);
      return { hero: h, better: better ?? null };
    });
  }, [compareData, ratedHeroes, usage]);

  const loadSelection = useCallback(() => {
    try {
      const raw = localStorage.getItem(USAGE_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as string[];
      if (Array.isArray(parsed)) setSelected(parsed);
    } catch { /* ignore */ }
  }, []);

  const saveSelection = useCallback(() => {
    try {
      localStorage.setItem(USAGE_STORAGE_KEY, JSON.stringify(selected));
    } catch { /* ignore */ }
  }, [selected]);

  return (
    <Layout>
      <nav className="container mx-auto px-4 md:px-8 mb-6 flex items-center gap-1 text-white/40 text-xs sm:text-sm font-arabic">
        <Link to="/" className="hover:text-white transition-colors">{ar ? 'الرئيسية' : 'Home'}</Link>
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" />
        </svg>
        <span className="text-amber-500 font-medium">{t('usageComparison')}</span>
      </nav>

      <section className="mb-8">
        <h1 className="font-heading font-bold text-3xl md:text-4xl gold-text mb-2 tracking-tight">
          {t('usageComparison')}
        </h1>
        <p className="text-white/50 text-sm font-arabic">
          {ar
            ? 'قارن الأبطال حسب نوع الاستخدام. اختر الأبطال، ثم شاهد التقييمات والمهارات والعتاد الحصري والاستحقاق للاستثمار.'
            : 'Compare heroes by usage type. Select heroes, then view ratings, skills, exclusive gear, and investment worth.'}
        </p>
      </section>

      <div className="glass-3d p-6 md:p-8 rounded-[24px] mb-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-[11px] font-bold text-amber-400 uppercase tracking-wider mb-2 block">{t('compareByUsage')}</label>
            <div className="flex flex-wrap gap-2">
              {Object.entries(USAGE_LABELS).map(([key, lbl]) => (
                <button
                  key={key}
                  onClick={() => setUsage(key as UsageType)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${usage === key ? 'gold-bg text-black' : 'border border-white/10 bg-white/5 text-white/60 hover:text-white hover:border-white/30'}`}
                >
                  {ar ? lbl.labelAr : lbl.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-end">
            <div className="flex gap-2">
              <button
                onClick={saveSelection}
                className="px-3 py-2 rounded-lg text-xs font-bold border border-white/10 bg-white/5 text-white/60 hover:text-white hover:border-white/30"
              >
                {ar ? 'حفظ التحديد' : 'Save Selection'}
              </button>
              <button
                onClick={loadSelection}
                className="px-3 py-2 rounded-lg text-xs font-bold border border-white/10 bg-white/5 text-white/60 hover:text-white hover:border-white/30"
              >
                {ar ? 'تحميل التحديد' : 'Load Selection'}
              </button>
              <button
                onClick={clearSelection}
                className="px-3 py-2 rounded-lg text-xs font-bold text-red-400/60 hover:text-red-400 border border-red-400/20 bg-red-400/5"
              >
                {ar ? 'مسح' : 'Clear'}
              </button>
            </div>
          </div>
          <div className="flex items-end">
            <span className={`text-xs font-bold ${selected.length > 0 ? 'text-[#D6AE63]' : 'text-white/50'}`}>
              {selected.length} {ar ? 'محدد' : 'selected'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {ratedHeroes.slice(0, 12).map(h => {
            const r = h.ratings.find(x => x.battleType === usage);
            const sel = isSelected(h.slug);
            return (
              <button
                key={h.slug}
                onClick={() => toggleHero(h.slug)}
                className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${sel
                  ? 'gold-bg text-black border-gold-500'
                  : 'border-white/10 bg-white/5 text-white/60 hover:text-white hover:border-white/30 hover:bg-white/10'}`}
              >
                <GameImage src={HERO_PORTRAITS[h.slug]} alt={h.name} className="w-12 h-12 rounded-lg object-cover mb-1" />
                <span className="text-xs font-bold truncate w-full text-center">{ar ? h.nameAr : h.name}</span>
                <span className={`text-[10px] ${sel ? 'text-black font-bold' : 'text-white/50'}`}>{r?.score ?? 0}</span>
              </button>
            );
          })}
          {ratedHeroes.length === 0 && (
            <div className="col-span-3 py-8 text-center text-white/40 text-sm">{ar ? 'لا توجد بيانات لهذا النوع من الاستخدام' : 'No data for this usage type'}</div>
          )}
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
          <h3 className="font-bold text-white text-lg mb-3">{t('skillImpact')}</h3>
          <p className="text-[#929EAD] text-sm font-arabic mb-3">
            {ar ? 'اختر أبطالاً لرؤية تأثير المهارات والنجوم والعتاد الحصري لكل استخدام.' : 'Select heroes to see skill, star, and exclusive gear impact per usage.'}
          </p>
          {compareData.length === 0 ? (
            <p className="text-[#929EAD] text-sm text-center py-4">{ar ? 'لا يوجد أبطال مختارة للمقارنة' : 'No heroes selected for comparison'}</p>
          ) : (
            <div className="space-y-3">
              {compareData.map(d => {
                if (!d) return null;
                const h = d.hero;
                const gear = h.exclusiveGear;
                return (
                  <div key={h.slug} className="bg-[#101722] border border-white/5 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <GameImage src={HERO_PORTRAITS[h.slug]} alt={h.name} className="w-8 h-8 rounded-lg object-cover" />
                        <span className="font-bold text-white truncate w-32">{ar ? h.nameAr : h.name}</span>
                      </div>
                      <span className="text-xs font-bold text-[#D6AE63]">{d.rating}</span>
                    </div>
                    <div className="text-xs text-[#B9C4D1] space-y-1 font-arabic">
                      <div className="flex justify-between">
                        <span>{t('starImpact')}</span>
                        <span className="text-white">{h.rarity === 'mythic' ? '5★' : h.rarity === 'epic' ? '4★' : '3★'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{t('exclusiveGear')}</span>
                        <span className={`text-white ${gear.worth === 'ضروري' ? 'text-[#4ADE80]' : gear.worth === 'اختياري' ? 'text-[#F4A3A3]' : 'text-[#929EAD]'}`}>
                          {gear.name || ar ? 'غير متوفر' : 'Not available'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-[#1A3B1A]/20 border border-[#4A7C4A]/30 rounded-xl p-4">
          <h3 className="font-bold text-[#4ADE80] text-lg mb-3">{t('worthInvesting')}</h3>
          <div className="space-y-2">
            {worthInvesting.map(d => {
              if (!d) return null;
              const h = d.hero;
              const worthColor = d.worth === (ar ? 'ممتاز' : 'Excellent') ? 'text-[#4ADE80]' : d.worth === (ar ? 'جيد جداً' : 'Very Good') ? 'text-[#F4A3A3]' : d.worth === (ar ? 'مقبول' : 'Fair') ? 'text-[#EAD9A8]' : 'text-[#F4A3A3]/60';
              return (
                <div key={h.slug} className="flex items-center justify-between gap-3 bg-[#101722] border border-white/5 rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <GameImage src={HERO_PORTRAITS[h.slug]} alt={h.name} className="w-7 h-7 rounded-lg object-cover" />
                    <span className="text-xs font-bold truncate w-32">{ar ? h.nameAr : h.name}</span>
                  </div>
                  <div className="text-right">
                    <div className={`text-xs font-bold ${worthColor}`}>{d.worth}</div>
                    <div className="text-[10px] text-[#929EAD] font-arabic">{d.rating}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-[#1A3B1A]/20 border border-[#4A7C4A]/30 rounded-xl p-4">
          <h3 className="font-bold text-[#4ADE80] text-lg mb-3">{t('betterAlternative')}</h3>
          <div className="space-y-2">
            {betterAlternative.map(d => {
              if (!d || !d.better) return null;
              const h = d.hero;
              const bh = d.better;
              return (
                <div key={h.slug} className="flex items-center justify-between gap-3 bg-[#101722] border border-white/5 rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <GameImage src={HERO_PORTRAITS[h.slug]} alt={h.name} className="w-7 h-7 rounded-lg object-cover" />
                    <span className="text-xs font-bold truncate w-32 text-white/60">{ar ? h.nameAr : h.name}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-[#4ADE80]">{ar ? 'بديل أفضل' : 'Better alternative'}</div>
                    <div className="text-[10px] text-[#929EAD] font-arabic">{ar ? bh.nameAr : bh.name} ({bh.ratings.find(x => x.battleType === usage)!.score})</div>
                  </div>
                </div>
              );
            }).filter(Boolean)}
          </div>
        </div>

        <div className="bg-[#151F2D]/40 border border-white/5 rounded-xl p-4">
          <h3 className="font-bold text-white text-lg mb-3">{t('bestForRallyLead')} / {t('bestForF2P')}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {bestFor.map(cat => (
              <div key={cat.key} className="bg-[#101722] border border-white/5 rounded-lg p-3">
                <div className="text-[10px] font-bold text-[#929EAD] uppercase tracking-wider mb-1">{cat.label}</div>
                <div className="flex items-center gap-2">
                  {cat.slug ? (
                    <>
                      <GameImage src={HERO_PORTRAITS[cat.slug]} alt={cat.slug} className="w-8 h-8 rounded-lg object-cover" />
                      <span className="text-xs font-bold text-white truncate w-24">{heroBySlug.get(cat.slug) ? (ar ? heroBySlug.get(cat.slug)!.nameAr : heroBySlug.get(cat.slug)!.name) : cat.slug}</span>
                    </>
                  ) : (
                    <span className="text-[10px] text-white/40">{ar ? 'لا يوجد' : 'None'}</span>
                  )}
                </div>
                <div className="text-[10px] text-[#D6AE63] font-mono mt-0.5">{cat.score}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
          <h3 className="font-bold text-white text-lg mb-3">{t('changesByGeneration')}</h3>
          <p className="text-white/60 text-sm font-arabic">
            {ar
              ? 'عند الوصول إلى جيل جديد، تتغير تقييمات الأبطال القديمة عادةً. الأبطال من الجيل 1 مثل جيرونيمو وناتاليا ومולי يبقون أقوياء في المراحل المبكرة، لكن الأبطال من الأجيال المتقدمة يقدمون تقييمات أعلى في الاستكشاف والمسيرات الميدانية. راجع صفحة الأجيال للتفاصيل.'
              : 'When you reach a new generation, older hero ratings usually change. Gen 1 heroes like Jeronimo, Natalia, and Molly remain strong in early game, but advanced generation heroes offer higher ratings in exploration and field marches. Check the generations page for details.'}
          </p>
        </div>
      </div>
    </Layout>
  );
}
