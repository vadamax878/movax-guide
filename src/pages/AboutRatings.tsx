import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Database,
  Dices,
  Gauge,
  GitCompare,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
  Swords,
  Users,
} from 'lucide-react';
import Layout from '../components/layout/Layout';
import ArcticCard from '../components/ui/ArcticCard';
import ActionBadge from '../components/ui/ActionBadge';
import SectionHeading from '../components/ui/SectionHeading';
import { useLang } from '../i18n';

const COPY = {
  ar: {
    breadcrumbHome: 'الرئيسية',
    nav: 'حول التقييم',
    kicker: 'منهجية التقييم',
    badge: 'شفافية البيانات',
    title: 'كيف تُحسب التقييمات؟',
    intro: 'توضح هذه الصفحة منهجية التقييم المتبعة في الدليل. الأرقام المعروضة تأتي من بيانات اللعبة ومقارنات موحدة بين الأبطال، ولا تُخترع من قبلنا. حيث لا تتوفر بيانات موثقة، تظهر الصفحة ذلك صراحة بدل رقم مخترع.',
    rulesKicker: 'القواعد المعتمدة',
    rulesTitle: 'معايير المقارنة الموحدة',
    blocks: [
      { h: '١. البناء الموحد لكل الأبطال', b: 'يُقارن كل الأبطال بنفس البناء: المستوى ٨٠، ٥ نجوم، أعلى مستويات المهارات، العتاد الحصري مستوى ١٠، والعتاد نفسه لكل الأبطال. الهدف هو مقارنة الأبطال ببعضهم، وليس حسابات مطلقة.' },
      { h: '٢. الجيش نفسه لكل مقارنة', b: '١٠٠,٠٠٠ جندي من الدرجة T10 لكل مسيرة (٥٠% مشاة، ٢٠% رماح، ٣٠% رماة)، نفس الأبحاث والمزايا. كل بطل يواجه أبطال جيله في كل نوع معركة.' },
      { h: '٣. مقياس التقييم ٠-١٠٠', b: '١٠٠ تعني أفضل بطل من ذلك الجيل لهذا النوع من المعارك، والباقي يُقاس بالنسبة إليه. التقييمات تتبع جيل كل بطل؛ لا يُقارن بطل بجيل لاحق لم يفتح بعد.' },
      { h: '٤. أنواع المعارك المدعومة', b: 'مسيرة الميدان، قائد الهجوم الجماعي، منضم للهجوم الجماعي، قائد الحامية، منضم للحامية، الاستكشاف، هجوم الساحة، دفاع الساحة، قائد صيد الدببة، ومنضم لصيد الدببة. تُصنَّف أدوار القيادة والانضمام بشكل منفصل.' },
      { h: '٥. الحظ والموثوقية', b: 'الأبطال الذين تعتمد مهاراتهم على الحظ يُصنَّفون حسب أسوأ نتيجة من ١٠ محاولات (ثابت)، مع إظهار مدى ارتفاع التقييم مع الحظ. قرار «هل يستحق البناء» يُبنى على النتيجة المتوسطة.' },
    ],
    sourcesH: '٦. مصادر البيانات',
    sources: [
      'منهجية التقييم وقوائم الأجيال: بيانات الموقع الحالية.',
      'تاريخ فتح الأجيال وفئة القوات والندرة وطريقة الحصول: مدققة مع مجموعة بيانات المجتمع المثبتة.',
      'الأسماء العربية: بنك أسماء مركزي — الأسماء الرسمية والموثقة من الويكي الرسمي فقط تُعرض كعربية معتمدة؛ غير الموثق يبقى ملحوظًا بحالته.',
    ],
    footer: 'لا تُعرض تقييمات أو تشكيلات غير موثقة كحقائق. يتم التحديث عند صدور أجيال جديدة أو تعديلات توازن في اللعبة.',
    ctaHeroes: 'استكشاف موسوعة الأبطال',
    ctaCompare: 'مقارنة الأبطال والتشكيلات',
  },
  en: {
    breadcrumbHome: 'Home',
    nav: 'About Ratings',
    kicker: 'Rating Methodology',
    badge: 'Data Transparency',
    title: 'How are ratings calculated?',
    intro: 'This page explains the rating method used in the guide. Displayed numbers come from game data and standardized hero comparisons — never invented. Where no documented data exists, the page says so instead of showing a made-up number.',
    rulesKicker: 'Standard Rules',
    rulesTitle: 'Normalized Comparison Criteria',
    blocks: [
      { h: '1. One standard build for every hero', b: 'Every hero is compared with the same build: level 80, 5 stars, top skill levels, exclusive gear level 10 and the same gear for all. The goal is comparing heroes against each other, not absolute calculations.' },
      { h: '2. The same army for every comparison', b: '100,000 T10 troops per march (50% infantry, 20% lancer, 30% marksman), the same research and boosts. Each hero faces the heroes of its own generation in every battle type.' },
      { h: '3. The 0–100 scale', b: '100 means the best hero of that generation for that battle type; everyone else is scaled relative to it. Ratings follow each hero\'s generation — a hero is never compared against a later, not-yet-unlocked generation.' },
      { h: '4. Supported battle types', b: 'Field march, rally leader, rally joiner, garrison leader, garrison joiner, exploration, arena attack, arena defend, bear-hunt leader and bear-hunt joiner. Leader and joiner roles are ranked separately.' },
      { h: '5. Luck and reliability', b: 'Luck-dependent heroes are classified by their worst result out of 10 attempts (solid), while showing how high the rating can climb with luck. The "worth building" call rests on the average outcome.' },
    ],
    sourcesH: '6. Data sources',
    sources: [
      'Rating method and generation lists: current site data.',
      'Generation unlock days, troop classes, rarities and acquisition: cross-checked with the pinned community dataset.',
      'Arabic names: a central names bank — only official or wiki-verified Arabic names are shown as approved; unapproved names keep their status visible in the registry.',
    ],
    footer: 'Undocumented ratings or formations are never presented as facts. Content updates when new generations release or balance patches land.',
    ctaHeroes: 'Explore Heroes Encyclopedia',
    ctaCompare: 'Compare Heroes & Formations',
  },
} as const;

const BLOCK_STYLES = [
  { border: 'border-s-[#D6AE63]', iconBox: 'bg-[#D6AE63]/12 border-[#D6AE63]/30 text-[#EED9A3]', icon: SlidersHorizontal },
  { border: 'border-s-emerald-400', iconBox: 'bg-emerald-500/12 border-emerald-400/25 text-emerald-300', icon: Users },
  { border: 'border-s-[#55C8D9]', iconBox: 'bg-[#55C8D9]/12 border-[#55C8D9]/30 text-[#9AE6F2]', icon: Gauge },
  { border: 'border-s-rose-400', iconBox: 'bg-rose-500/12 border-rose-400/25 text-rose-300', icon: Swords },
  { border: 'border-s-violet-400', iconBox: 'bg-violet-500/12 border-violet-400/25 text-violet-300', icon: Dices },
];

export default function AboutRatings() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const c = COPY[lang];
  const Crumb = ar ? ChevronLeft : ChevronRight;

  return (
    <Layout>
      <div className="space-y-6 md:space-y-8 arctic-rise">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#7A8FA9]">
          <Link to="/" className="hover:text-[#9AE6F2] transition-colors">{c.breadcrumbHome}</Link>
          <Crumb className="w-3.5 h-3.5 text-[#4A5D75]" />
          <span className="text-[#EED9A3] font-semibold">{c.nav}</span>
        </nav>

        <ArcticCard variant="gold" hudCorners className="p-6 md:p-8 lg:p-10">
          <div className="flex flex-col md:flex-row md:items-start gap-5">
            <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-[#D6AE63]/14 border border-[#D6AE63]/30 flex items-center justify-center shrink-0 text-[#EED9A3]">
              <Scale className="w-6 h-6 md:w-7 md:h-7" strokeWidth={1.8} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#EED9A3]">{c.kicker}</span>
                <ActionBadge tone="emerald">
                  <ShieldCheck className="w-3 h-3" />
                  <span>{c.badge}</span>
                </ActionBadge>
              </div>
              <h1 className="font-heading font-bold text-2xl sm:text-3xl md:text-4xl text-[#F2F6FB] tracking-tight leading-tight">
                {c.title}
              </h1>
              <p className="mt-3 text-sm md:text-[15px] text-[#B6C5D8] leading-relaxed max-w-3xl">
                {c.intro}
              </p>
            </div>
          </div>
        </ArcticCard>

        <section>
          <SectionHeading kicker={c.rulesKicker} title={c.rulesTitle} />
          <div className="space-y-3.5">
            {c.blocks.map((block, i) => {
              const st = BLOCK_STYLES[i] ?? BLOCK_STYLES[0];
              const Icon = st.icon;
              return (
                <ArcticCard
                  key={block.h}
                  className={`p-5 md:p-6 border-s-2 ${st.border}`}
                >
                  <div className="flex items-start gap-4">
                    <span className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${st.iconBox}`}>
                      <Icon className="w-5 h-5" strokeWidth={1.8} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                        <h2 className="font-heading font-bold text-lg text-[#F2F6FB]">{block.h}</h2>
                        <span className="text-[11px] font-bold tabular-nums text-[#5D718C]">0{i + 1}</span>
                      </div>
                      <p className="text-sm text-[#B6C5D8] leading-relaxed">{block.b}</p>
                    </div>
                  </div>
                </ArcticCard>
              );
            })}
          </div>
        </section>

        <ArcticCard variant="cyan" className="p-6 md:p-7">
          <div className="flex items-center gap-3 mb-4">
            <span className="w-10 h-10 rounded-xl bg-[#55C8D9]/12 border border-[#55C8D9]/30 text-[#55C8D9] flex items-center justify-center shrink-0">
              <Database className="w-5 h-5" />
            </span>
            <h2 className="font-heading font-bold text-lg md:text-xl text-[#F2F6FB]">{c.sourcesH}</h2>
          </div>

          <ul className="space-y-2.5 text-sm text-[#C8D5E6] leading-relaxed">
            {c.sources.map((s, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 mt-1 text-emerald-400 shrink-0" />
                <span>{s}</span>
              </li>
            ))}
          </ul>

          <p className="mt-5 pt-4 border-t border-white/[0.08] text-xs text-[#93A5BD] leading-relaxed">
            {c.footer}
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/heroes"
              className="inline-flex items-center gap-2 rounded-xl bg-[#D6AE63]/14 border border-[#D6AE63]/35 hover:bg-[#D6AE63]/22 text-[#EED9A3] text-xs font-bold px-4 py-2.5 transition-colors"
            >
              <Users className="w-4 h-4" />
              <span>{c.ctaHeroes}</span>
            </Link>
            <Link
              to="/hero-comparer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#55C8D9]/12 border border-[#55C8D9]/35 hover:bg-[#55C8D9]/20 text-[#9AE6F2] text-xs font-bold px-4 py-2.5 transition-colors"
            >
              <GitCompare className="w-4 h-4" />
              <span>{c.ctaCompare}</span>
            </Link>
          </div>
        </ArcticCard>
      </div>
    </Layout>
  );
}
