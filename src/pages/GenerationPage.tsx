import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Coins,
  HelpCircle,
  Layers,
  Shield,
  Sparkles,
  Swords,
} from 'lucide-react';
import { HEROES_BY_GEN } from '../data/heroes';
import { GENERATIONS, GENERATION_BY_ID } from '../data/generations';
import { BATTLE_TYPES } from '../constants';
import { Hero, BattleType } from '../types';
import HeroCard from '../components/heroes/HeroCard';
import Layout from '../components/layout/Layout';
import ArcticCard from '../components/ui/ArcticCard';
import ActionBadge from '../components/ui/ActionBadge';
import SectionHeading from '../components/ui/SectionHeading';
import { useLang } from '../i18n';

const GEN_HERO_NOTES: Record<number, Record<string, { role: string; bestUse: string; tip: string }>> = {
  1: {
    jeronimo: {
      role: 'أقوى بطل شامل',
      bestUse: 'المعارك الميدانية، هجوم الساحة، قيادة صيد الدب',
      tip: 'بنيّه أولاً، فهو يتصدر معظم أنواع المعارك في الجيل الأول.',
    },
    zinman: {
      role: 'دعم واقتصاد',
      bestUse: 'قيادة الحامية، دعم الهجوم الجماعي، تقليل تكلفة البناء',
      tip: 'مهاراته تقلل استهلاك الموارد في البناء وتزيد سرعة الجمع.',
    },
    molly: {
      role: 'دعم وصيد الدب',
      bestUse: 'انضمام للهجمات الجماعية، قيادة صيد الدب',
      tip: 'مجانية من هدايا تسجيل الدخول لمدة 7 أيام.',
    },
    natalia: {
      role: 'مشاة أسطورية',
      bestUse: 'المعارك الميدانية، استكشاف',
      tip: 'تفتح عبر الشراء الأول أو حزم VIP.',
    },
    jasser: {
      role: 'رماة أسطوري',
      bestUse: 'انضمام للهجمات الجماعية والحصون',
      tip: 'يُحصل عليه من التجنيد.',
    },
    'seo-yoon': {
      role: 'رماة أسطوري',
      bestUse: 'انضمام للهجمات الجماعية والحصون',
      tip: 'يزيد سرعة الشفاء للمدينة.',
    },
    bahiti: {
      role: 'رماة أسطوري',
      bestUse: 'قيادة هجوم جماعي',
      tip: 'من مصدر منارة الضوء أو التجنيد.',
    },
    eugene: {
      role: 'اقتصاد - خشب',
      bestUse: 'مسيرات جمع الخشب',
      tip: 'طوّر المهارة الثانية أولاً لزيادة سرعة الجمع.',
    },
    gina: {
      role: 'اقتصاد - طاقة',
      bestUse: 'مسيرات صيد الوحوش',
      tip: 'تقليل استهلاك الطاقة عند مهاجمة الوحوش.',
    },
    jessie: {
      role: 'رماح أسطوري',
      bestUse: 'انضمام للهجمات الجماعية والحصون وصيد الدب',
      tip: 'جميع مهارات الانضمام عند 100.',
    },
    patrick: {
      role: 'رماح أسطوري',
      bestUse: 'انضمام للهجمات الجماعية والحصون',
      tip: 'داعم شفاء للحشود.',
    },
    sergey: {
      role: 'مشاة أسطوري',
      bestUse: 'انضمام للهجمات الجماعية والحصون',
      tip: 'داعم دفاعي للحشود.',
    },
    smith: {
      role: 'اقتصاد - حديد',
      bestUse: 'مسيرات جمع الحديد',
      tip: 'طوّر المهارة الثانية أولاً لزيادة سرعة الجمع.',
    },
    cloris: {
      role: 'اقتصاد - لحم',
      bestUse: 'مسيرات جمع اللحوم',
      tip: 'طوّر المهارة الثانية أولاً لزيادة سرعة الجمع.',
    },
    'ling-xue': {
      role: 'رماح أسطوري',
      bestUse: 'المعارك الميدانية، قيادة الحامية',
      tip: 'تقليل هجوم القوات المعادية.',
    },
    'lumak-bokan': {
      role: 'رماح أسطوري',
      bestUse: 'المعارك الميدانية، صيد الوحوش',
      tip: 'يزيد سرعة مسير الصيد.',
    },
    charlie: {
      role: 'اقتصاد - فحم',
      bestUse: 'مسيرات جمع الفحم',
      tip: 'طوّر المهارة الثانية أولاً لزيادة سرعة الجمع.',
    },
  },
  2: {
    flint: {
      role: 'أقوى بطل في الجيل الثاني',
      bestUse: 'المعارك الميدانية، قيادة الهجوم الجماعي، قيادة الحامية',
      tip: 'الأول أو بالتعادل في المركز الأول في مسيرة الميدان وقيادة الهجوم الجماعي وقيادة الحامية.',
    },
    alonso: {
      role: 'رماة أسطوري',
      bestUse: 'المعارك الميدانية، قيادة الهجوم الجماعي',
      tip: 'دعم قوي لرماة الجيل الثاني.',
    },
    philly: {
      role: 'داعم طبي',
      bestUse: 'دعم الهجمات الجماعية والحصون',
      tip: 'يعيد صحة الأبطال والمسيرات.',
    },
  },
  3: {
    logan: {
      role: 'أقوى بطل في الجيل الثالث',
      bestUse: 'الاستكشاف، المعارك الميدانية، قيادة الهجوم الجماعي، قيادة الحامية',
      tip: 'الأول أو بالتعادل في المركز الأول في الاستكشاف ومسيرة الميدان وقيادة الهجوم الجماعي وقيادة الحامية.',
    },
    mia: {
      role: 'رماة',
      bestUse: 'دعم المعارك',
      tip: 'بطل من الجيل الثالث.',
    },
    greg: {
      role: 'رماح',
      bestUse: 'دعم المعارك',
      tip: 'بطل من الجيل الثالث.',
    },
  },
};

export default function GenerationPage() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const Crumb = ar ? ChevronLeft : ChevronRight;
  const PrevIcon = ar ? ArrowRight : ArrowLeft;
  const NextIcon = ar ? ArrowLeft : ArrowRight;

  const { gen } = useParams();
  const num = gen ? parseInt(gen.replace('gen-', ''), 10) : NaN;
  const generation = GENERATION_BY_ID.get(num as never);

  if (!generation) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center px-4">
          <ArcticCard variant="gold" className="p-10 md:p-14 text-center max-w-lg w-full">
            <h1 className="font-heading font-extrabold text-6xl gold-premium-text mb-3 tabular-nums">404</h1>
            <p className="text-[#93A5BD] text-sm md:text-base mb-7">
              {ar ? 'الجيل الذي تبحث عنه غير مسجل في قاعدة البيانات.' : 'The generation you are looking for is not in the database.'}
            </p>
            <Link
              to="/generations"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-[#B8934A] to-[#D6AE63] px-6 py-2.5 text-sm font-bold text-[#080E18] hover:brightness-105 transition-all"
            >
              {ar ? 'العودة لقائمة الأجيال' : 'Back to generations'}
            </Link>
          </ArcticCard>
        </div>
      </Layout>
    );
  }

  const maxGen = Math.max(...GENERATIONS.map((g) => g.number));
  const isLatest = generation.number === maxGen;
  const prevGen = GENERATION_BY_ID.get((generation.number - 1) as never);
  const nextGen = GENERATION_BY_ID.get((generation.number + 1) as never);

  const heroes: Hero[] = HEROES_BY_GEN.get(num as never) ?? [];
  const heroNotes = GEN_HERO_NOTES[num] ?? {};

  return (
    <Layout>
      {/* Breadcrumb + Prev/Next */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <nav className="flex items-center gap-1.5 text-xs text-[#7A8FA9]" aria-label={ar ? 'مسار التصفح' : 'Breadcrumb'}>
          <Link to="/" className="hover:text-[#F2F6FB] transition-colors">{ar ? 'الرئيسية' : 'Home'}</Link>
          <Crumb className="w-3.5 h-3.5 text-[#5D718C]" />
          <Link to="/generations" className="hover:text-[#F2F6FB] transition-colors">{ar ? 'الأجيال' : 'Generations'}</Link>
          <Crumb className="w-3.5 h-3.5 text-[#5D718C]" />
          <span className="text-[#EED9A3] font-semibold tabular-nums">
            {ar ? `الجيل ${generation.number}` : `Gen ${generation.number}`}
          </span>
        </nav>

        <div className="flex items-center gap-2">
          {prevGen && (
            <Link
              to={`/generations/gen-${prevGen.number}`}
              className="inline-flex items-center gap-1 rounded-lg bg-[#0D1626] border border-white/[0.08] px-2.5 py-1 text-[11px] font-semibold text-[#93A5BD] hover:text-white hover:border-[#55C8D9]/35 transition-colors tabular-nums"
            >
              <PrevIcon className="w-3 h-3" />
              {ar ? `الجيل ${prevGen.number}` : `Gen ${prevGen.number}`}
            </Link>
          )}
          {nextGen && (
            <Link
              to={`/generations/gen-${nextGen.number}`}
              className="inline-flex items-center gap-1 rounded-lg bg-[#0D1626] border border-white/[0.08] px-2.5 py-1 text-[11px] font-semibold text-[#93A5BD] hover:text-white hover:border-[#55C8D9]/35 transition-colors tabular-nums"
            >
              {ar ? `الجيل ${nextGen.number}` : `Gen ${nextGen.number}`}
              <NextIcon className="w-3 h-3" />
            </Link>
          )}
        </div>
      </div>

      {/* Generation Briefing Header */}
      <ArcticCard
        variant={isLatest ? 'gold' : 'cyan'}
        hudCorners
        className="p-6 md:p-9 mb-7 relative overflow-hidden"
      >
        <div
          className="absolute -top-24 -end-20 w-80 h-80 rounded-full pointer-events-none"
          style={{ background: isLatest ? 'radial-gradient(circle, rgba(214,174,99,0.16) 0%, transparent 68%)' : 'radial-gradient(circle, rgba(85,200,217,0.15) 0%, transparent 68%)' }}
          aria-hidden
        />
        <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-l from-[#B8934A] to-[#EED9A3] px-3.5 py-1 font-heading font-extrabold text-sm text-[#080E18] tabular-nums">
                <Layers className="w-3.5 h-3.5" />
                {ar ? `الجيل ${generation.number}` : `Generation ${generation.number}`}
              </span>
              {isLatest && (
                <ActionBadge tone="gold">{ar ? 'أحدث جيل' : 'Latest Release'}</ActionBadge>
              )}
              <ActionBadge tone="cyan" className="tabular-nums">
                <Calendar className="w-3 h-3" />
                {ar ? `اليوم ${generation.unlockDay}` : `Day ${generation.unlockDay}`}
              </ActionBadge>
            </div>

            <h1 className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight">
              {ar ? `اليوم ${generation.unlockDay} من ولاية الحرب` : `Day ${generation.unlockDay} of the State Timeline`}
            </h1>
            <p className="text-[#93A5BD] text-sm md:text-base leading-7 max-w-2xl">
              {generation.description}
            </p>

            {generation.topHeroBattleTypes.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {generation.topHeroBattleTypes.map((bt: string) => (
                  <ActionBadge key={bt} tone="slate" className="px-3 py-1 text-xs">
                    <Swords className="w-3 h-3 text-[#55C8D9]" />
                    {ar ? (BATTLE_TYPES[bt]?.labelAr ?? bt) : (BATTLE_TYPES[bt]?.label ?? bt)}
                  </ActionBadge>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-[#070C16]/80 border border-white/[0.08] px-5 py-4 shrink-0 min-w-[200px]">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#D6AE63]">
              {ar ? 'أبرز بطل في الجيل' : 'Top Hero of Gen'}
            </p>
            <p className="mt-1 font-heading font-extrabold text-xl text-white">
              {ar ? generation.topHeroNameAr : generation.topHeroName}
            </p>
            <p className="mt-1 text-xs text-[#7A8FA9] tabular-nums">
              {ar ? `${heroes.length} أبطال مسجّلين` : `${heroes.length} tracked heroes`}
            </p>
          </div>
        </div>
      </ArcticCard>

      {/* Heroes Grid (fixed: NO nested <a> inside <a>) */}
      <section className="mb-7">
        <SectionHeading
          kicker={ar ? 'أبطال الجيل' : 'Generation Roster'}
          title={ar ? `أبطال هذا الجيل (${heroes.length})` : `Heroes in This Generation (${heroes.length})`}
          subtitle={ar ? 'مرتّبة بحيث يظهر الأقوى أولًا' : 'Ordered strongest first'}
        />
        {heroes.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {heroes.map((hero) => {
              const note = heroNotes[hero.id];
              return (
                <div key={hero.id} className="flex flex-col gap-2.5">
                  <div className="flex-1">
                    <HeroCard hero={hero} />
                  </div>
                  {ar && note && (
                    <ArcticCard variant="subtle" className="p-3.5 text-start">
                      <p className="text-xs font-bold text-[#EED9A3] mb-1">{note.role}</p>
                      <p className="text-[11.5px] leading-5 text-[#B6C5D8]">{note.bestUse}</p>
                      <p className="mt-1.5 text-[10.5px] text-[#7A8FA9]">{note.tip}</p>
                    </ArcticCard>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <ArcticCard variant="subtle" className="p-10 text-center">
            <p className="text-sm text-[#8195B0]">
              {ar ? 'لا توجد أبطال مسجلة لهذا الجيل.' : 'No heroes recorded for this generation.'}
            </p>
          </ArcticCard>
        )}
      </section>

      {/* Build Priority */}
      <section className="mb-7">
        <SectionHeading
          kicker={ar ? 'أولوية البناء' : 'Build Priority'}
          title={ar ? 'من تبني أولًا؟' : 'Who to Build First?'}
        />
        <ArcticCard className="p-5 md:p-6">
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {generation.strongestFirst.map((heroId, i) => {
              const hero = heroes.find((h) => h.id === heroId);
              const note = heroNotes[heroId];
              return (
                <li key={heroId}>
                  <Link
                    to={hero ? `/heroes/${hero.slug}` : '/heroes'}
                    className="group flex items-start gap-3 rounded-xl bg-[#070C16]/75 border border-white/[0.06] hover:border-[#55C8D9]/35 p-3.5 transition-colors h-full"
                  >
                    <span
                      className={`inline-flex items-center justify-center w-8 h-8 rounded-lg font-heading font-extrabold text-sm tabular-nums shrink-0 ${
                        i === 0
                          ? 'bg-gradient-to-l from-[#B8934A] to-[#EED9A3] text-[#080E18]'
                          : 'bg-[#55C8D9]/15 border border-[#55C8D9]/30 text-[#9AE6F2]'
                      }`}
                    >
                      #{i + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#F2F6FB] group-hover:text-[#EED9A3] transition-colors">
                        {ar ? (hero?.nameAr || heroId) : (hero?.name || heroId)}
                      </p>
                      {ar && note && (
                        <p className="mt-0.5 text-[11.5px] leading-5 text-[#8195B0]">{note.bestUse}</p>
                      )}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ol>
        </ArcticCard>
      </section>

      {/* Gen 1 English Notice */}
      {num === 1 && !ar && (
        <ArcticCard variant="subtle" className="p-5 md:p-6 mb-7">
          <h3 className="text-xs font-bold text-[#55C8D9] uppercase tracking-wider mb-2">
            Generation 1 detailed guide
          </h3>
          <p className="text-[#93A5BD] text-sm leading-6">
            The detailed Gen 1 handbook (ratings table, formations, economy heroes, exploration timing and FAQ) is currently written in Arabic. Switch the language to العربية at the top of the page to read it in full; hero names and ratings above are available in both languages.
          </p>
        </ArcticCard>
      )}

      {/* Preserved Full Gen 1 Arabic Handbook */}
      {num === 1 && ar && (
        <ArcticCard className="p-5 md:p-8 mb-7 space-y-8">
          <SectionHeading
            kicker="دليل مرجعي مفصّل"
            title="دليل الجيل الأول المفصل"
            subtitle="توزيع الندرات، جدول التقييمات، التشكيلات، الاقتصاد، والأسئلة الشائعة"
          />

          {/* Rarity Breakdown */}
          <div>
            <h3 className="font-heading font-bold text-base text-white mb-4 flex items-center gap-2">
              <Award className="w-4 h-4 text-[#D6AE63]" />
              الأبطال حسب الندرة
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl bg-[#D6AE63]/[0.06] border border-[#D6AE63]/25 p-4">
                <h4 className="text-[#EED9A3] text-sm font-bold mb-3">أسطورية مطلقة</h4>
                <ul className="space-y-2 text-[#C8D5E6] text-xs leading-5">
                  <li>جيرونيمو (مشاة) — الأقوى شاملاً: 100 ميدان، 100 قائد رالي، 100 قائد دب، 100 استكشاف</li>
                  <li>ناتاليا (مشاة) — استكشاف وميدان: 99 استكشاف، 98 ميدان، 98 حامية</li>
                  <li>مولي (رماح) — دب وانضمام: 100 قائد دب، 100 استكشاف، 97 حامية</li>
                  <li>زينمان (رماة) — اقتصاد وحامية: 100 قائد حامية، 100 قائد دب، 98 استكشاف</li>
                </ul>
              </div>
              <div className="rounded-xl bg-violet-500/[0.06] border border-violet-400/25 p-4">
                <h4 className="text-violet-300 text-sm font-bold mb-3">أسطورية</h4>
                <ul className="space-y-2 text-[#C8D5E6] text-xs leading-5">
                  <li>جاسر (رماة) — انضمام: 100 منضم دب، 97 منضم حامية، 96 منضم رالي</li>
                  <li>سيو يون (رماة) — انضمام: 100 منضم دب، 97 منضم حامية، 96 منضم رالي</li>
                  <li>باهيتي (رماة) — قائد رالي من مصدر المنارة أو التجنيد</li>
                  <li>جيسي (رمح) — انضمام: 100 منضم رالي، 100 منضم حامية، 100 منضم دب</li>
                  <li>باتريك (رمح) — دعم انضمام: 100 منضم رالي، 100 منضم حامية</li>
                  <li>سيرغي (مشاة) — دفاع انضمام: 97 منضم رالي، 97 منضم حامية</li>
                  <li>لينغ شو (رمح) — استكشاف وميدان: 94 استكشاف، 38 ميدان، 77 قائد دب</li>
                  <li>لوماك بوكان (رمح) — صيد وميدان: 94 استكشاف، 38 ميدان، 77 قائد دب</li>
                  <li>جينا (رماة) — اقتصاد طاقة: صيد الوحوش، تقليل استهلاك الطاقة</li>
                </ul>
              </div>
              <div className="rounded-xl bg-sky-500/[0.06] border border-sky-400/25 p-4">
                <h4 className="text-sky-300 text-sm font-bold mb-3">نادرة</h4>
                <ul className="space-y-2 text-[#C8D5E6] text-xs leading-5">
                  <li>يوجين (مشاة) — اقتصاد خشب: إنتاج وتجميع الخشب</li>
                  <li>الحداد (مشاة) — اقتصاد حديد: إنتاج وتجميع الحديد</li>
                  <li>كلوريس (رماة) — اقتصاد لحوم: إنتاج وتجميع اللحوم، 94 استكشاف</li>
                  <li>تشارلي (رمح) — اقتصاد فحم: إنتاج وتجميع الفحم، 93 استكشاف</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Ratings Table */}
          <div>
            <h3 className="font-heading font-bold text-base text-white mb-4 flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#55C8D9]" />
              تقييمات الأبطال (0–100)
            </h3>
            <div className="overflow-x-auto rounded-xl border border-white/[0.07]">
              <table className="w-full text-start border-collapse min-w-[760px]">
                <thead className="bg-[#070C16]">
                  <tr className="border-b border-white/[0.08]">
                    <th className="py-3 px-3 text-start text-[11px] font-bold text-[#93A5BD]">البطل</th>
                    {GEN1_RATINGS_COLUMNS.map((col) => (
                      <th key={col.key} className="py-3 px-2 text-center text-[10.5px] font-bold text-[#7A8FA9]">
                        {col.labelAr}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="text-xs divide-y divide-white/[0.05]">
                  {heroes.map((hero) => {
                    const ratingMap: Record<string, number | undefined> = {};
                    hero.ratings.forEach((r) => {
                      ratingMap[r.battleType] = r.score;
                    });
                    return (
                      <tr key={hero.id} className="hover:bg-white/[0.03] transition-colors">
                        <td className="py-2.5 px-3 font-bold text-[#F2F6FB] whitespace-nowrap">
                          <Link to={`/heroes/${hero.slug}`} className="hover:text-[#EED9A3] transition-colors">
                            {hero.nameAr} <span className="text-[10.5px] font-normal text-[#7A8FA9]" dir="ltr">({hero.name})</span>
                          </Link>
                        </td>
                        {GEN1_RATINGS_COLUMNS.map((col) => {
                          const score = ratingMap[col.key];
                          const cls =
                            score === undefined
                              ? 'text-[#5D718C]'
                              : score >= 90
                                ? 'text-[#EED9A3] font-bold'
                                : score >= 75
                                  ? 'text-[#9AE6F2] font-semibold'
                                  : 'text-[#B6C5D8]';
                          return (
                            <td key={col.key} className={`py-2.5 px-2 text-center tabular-nums ${cls}`}>
                              {score !== undefined ? score.toString() : '—'}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Formations */}
          <div>
            <h3 className="font-heading font-bold text-base text-white mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#55C8D9]" />
              أفضل التشكيلات
            </h3>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs md:text-sm text-[#C8D5E6]">
              {[
                'جيرونيمو + مولي + زينمان — مسيرة الميدان (97)، قائد الرالي (76)، قائد الحامية (100)، قائد الدب (100)',
                'ناتاليا + مولي + زينمان — مسيرة الميدان (97)، قائد الرالي (75)، قائد الحامية (100)، قائد الدب (95)',
                'جيرونيمو + لوماك بوكان + زينمان — مسيرة الميدان (47)، قائد الحامية (78)',
                'ناتاليا + لينغ شيو + زينمان — قائد الرالي (25)، قائد الحامية (80)',
                'جيرونيمو + مولي + زينمان — استكشاف (100)',
              ].map((line, idx) => (
                <li key={idx} className="rounded-xl bg-[#070C16]/75 border border-white/[0.06] px-4 py-3 leading-6">
                  {line}
                </li>
              ))}
            </ul>
          </div>

          {/* Economy Heroes */}
          <div>
            <h3 className="font-heading font-bold text-base text-white mb-4 flex items-center gap-2">
              <Coins className="w-4 h-4 text-emerald-300" />
              أبطال الاقتصاد ومستويات الإنفاق
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {GEN1_ECONOMIC_HEROES.map((e) => (
                <div key={e.id} className="rounded-xl bg-[#070C16]/75 border border-white/[0.06] p-4">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <p className="text-sm font-bold text-white">{e.name}</p>
                    <ActionBadge tone="emerald" className="text-[10px] px-2 py-0">{e.resource}</ActionBadge>
                  </div>
                  <p className="text-xs text-[#93A5BD] leading-5">{e.tip}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Exploration Timing */}
          <div>
            <h3 className="font-heading font-bold text-base text-white mb-3">الاستكشاف والتوقيت</h3>
            <ul className="space-y-2 text-xs md:text-sm text-[#B6C5D8] leading-6 list-disc list-inside">
              <li>الجيل الأول يفتح في اليوم 0 (بداية الدولة). لا توجد متطلبات فتح.</li>
              <li>أفضل أبطال الاستكشاف: جيرونيمو (100)، ناتاليا (99)، مولي (100)، زينمان (98)، كلوريس (94)، لينغ شيو (94)، لوماك بوكان (94)، تشارلي (93).</li>
              <li>الجيل الثاني يفتح في اليوم 40. أنجز بناء جيرونيمو ومولي وزينمان قبل اليوم 40.</li>
              <li>تشكيلة الدب المثالية: 10% مشاة، 10% رمح، 80% رماة (أجيال 1، 8، 16، 19).</li>
            </ul>
          </div>

          {/* FAQ */}
          <div>
            <h3 className="font-heading font-bold text-base text-white mb-4 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-[#D6AE63]" />
              الأسئلة الشائعة
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {GEN1_FAQ.map((faq, i) => (
                <div key={i} className="rounded-xl bg-[#070C16]/75 border border-white/[0.06] p-4">
                  <p className="text-xs font-bold text-[#EED9A3] mb-1.5">{faq.q}</p>
                  <p className="text-xs text-[#B6C5D8] leading-5">{faq.a}</p>
                </div>
              ))}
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

const GEN1_RATINGS_COLUMNS: { key: BattleType; labelAr: string }[] = [
  { key: 'field_march', labelAr: 'مسيرة الميدان' },
  { key: 'rally_lead', labelAr: 'قائد الرالي' },
  { key: 'garrison_lead', labelAr: 'قائد الحامية' },
  { key: 'bear_leader', labelAr: 'قائد الدب' },
  { key: 'rally_join', labelAr: 'منضم للرالي' },
  { key: 'garrison_join', labelAr: 'منضم للحامية' },
  { key: 'bear_join', labelAr: 'منضم للدب' },
  { key: 'exploration', labelAr: 'الاستكشاف' },
  { key: 'arena_attack', labelAr: 'هجوم الساحة' },
];

const GEN1_ECONOMIC_HEROES = [
  { id: 'eugene', name: 'يوجين', resource: 'الخشب', tip: 'طوّر المهارة الثانية أولاً لزيادة سرعة الجمع من الخريطة، ثم المهارة الأولى لزيادة الإنتاج داخل المدينة.' },
  { id: 'smith', name: 'الحداد', resource: 'الحديد', tip: 'طوّر المهارة الثانية أولاً لزيادة سرعة الجمع من الخريطة، ثم المهارة الأولى لزيادة الإنتاج داخل المدينة.' },
  { id: 'cloris', name: 'كلوريس', resource: 'اللحوم', tip: 'طوّر المهارة الثانية أولاً لزيادة سرعة الجمع من الخريطة، ثم المهارة الأولى لزيادة الإنتاج داخل المدينة.' },
  { id: 'charlie', name: 'تشارلي', resource: 'الفحم', tip: 'طوّر المهارة الثانية أولاً لزيادة سرعة الجمع من الخريطة، ثم المهارة الأولى لزيادة الإنتاج داخل المدينة.' },
  { id: 'gina', name: 'جينا', resource: 'الطاقة', tip: 'طوّر مهارة تقليل استهلاك الطاقة عند مهاجمة الوحوش لأقصى مستوى، ثم مهارة زيادة سرعة المسير في البرية.' },
  { id: 'zinman', name: 'زينمان', resource: 'تقليل تكلفة البناء', tip: 'ركّز على مهارات تقليل استهلاك الموارد في البناء. مش بطل جمع، ومش محتاج تبعته في مسيرة موارد مخصوصة.' },
];

const GEN1_FAQ: { q: string; a: string }[] = [
  {
    q: 'من هو أقوى بطل في الجيل الأول؟',
    a: 'جيرونيمو هو الأقوى بشكل عام: 100 في مسيرة الميدان، قائد الرالي، وقائد الدب، و100 في الاستكشاف.',
  },
  {
    q: 'أي الأبطال مجانيون؟',
    a: 'مولي من هدايا تسجيل الدخول لمدة 7 أيام، ويمكن الحصول عليها أيضًا من بركة مولي، مخابرات المنارة، التجنيد، وقاعة الأبطال.',
  },
  {
    q: 'أي الأبطال اقتصاديون (لجمع الموارد)?',
    a: 'يوجين (خشب)، الحداد (حديد)، كلوريس (لحوم)، تشارلي (فحم)، جينا (طاقة)، وزينمان (تقليل تكلفة البناء).',
  },
  {
    q: 'ما هي أفضل تشكيلة للميدان؟',
    a: 'جيرونيمو + مولي + زينمان (تقييم 97 في مسيرة الميدان).',
  },
  {
    q: 'ما هي أفضل تشكيلة للدب؟',
    a: 'جيرونيمو + مولي + زينمان (تقييم 100 لقائد الدب ومنضم للدب).',
  },
  {
    q: 'متى يجب الترقية لجيل أعلى؟',
    a: 'الجيل الأول يفتح في اليوم 0 (بداية الدولة). الجيل الثاني يفتح في اليوم 40. ركز على بناء جيرونيمو ومولي وزينمان قبل الانتقال.',
  },
];
