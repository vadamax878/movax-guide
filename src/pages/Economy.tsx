import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Coins,
  Compass,
  Info,
  Layers,
  Pickaxe,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import Layout from '../components/layout/Layout';
import GameImage from '../components/ui/GameImage';
import ArcticCard from '../components/ui/ArcticCard';
import ActionBadge from '../components/ui/ActionBadge';
import StatTile from '../components/ui/StatTile';
import SectionHeading from '../components/ui/SectionHeading';
import { HERO_PORTRAITS } from '../data/imageMap';
import { HEROES } from '../data/heroes';
import { useLang } from '../i18n';

const ECONOMIC_HEROES = HEROES.filter((h) => h.economicTips);
const ECONOMIC_GENS = Array.from(new Set(ECONOMIC_HEROES.map((h) => h.generation))).sort((a, b) => a - b);

const COPY = {
  ar: {
    breadcrumbHome: 'الرئيسية',
    breadcrumb: 'الاقتصاد والجمع',
    kicker: 'قسم الاقتصاد والجمع',
    badge: 'إرشادات مجتمعية',
    title: 'أبطال الاقتصاد والجمع',
    intro: 'دليل أبطال جمع الموارد وتطوير المباني، مع أولويات المهارات وأفضل استخدام لكل بطل في مسيراته.',
    priorityTitle: 'أولوية تطوير مهارات الجمع',
    priorityNote: 'ترتيب تطوير أبطال الجمع: الأولوية للمهارة الثانية عند الأربعة؛ لأنها تزود سرعة الجمع من الخريطة، وبعدها طوّر المهارة الأولى لزيادة الإنتاج داخل المدينة.',
    heroesKicker: 'المتخصصون',
    heroesTitle: 'أبطال الجمع والاقتصاد',
    gen: (g: number) => `الجيل ${g}`,
    marchRole: 'قيادة المسيرة:',
    viewHero: 'ملف البطل',
    statHeroes: 'أبطال الاقتصاد الموثقون',
    statGens: 'الأجيال الممثلة',
    statResources: 'الموارد الأساسية',
    statResourcesSub: 'لحم · خشب · فحم · حديد',
    notesH: 'ملاحظات هامة للتحالف',
    notes: [
      'لا تبعث مسيرة جمع من غير بطل الجمع المختص بالمورد',
      'لا تستخدم أبطال القتال الأساسيين في الجمع طالما عندك أبطال متخصصين',
      'حاول أن تستفيد من كل مسيراتك في جمع الموارد بدل ما تسيبها فاضية',
      'مهارات الجمع والإنتاج موجودة في قسم الإرسال، وليس قسم الاستكشاف',
      'الهدف: نطوّر اقتصاد المدينة بأقل تكلفة، ونوفّر أبطال القتال وموارد تطويرهم للحروب والأحداث',
    ],
    spendH: 'مصادر الموارد وإنفاقها بحكمة',
    spend: [
      'اجمع مواردك الأساسية (لحم، خشب، فحم، حديد) باستمرار من الخريطة بأبطال الجمع المتخصصين لكل مورد.',
      'ادّخر التسريعات والصناديق الكبيرة لأحداث التطوير والفعاليات المجمعة بدل إنفاقها في الأيام العادية.',
      'لا تفتح صناديق الاختيار إلا عندما تحتاج العنصر فعلًا، ولا تنفق الجواهر في الأيام العادية.',
      'قائمة كل العناصر والعملات بفئاتها و(عند توفرها) أسمائها العربية الموثقة في قسم «الموارد والعملات والعناصر».',
    ],
  },
  en: {
    breadcrumbHome: 'Home',
    breadcrumb: 'Economy & Gathering',
    kicker: 'Economy & Gathering',
    badge: 'Community Guidance',
    title: 'Economy and Gathering Heroes',
    intro: 'A guide to resource-gathering and building heroes, with skill priorities and each hero\'s best march role.',
    priorityTitle: 'Gathering Skill Upgrade Order',
    priorityNote: 'Gathering-hero upgrade order: prioritize the second skill at four stars — it boosts map gathering speed — then the first skill for in-city production.',
    heroesKicker: 'Specialists',
    heroesTitle: 'Gathering & Economy Roster',
    gen: (g: number) => `Gen ${g}`,
    marchRole: 'March role:',
    viewHero: 'Hero profile',
    statHeroes: 'Documented Economy Heroes',
    statGens: 'Generations Covered',
    statResources: 'Core Resources',
    statResourcesSub: 'Meat · Wood · Coal · Iron',
    notesH: 'Important alliance notes',
    notes: [
      'Never send a gathering march without the hero specialized in that resource',
      'Don\'t use your core combat heroes for gathering while specialists are available',
      'Use every march slot for gathering instead of leaving marches idle',
      'Gathering and production skills sit in the Expedition/March group, not Exploration',
      'Goal: grow the city economy at the lowest cost, and save combat heroes and their upgrade resources for wars and events',
    ],
    spendH: 'Resource sources and wise spending',
    spend: [
      'Keep gathering your four base resources (meat, wood, coal, iron) from the map with the specialist gathering hero for each.',
      'Save speedups and big chests for development and accumulation events instead of spending them on ordinary days.',
      'Open choice chests only when you actually need the item, and don\'t spend gems on ordinary days.',
      'The full item and currency list, grouped by category with verified Arabic names where available, is under "Resources, Currencies & Items".',
    ],
  },
} as const;

export default function Economy() {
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
          <span className="text-[#9AE6F2] font-semibold">{c.breadcrumb}</span>
        </nav>

        <ArcticCard variant="cyan" hudCorners className="p-6 md:p-8 lg:p-10">
          <div className="flex flex-col md:flex-row md:items-start gap-5">
            <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-[#55C8D9]/12 border border-[#55C8D9]/30 flex items-center justify-center shrink-0 text-[#55C8D9]">
              <Coins className="w-6 h-6 md:w-7 md:h-7" strokeWidth={1.8} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#55C8D9]">{c.kicker}</span>
                <ActionBadge tone="amber">
                  <Info className="w-3 h-3" />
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

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
          <StatTile icon={Pickaxe} label={c.statHeroes} value={ECONOMIC_HEROES.length} accent="cyan" />
          <StatTile
            icon={Layers}
            label={c.statGens}
            value={ECONOMIC_GENS.length}
            sublabel={ECONOMIC_GENS.map((g) => `Gen ${g}`).join(' · ')}
            accent="gold"
          />
          <StatTile icon={Coins} label={c.statResources} value={4} sublabel={c.statResourcesSub} accent="emerald" />
        </div>

        <ArcticCard variant="gold" className="p-5 md:p-6">
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-xl bg-[#D6AE63]/14 border border-[#D6AE63]/30 text-[#EED9A3] flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-heading font-bold text-base text-[#F5E6BE]">{c.priorityTitle}</h2>
              <p className="mt-1 text-sm text-[#DCE8F5] leading-relaxed">{c.priorityNote}</p>
            </div>
          </div>
        </ArcticCard>

        <section>
          <SectionHeading kicker={c.heroesKicker} title={c.heroesTitle} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {ECONOMIC_HEROES.map((hero) => (
              <ArcticCard
                key={hero.id}
                interactive
                className="p-5 flex flex-col gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="relative overflow-hidden w-14 h-14 rounded-2xl bg-[#070C16] border border-[#55C8D9]/25 shrink-0">
                    <GameImage
                      src={HERO_PORTRAITS[hero.slug]}
                      alt={hero.name}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <ActionBadge tone="gold">{c.gen(hero.generation)}</ActionBadge>
                </div>

                <div>
                  <h3 className="font-heading font-bold text-lg text-[#F2F6FB] leading-snug">
                    {ar ? hero.nameAr : hero.name}
                  </h3>
                  <p className="text-xs text-[#7A8FA9] mt-0.5" dir={ar ? 'ltr' : undefined}>
                    {ar ? hero.name : hero.nameAr}
                  </p>
                </div>

                <p className="text-[13px] text-[#C8D5E6] leading-relaxed flex-1">
                  {hero.economicTips?.priority}
                </p>

                <div className="rounded-xl bg-[#070C16]/85 border border-white/[0.07] p-3">
                  <p className="text-[12px] text-[#DCE8F5] leading-relaxed flex items-start gap-2">
                    <Compass className="w-3.5 h-3.5 mt-0.5 text-[#55C8D9] shrink-0" />
                    <span>
                      <strong className="text-[#9AE6F2] font-semibold me-1">{c.marchRole}</strong>
                      {hero.economicTips?.march}
                    </span>
                  </p>
                </div>

                <Link
                  to={`/heroes/${hero.slug}`}
                  className="inline-flex items-center justify-between text-xs font-semibold text-[#55C8D9] hover:text-[#9AE6F2] transition-colors pt-1 border-t border-white/[0.06]"
                >
                  <span>{c.viewHero}</span>
                  <Crumb className="w-3.5 h-3.5" />
                </Link>
              </ArcticCard>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5">
          <ArcticCard variant="subtle" className="p-5 md:p-6">
            <div className="flex items-center gap-2.5 mb-4">
              <span className="w-9 h-9 rounded-xl bg-[#D6AE63]/12 border border-[#D6AE63]/25 text-[#EED9A3] flex items-center justify-center shrink-0">
                <Wallet className="w-4 h-4" />
              </span>
              <h3 className="font-heading font-bold text-lg text-[#F2F6FB]">{c.spendH}</h3>
            </div>
            <ul className="space-y-2.5 text-[13px] md:text-sm text-[#B6C5D8] leading-relaxed">
              {c.spend.map((tip, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#D6AE63] shrink-0" aria-hidden />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </ArcticCard>

          <ArcticCard variant="subtle" className="p-5 md:p-6">
            <div className="flex items-center gap-2.5 mb-4">
              <span className="w-9 h-9 rounded-xl bg-[#55C8D9]/12 border border-[#55C8D9]/25 text-[#55C8D9] flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" />
              </span>
              <h3 className="font-heading font-bold text-lg text-[#F2F6FB]">{c.notesH}</h3>
            </div>
            <ul className="space-y-2.5 text-[13px] md:text-sm text-[#B6C5D8] leading-relaxed">
              {c.notes.map((tip, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#55C8D9] shrink-0" aria-hidden />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </ArcticCard>
        </div>
      </div>
    </Layout>
  );
}
