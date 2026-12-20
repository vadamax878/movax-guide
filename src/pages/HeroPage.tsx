import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Coins,
  Compass,
  Crosshair,
  Layers,
  Shield,
  Sparkles,
  Swords,
  Users,
  XCircle,
  Zap,
} from 'lucide-react';
import { HEROES, HERO_BY_SLUG } from '../data/heroes';
import { RARITIES, TROOP_CLASSES, BATTLE_TYPES } from '../constants';
import type { Rarity, RatingEntry, TroopClass } from '../types';
import Layout from '../components/layout/Layout';
import GameImage from '../components/ui/GameImage';
import ArcticCard from '../components/ui/ArcticCard';
import ActionBadge, { type BadgeTone } from '../components/ui/ActionBadge';
import SectionHeading from '../components/ui/SectionHeading';
import TacticalBar from '../components/ui/TacticalBar';
import { HERO_PORTRAITS } from '../data/imageMap';
import { useLang } from '../i18n';

const CLASS_ROLE: Record<string, { ar: string; en: string }> = {
  infantry: { ar: 'المشاة خط الدفاع الأول: صحة عالية تمتص الضرر وتحمي الرماح والرماة خلفها. ضع هذا البطل في مقدمة المسيرة.', en: 'Infantry is the front line: high health absorbs damage and protects lancers and marksmen behind it. Put this hero at the front of the march.' },
  lancer: { ar: 'الرماح سريع وهجومه مضاد للرماة: استخدمه للهجوم السريع ومعاقبة الرماة، ولا تضعه في المقدمة ضد المشاة الثقيلة.', en: 'Lancers are fast anti-marksman attackers: use them for quick strikes against marksmen, not as a front line against heavy infantry.' },
  marksman: { ar: 'الرماة ضرر بعيد من الخلف: أبقهم محميين خلف المشاة، وفعّل مهاراتهم القتالية قبل المعارك المهمة.', en: 'Marksmen deal ranged damage from behind: keep them protected behind infantry and activate their combat skills before key battles.' },
};

const RARITY_TONE: Record<Rarity, BadgeTone> = {
  mythic: 'gold',
  epic: 'violet',
  rare: 'sky',
};

const CLASS_META: Record<TroopClass, { Icon: typeof Shield; tone: BadgeTone }> = {
  infantry: { Icon: Shield, tone: 'sky' },
  lancer: { Icon: Zap, tone: 'emerald' },
  marksman: { Icon: Crosshair, tone: 'amber' },
};

function scoreBarClass(score: number): string {
  if (score >= 90) return 'bg-gradient-to-l from-[#EED9A3] to-[#B8934A]';
  if (score >= 75) return 'bg-gradient-to-l from-[#9AE6F2] to-[#55C8D9]';
  if (score >= 55) return 'bg-gradient-to-l from-emerald-300 to-emerald-500';
  return 'bg-gradient-to-l from-slate-400 to-slate-600';
}

export default function HeroPage() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const Crumb = ar ? ChevronLeft : ChevronRight;
  const PrevIcon = ar ? ArrowRight : ArrowLeft;
  const NextIcon = ar ? ArrowLeft : ArrowRight;

  const { slug } = useParams();
  const hero = slug ? HERO_BY_SLUG.get(slug) : undefined;

  if (!hero) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center px-4">
          <ArcticCard variant="gold" className="p-10 md:p-14 text-center max-w-lg w-full">
            <h1 className="font-heading font-extrabold text-6xl gold-premium-text mb-3 tabular-nums">404</h1>
            <p className="text-[#93A5BD] text-sm md:text-base mb-7">
              {ar ? 'البطل الذي تبحث عنه غير مسجل في قاعدة البيانات.' : 'The hero you are looking for is not in the database.'}
            </p>
            <Link
              to="/heroes"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-[#B8934A] to-[#D6AE63] px-6 py-2.5 text-sm font-bold text-[#080E18] hover:brightness-105 transition-all"
            >
              {ar ? 'العودة لقائمة الأبطال' : 'Back to heroes'}
            </Link>
          </ArcticCard>
        </div>
      </Layout>
    );
  }

  const heroIndex = HEROES.findIndex((h) => h.slug === hero.slug);
  const prevHero = heroIndex > 0 ? HEROES[heroIndex - 1] : null;
  const nextHero = heroIndex >= 0 && heroIndex < HEROES.length - 1 ? HEROES[heroIndex + 1] : null;

  const rarity = RARITIES[hero.rarity]!;
  const troopClass = TROOP_CLASSES[hero.troopClass]!;
  const { Icon: ClassIcon, tone: classTone } = CLASS_META[hero.troopClass];
  const ratings: RatingEntry[] = hero.ratings;
  const sortedRatings = [...ratings].sort((a, b) => b.score - a.score);
  const strongUses = sortedRatings.filter((r) => r.score >= 85);
  const topScore = sortedRatings[0]?.score ?? null;

  const hasInvestment = Boolean(hero.investment);
  const hasStandout = Boolean(hero.standsOut);
  const hasFormations = Boolean(hero.formations && hero.formations.length > 0);
  const hasBestMarches = Boolean(hero.bestMarches && hero.bestMarches.length > 0);

  return (
    <Layout>
      {/* Breadcrumb + Prev/Next */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <nav className="flex items-center gap-1.5 text-xs text-[#7A8FA9]" aria-label={ar ? 'مسار التصفح' : 'Breadcrumb'}>
          <Link to="/" className="hover:text-[#F2F6FB] transition-colors">{ar ? 'الرئيسية' : 'Home'}</Link>
          <Crumb className="w-3.5 h-3.5 text-[#5D718C]" />
          <Link to="/heroes" className="hover:text-[#F2F6FB] transition-colors">{ar ? 'الأبطال' : 'Heroes'}</Link>
          <Crumb className="w-3.5 h-3.5 text-[#5D718C]" />
          <span className="text-[#EED9A3] font-semibold">{ar ? hero.nameAr : hero.name}</span>
        </nav>

        <div className="flex items-center gap-2">
          {prevHero && (
            <Link
              to={`/heroes/${prevHero.slug}`}
              className="inline-flex items-center gap-1 rounded-lg bg-[#0D1626] border border-white/[0.08] px-2.5 py-1 text-[11px] font-semibold text-[#93A5BD] hover:text-white hover:border-[#55C8D9]/35 transition-colors"
            >
              <PrevIcon className="w-3 h-3" />
              <span className="max-w-[100px] truncate">{ar ? prevHero.nameAr : prevHero.name}</span>
            </Link>
          )}
          {nextHero && (
            <Link
              to={`/heroes/${nextHero.slug}`}
              className="inline-flex items-center gap-1 rounded-lg bg-[#0D1626] border border-white/[0.08] px-2.5 py-1 text-[11px] font-semibold text-[#93A5BD] hover:text-white hover:border-[#55C8D9]/35 transition-colors"
            >
              <span className="max-w-[100px] truncate">{ar ? nextHero.nameAr : nextHero.name}</span>
              <NextIcon className="w-3 h-3" />
            </Link>
          )}
        </div>
      </div>

      {/* Tactical Hero Header */}
      <ArcticCard
        variant={hero.rarity === 'mythic' ? 'gold' : 'cyan'}
        hudCorners
        className="p-5 md:p-8 mb-6 relative overflow-hidden"
      >
        <div
          className="absolute -top-24 -end-20 w-80 h-80 rounded-full pointer-events-none"
          style={{ background: hero.rarity === 'mythic' ? 'radial-gradient(circle, rgba(214,174,99,0.16) 0%, transparent 68%)' : 'radial-gradient(circle, rgba(85,200,217,0.15) 0%, transparent 68%)' }}
          aria-hidden
        />

        <div className="relative grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-start">
          {/* Portrait */}
          <div className="md:col-span-4 lg:col-span-3">
            <div className="aspect-square w-full max-w-[260px] mx-auto md:mx-0 rounded-2xl overflow-hidden border border-white/15 bg-[#080E18] shadow-[0_24px_48px_-20px_rgba(0,0,0,0.9)]">
              <GameImage
                src={HERO_PORTRAITS[hero.slug]}
                alt={hero.name}
                eager
                className="w-full h-full object-cover object-top"
              />
            </div>

            <div className="mt-4 flex flex-wrap justify-center md:justify-start gap-2">
              <ActionBadge tone={RARITY_TONE[hero.rarity]}>
                {ar ? rarity.labelAr : rarity.label}
              </ActionBadge>
              <ActionBadge tone={classTone}>
                <ClassIcon className="w-3 h-3" />
                {ar ? troopClass.labelAr : troopClass.label}
              </ActionBadge>
              <Link to={`/generations/gen-${hero.generation}`}>
                <ActionBadge tone="cyan" className="hover:border-[#55C8D9]/60 transition-colors tabular-nums">
                  <Layers className="w-3 h-3" />
                  {ar ? `الجيل ${hero.generation}` : `Gen ${hero.generation}`}
                </ActionBadge>
              </Link>
            </div>
          </div>

          {/* Info & Quick Telemetry */}
          <div className="md:col-span-8 lg:col-span-9 text-start space-y-5">
            <div>
              <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#55C8D9] mb-1">
                {ar ? 'ملف بطل تكتيكي' : 'Hero Tactical Dossier'}
              </p>
              <h1 className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight">
                {ar ? hero.nameAr : hero.name}
              </h1>
              <p className="mt-1 text-lg md:text-xl font-bold text-[#EED9A3]">
                <span dir={ar ? 'ltr' : 'rtl'}>{ar ? hero.name : hero.nameAr}</span>
              </p>
            </div>

            {/* Compact Telemetry Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="rounded-xl bg-[#070C16]/80 border border-white/[0.07] px-3.5 py-2.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#7A8FA9]">{ar ? 'الجيل' : 'Generation'}</p>
                <p className="mt-0.5 font-heading font-bold text-lg text-[#F2F6FB] tabular-nums">Gen {hero.generation}</p>
              </div>
              <div className="rounded-xl bg-[#070C16]/80 border border-white/[0.07] px-3.5 py-2.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#7A8FA9]">{ar ? 'المهارات' : 'Skills'}</p>
                <p className="mt-0.5 font-heading font-bold text-lg text-[#9AE6F2] tabular-nums">{hero.skills.length}</p>
              </div>
              <div className="rounded-xl bg-[#070C16]/80 border border-white/[0.07] px-3.5 py-2.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#7A8FA9]">{ar ? 'التقييمات' : 'Ratings'}</p>
                <p className="mt-0.5 font-heading font-bold text-lg text-[#F2F6FB] tabular-nums">{ratings.length}</p>
              </div>
              <div className="rounded-xl bg-[#070C16]/80 border border-white/[0.07] px-3.5 py-2.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#7A8FA9]">{ar ? 'أعلى تقييم' : 'Peak Score'}</p>
                <p className="mt-0.5 font-heading font-bold text-lg text-[#EED9A3] tabular-nums">{topScore != null ? `${topScore}/100` : '—'}</p>
              </div>
            </div>

            {/* Acquisition */}
            <div className="pt-4 border-t border-white/[0.08]">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#D6AE63] mb-2.5">
                {ar ? 'طريقة الحصول' : 'How to obtain'}
              </h2>
              {hero.howToGet.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {hero.howToGet.map((source, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.04] border border-white/[0.09] px-3 py-1.5 text-xs font-medium text-[#DCE8F5]"
                    >
                      <Compass className="w-3.5 h-3.5 text-[#55C8D9]" />
                      {source}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs italic text-[#7A8FA9]">
                  {ar ? 'لا تتوفر بيانات موثقة عن طريقة الحصول.' : 'No documented acquisition data available.'}
                </p>
              )}
            </div>

            {/* Quick Section Jump Pills */}
            <div className="flex flex-wrap gap-2 pt-1">
              {[
                { href: '#skills', ar: 'المهارات', en: 'Skills' },
                { href: '#ratings', ar: 'التقييمات', en: 'Ratings' },
                { href: '#gear', ar: 'السلاح الحصري', en: 'Exclusive Gear' },
                { href: '#marches', ar: 'المسيرات', en: 'Marches' },
                ...(hasInvestment ? [{ href: '#investment', ar: 'الاستثمار', en: 'Investment' }] : []),
              ].map((j) => (
                <a
                  key={j.href}
                  href={j.href}
                  className="rounded-lg bg-[#0D1626] border border-white/[0.07] px-2.5 py-1 text-[11px] font-semibold text-[#93A5BD] hover:text-[#9AE6F2] hover:border-[#55C8D9]/35 transition-colors"
                >
                  {ar ? j.ar : j.en}
                </a>
              ))}
            </div>
          </div>
        </div>
      </ArcticCard>

      {/* Role & Strongest Uses */}
      <ArcticCard className="p-5 md:p-6 mb-6">
        <div className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#55C8D9] mb-2">
          <Swords className="w-3.5 h-3.5" />
          {ar ? 'كيف تستخدم هذا البطل عمليًا' : 'Practical Role & Usage'}
        </div>
        <p className="text-sm leading-7 text-[#C8D5E6] mb-4">
          {ar ? CLASS_ROLE[hero.troopClass].ar : CLASS_ROLE[hero.troopClass].en}
        </p>

        {strongUses.length > 0 && (
          <div className="pt-3 border-t border-white/[0.06]">
            <p className="text-[11px] font-bold text-[#93A5BD] mb-2.5">
              {ar ? 'أقوى استخداماته (تقييم 85 فأعلى من بيانات الموقع)' : 'Strongest uses (score 85+ from site data)'}
            </p>
            <div className="flex flex-wrap gap-2">
              {strongUses.map((r) => (
                <ActionBadge key={r.battleType} tone="gold" className="py-1 px-3 text-xs tabular-nums">
                  <Award className="w-3 h-3" />
                  {ar ? BATTLE_TYPES[r.battleType]?.labelAr : BATTLE_TYPES[r.battleType]?.label} · {r.score}
                </ActionBadge>
              ))}
            </div>
          </div>
        )}
        <p className="mt-4 text-[10.5px] text-[#6D829E]">
          {ar ? 'شرح الدور نصيحة لعب مجتمعية؛ التقييمات والمهارات من بيانات الموقع الموثقة.' : 'The role text is community gameplay advice; ratings and skills here are from documented site data.'}
        </p>
      </ArcticCard>

      {/* Investment & Standout (rendered ONLY when present in heroes.ts) */}
      {(hasInvestment || hasStandout) && (
        <section id="investment" className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5 mb-6">
          {hero.investment && (
            <ArcticCard className="p-5 md:p-6">
              <SectionHeading
                kicker={ar ? 'تقييم البناء' : 'Investment Analysis'}
                title={ar ? 'هل يستحق الاستثمار؟' : 'Worth Investing?'}
              />
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
                {[
                  { label: ar ? 'الاقتناء' : 'Get', ok: hero.investment.worthGetting },
                  { label: ar ? 'النجوم' : 'Stars', ok: hero.investment.worthStars },
                  { label: ar ? 'الشظايا' : 'Shards', ok: hero.investment.worthShards },
                  { label: ar ? 'العتاد' : 'Gear', ok: hero.investment.worthGear },
                  { label: ar ? 'مناسب لـ F2P' : 'F2P Friendly', ok: hero.investment.f2pFriendly },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`rounded-xl border px-3 py-2 flex items-center gap-2 text-xs font-semibold ${
                      item.ok
                        ? 'bg-emerald-500/10 border-emerald-400/25 text-emerald-200'
                        : 'bg-white/[0.03] border-white/[0.08] text-[#8195B0]'
                    }`}
                  >
                    {item.ok ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> : <XCircle className="w-3.5 h-3.5 text-[#5D718C] shrink-0" />}
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs leading-6 text-[#B6C5D8] mb-3">
                {ar ? hero.investment.explanationAr : hero.investment.explanation}
              </p>
              <div className="flex flex-wrap gap-2 text-[11px]">
                <ActionBadge tone="cyan">
                  {ar ? 'الحد الأدنى:' : 'Min:'} {hero.investment.minInvestment}
                </ActionBadge>
                <ActionBadge tone={hero.investment.timeline === 'long-term' ? 'gold' : 'slate'}>
                  {hero.investment.timeline === 'long-term'
                    ? (ar ? 'طويل المدى' : 'Long-term')
                    : (ar ? 'مؤقت' : 'Temporary')}
                </ActionBadge>
              </div>
            </ArcticCard>
          )}

          {hero.standsOut && (
            <ArcticCard className="p-5 md:p-6">
              <SectionHeading
                kicker={ar ? 'نقاط التميز' : 'Standout Summary'}
                title={ar ? 'أبرز ما يميّز البطل' : 'What Makes This Hero Stand Out'}
              />
              <div className="space-y-3 text-xs leading-6">
                <div className="rounded-xl bg-[#070C16]/75 border border-white/[0.06] p-3.5">
                  <p className="text-[10.5px] font-bold text-[#EED9A3] mb-1">{ar ? 'أقوى نقطة' : 'Strongest Point'}</p>
                  <p className="text-[#DCE8F5]">{ar ? hero.standsOut.strongestPointAr : hero.standsOut.strongestPoint}</p>
                </div>
                <div className="rounded-xl bg-[#070C16]/75 border border-white/[0.06] p-3.5">
                  <p className="text-[10.5px] font-bold text-[#55C8D9] mb-1">{ar ? 'المهارة المفتاحية' : 'Key Skill'}</p>
                  <p className="text-[#DCE8F5]">{ar ? hero.standsOut.keySkillAr : hero.standsOut.keySkill}</p>
                </div>
                {(hero.standsOut.goodToDevelopWhenAr || hero.standsOut.replaceWhenAr) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {hero.standsOut.goodToDevelopWhenAr && (
                      <div className="rounded-xl bg-white/[0.025] border border-white/[0.06] p-3">
                        <p className="text-[10px] font-bold text-emerald-300 mb-1">{ar ? 'متى تطوّره؟' : 'Develop When'}</p>
                        <p className="text-[#B6C5D8] text-[11.5px] leading-5">{ar ? hero.standsOut.goodToDevelopWhenAr : hero.standsOut.goodToDevelopWhen}</p>
                      </div>
                    )}
                    {hero.standsOut.replaceWhenAr && (
                      <div className="rounded-xl bg-white/[0.025] border border-white/[0.06] p-3">
                        <p className="text-[10px] font-bold text-amber-300 mb-1">{ar ? 'متى تستبدله؟' : 'Replace When'}</p>
                        <p className="text-[#B6C5D8] text-[11.5px] leading-5">{ar ? hero.standsOut.replaceWhenAr : hero.standsOut.replaceWhen}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </ArcticCard>
          )}
        </section>
      )}

      {/* Skills Arsenal */}
      <section id="skills" className="mb-6 scroll-mt-20">
        <SectionHeading
          kicker={ar ? 'الترسانة القتالية' : 'Skill Arsenal'}
          title={ar ? `المهارات (${hero.skills.length})` : `Skills (${hero.skills.length})`}
        />
        {hero.skills.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {hero.skills.map((skill, i) => (
              <ArcticCard key={i} className="p-5 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-heading font-bold text-base text-[#F2F6FB]">
                      {ar ? skill.nameAr : skill.name}
                    </h3>
                    <p className="text-xs font-semibold text-[#EED9A3] mt-0.5" dir="ltr">
                      {ar ? skill.name : skill.nameAr}
                    </p>
                  </div>
                  <ActionBadge tone={skill.type === 'active' ? 'gold' : skill.type === 'expedition' ? 'cyan' : 'slate'}>
                    {skill.type === 'active' ? (ar ? 'نشطة' : 'Active') : skill.type === 'passive' ? (ar ? 'سلبية' : 'Passive') : (ar ? 'بعثة' : 'Expedition')}
                  </ActionBadge>
                </div>

                <p className="text-xs md:text-[13px] leading-6 text-[#C8D5E6]">
                  {ar ? skill.descriptionAr : skill.description}
                </p>
                <p className="text-[11px] leading-5 text-[#6D829E]" dir={ar ? 'ltr' : 'rtl'}>
                  {ar ? skill.description : skill.descriptionAr}
                </p>

                {skill.levelValues && skill.levelValues.length > 0 && (
                  <div className="pt-2 border-t border-white/[0.06]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#7A8FA9] mb-1.5">
                      {ar ? 'قيم المستويات' : 'Level values'}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {skill.levelValues.map((lv, j) => (
                        <span
                          key={j}
                          dir="ltr"
                          className="rounded-lg bg-[#070C16] border border-[#55C8D9]/25 px-2 py-0.5 text-[11px] font-bold text-[#9AE6F2] tabular-nums"
                        >
                          L{j + 1}: {lv}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {(skill.category || skill.role || skill.practicalImportance || skill.source || skill.verificationStatus) && (
                  <div className="pt-2 border-t border-white/[0.05] space-y-1 text-[10.5px] text-[#7A8FA9]">
                    <div className="flex flex-wrap gap-x-3 gap-y-1">
                      {skill.category && <span>{ar ? 'الفئة:' : 'Category:'} <strong className="text-[#B6C5D8]">{skill.category}</strong></span>}
                      {skill.role && <span>{ar ? 'الدور:' : 'Role:'} <strong className="text-[#B6C5D8]">{skill.role}</strong></span>}
                      {skill.verificationStatus && <span>{ar ? 'حالة التحقق:' : 'Verification:'} <strong className="text-[#55C8D9]">{skill.verificationStatus}</strong></span>}
                    </div>
                    {skill.practicalImportance && <p>{ar ? 'الأهمية العملية:' : 'Practical importance:'} {skill.practicalImportance}</p>}
                    {skill.source && <p>{ar ? 'المصدر:' : 'Source:'} {skill.source}</p>}
                  </div>
                )}
              </ArcticCard>
            ))}
          </div>
        ) : (
          <ArcticCard variant="subtle" className="p-8 text-center">
            <p className="text-sm text-[#8195B0]">
              {ar ? 'لا تتوفر بيانات مهارات موثقة لهذا البطل من المصدر المرجعي.' : 'No documented skill data for this hero from the reference source.'}
            </p>
          </ArcticCard>
        )}
      </section>

      {/* Ratings Telemetry */}
      <section id="ratings" className="mb-6 scroll-mt-20">
        <SectionHeading
          kicker={ar ? 'مؤشرات الأداء' : 'Performance Telemetry'}
          title={ar ? 'التقييمات (0–100)' : 'Ratings (0–100)'}
          subtitle={ar ? 'القيم مستمدة من بيانات المشروع الموثقة فقط' : 'Values from documented site data only'}
        />
        {sortedRatings.length > 0 ? (
          <ArcticCard className="p-5 md:p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
              {sortedRatings.map((r) => {
                const bt = BATTLE_TYPES[r.battleType];
                return (
                  <div key={r.battleType} className="space-y-1">
                    <TacticalBar
                      label={bt ? (ar ? bt.labelAr : bt.label) : r.battleType}
                      value={r.score}
                      max={100}
                      colorClass={scoreBarClass(r.score)}
                      meta={r.luckLevel ? (ar ? (r.luckLevel === 'solid' ? 'ثابت' : 'حظ') : (r.luckLevel === 'solid' ? 'solid' : 'luck')) : undefined}
                    />
                    {r.usefulUntilGen && (
                      <p className="text-[10.5px] text-[#6D829E] inline-flex items-center gap-1">
                        <BarChart3 className="w-3 h-3" />
                        {ar ? `مفيد حتى الجيل ${r.usefulUntilGen}` : `Useful until Gen ${r.usefulUntilGen}`}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </ArcticCard>
        ) : (
          <ArcticCard variant="subtle" className="p-8 text-center">
            <p className="text-sm text-[#8195B0]">
              {ar ? 'لا تتوفر تقييمات رقمية موثقة لهذا البطل.' : 'No documented numeric ratings for this hero.'}
            </p>
          </ArcticCard>
        )}
      </section>

      {/* Exclusive Gear & Marches */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5 mb-6">
        <section id="gear" className="scroll-mt-20">
          <SectionHeading
            kicker={ar ? 'العتاد الخاص' : 'Signature Weapon'}
            title={ar ? 'السلاح الحصري (Exclusive Gear)' : 'Exclusive Gear'}
          />
          <ArcticCard variant="gold" className="p-5 h-[calc(100%-3rem)] flex flex-col justify-between gap-3">
            <div>
              {hero.exclusiveGear.name && (
                <h3 className="font-heading font-bold text-base text-[#EED9A3] mb-2">
                  {ar ? (hero.exclusiveGear.nameAr || hero.exclusiveGear.name) : hero.exclusiveGear.name}
                </h3>
              )}
              <p className="text-xs md:text-sm leading-6 text-[#DCE8F5]">
                {(ar ? hero.exclusiveGear.descriptionAr : hero.exclusiveGear.description) ||
                  hero.exclusiveGear.description ||
                  hero.exclusiveGear.descriptionAr ||
                  (ar ? 'لا تتوفر بيانات موثقة عن السلاح الحصري.' : 'No documented exclusive-gear data.')}
              </p>
            </div>
            <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between gap-2 text-xs">
              <span className="text-[#8195B0]">{ar ? 'تقييم الأهمية' : 'Priority'}</span>
              <ActionBadge tone="gold">{hero.exclusiveGear.worth || (ar ? 'غير موثق' : 'Not documented')}</ActionBadge>
            </div>
          </ArcticCard>
        </section>

        <section id="marches" className="scroll-mt-20">
          <SectionHeading
            kicker={ar ? 'تنسيق الفريق' : 'Squad Synergy'}
            title={ar ? 'أفضل المسيرات (Best Marches)' : 'Best Marches'}
          />
          <ArcticCard className="p-5 h-[calc(100%-3rem)]">
            {hasBestMarches ? (
              <ul className="space-y-2.5 text-xs md:text-sm text-[#C8D5E6]">
                {(hero.bestMarches ?? []).map((m, i) => (
                  <li key={i} className="flex items-start gap-2.5 rounded-xl bg-[#070C16]/70 border border-white/[0.05] p-3">
                    <Sparkles className="w-4 h-4 text-[#55C8D9] shrink-0 mt-0.5" />
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[#8195B0] text-center py-6">
                {ar ? 'لا تتوفر بيانات عن أفضل المسيرات لهذا البطل.' : 'No best-march data for this hero.'}
              </p>
            )}
          </ArcticCard>
        </section>
      </div>

      {/* Documented Formations (when present) */}
      {hasFormations && (
        <section className="mb-6">
          <SectionHeading
            kicker={ar ? 'التشكيلات الموثقة' : 'Documented Formations'}
            title={ar ? 'تشكيلات مقترحة من البيانات' : 'Suggested Formations'}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {hero.formations!.map((f, idx) => (
              <ArcticCard key={idx} className="p-5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <ActionBadge tone="cyan">
                    <Users className="w-3 h-3" />
                    {ar ? BATTLE_TYPES[f.battleType]?.labelAr : BATTLE_TYPES[f.battleType]?.label}
                  </ActionBadge>
                  <span className="text-[11px] font-bold text-[#EED9A3] tabular-nums" dir="ltr">
                    {f.troopMix.infantry}/{f.troopMix.lancer}/{f.troopMix.marksman}%
                  </span>
                </div>
                <p className="text-xs leading-6 text-[#DCE8F5]">{ar ? f.descriptionAr : f.description}</p>
                <p className="text-[11px] text-[#8195B0]">
                  {ar ? 'القائد:' : 'Leader:'} <strong className="text-white">{f.leader}</strong> · {ar ? 'الأعضاء:' : 'Members:'} {f.members.join(' · ')}
                </p>
              </ArcticCard>
            ))}
          </div>
        </section>
      )}

      {/* Economic Tips */}
      {hero.economicTips && (
        <ArcticCard className="p-5 md:p-6 mb-6 border-emerald-400/25">
          <div className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.12em] text-emerald-300 mb-3">
            <Coins className="w-3.5 h-3.5" />
            {ar ? 'نصائح الاقتصاد والجمع' : 'Economy & gathering tips'}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs md:text-sm text-[#DCE8F5]">
            <div className="rounded-xl bg-emerald-500/[0.06] border border-emerald-400/15 p-3.5">
              <p className="text-[10.5px] font-bold text-emerald-300 mb-1">{ar ? 'أولوية التطوير' : 'Upgrade priority'}</p>
              <p>{hero.economicTips.priority}</p>
            </div>
            <div className="rounded-xl bg-emerald-500/[0.06] border border-emerald-400/15 p-3.5">
              <p className="text-[10.5px] font-bold text-emerald-300 mb-1">{ar ? 'قيادة المسيرة' : 'March role'}</p>
              <p>{hero.economicTips.march}</p>
            </div>
          </div>
        </ArcticCard>
      )}

      <p className="text-[10.5px] text-[#6D829E] uppercase tracking-wider">
        {ar ? 'لا توجد تقييمات أو تشكيلات غير موثقة.' : 'No undocumented ratings or formations.'}
      </p>
    </Layout>
  );
}
