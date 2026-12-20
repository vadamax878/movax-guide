import { Link } from 'react-router-dom';
import {
  Building2,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Crown,
  FlaskConical,
  Gem,
  Info,
  Shield,
  Sparkles,
  Swords,
} from 'lucide-react';
import Layout from '../components/layout/Layout';
import ArcticCard from '../components/ui/ArcticCard';
import ActionBadge from '../components/ui/ActionBadge';
import StatTile from '../components/ui/StatTile';
import SectionHeading from '../components/ui/SectionHeading';
import { useLang } from '../i18n';

const COPY = {
  ar: {
    breadcrumbHome: 'الرئيسية',
    breadcrumb: 'التطوير',
    kicker: 'قسم التطوير',
    badge: 'إرشادات مجتمعية',
    title: 'تطوير الحاكم والتمائم وعتاد الأبطال',
    intro: 'دليل شامل لتطوير عتاد الحاكم، التمائم، وعتاد الأبطال بكفاءة، مع أولويات التطوير ونصائح التخصيص لكل فئة قوات. المحتوى التالي نصائح لعب مجتمعية من دليل الموقع، وليس بيانات لعبة موثقة.',
    stats: [
      { label: 'أنظمة التطوير الأساسية', value: '3', sub: 'حاكم · أبطال · تمائم' },
      { label: 'قطع عتاد الحاكم', value: '6', sub: 'ركز على التوازن بينها' },
      { label: 'خانات التمائم', value: '18', sub: 'لا تترك أي خانة فارغة' },
      { label: 'أبطال العتاد الذهبي', value: '3', sub: 'مشاة · رماة · رماح' },
    ],
    sectionsKicker: 'الأولويات التفصيلية',
    sectionsTitle: 'محاور التطوير الرئيسية',
    cards: [
      { h: 'عتاد الحاكم', s: 'تطوير القطع الستة للحاكم', items: [
        'ركّز على تطوير المشاة الأول، ثم الرماة، ثم الرماح',
        'اهتم بإحصائيات الصحة والفتك، وليس رقم القوة الظاهر فقط',
        'حافظ على توازن التطوير بين القطع',
        'املأ الـ18 خانة تمائم، ولا تترك أي خانة فاضية',
        'في القتال: اهتم بتمائم المشاة والرماة والرماح، ووازن بينهم',
        'لزيادة ضرر الدب: أعط أولوية لتمائم الرماة',
        'وفّر خامات التمائم واستغل أحداث التطوير',
      ]},
      { h: 'عتاد الأبطال', s: 'العتاد الذهبي لكل فئة قوات', items: [
        'ركّز على 3 أبطال أساسيين بالعتاد الذهبي: مشاة، رماة، رماح',
        'المشاة: القفازات والحزام لزيادة الصحة',
        'الرماة: النظارة والحذاء لزيادة الفتك',
        'الرماح: النظارة والحذاء لزيادة الفتك',
        'ركّز على تطوير القطع المهمة بدل توزيع أحجار الجوهر على كل الأبطال',
        'قوّي 3 أبطال بالعتاد الذهبي، واهتم بصحة المشاة وفتك الرماة والرماح',
        'اشتري صناديق العتاد الأسطوري من متجر الساحة',
        'اشتري الميثريل من متجر المتاهة كل أسبوع',
      ]},
      { h: 'التمائم', s: '18 خانة تمائم وتوازن الإحصائيات', items: [
        'املأ الـ18 خانة تمائم، ولا تترك أي خانة فاضية',
        'في القتال، اهتم بتمائم المشاة والرماة والرماح، ووازن بينهم حسب احتياجك',
        'لو هدفك زيادة ضرر الدب، أعط أولوية لتمائم الرماة',
        'وفّر خامات التمائم واستغل أحداث التطوير لتحصل على مكافآت إضافية',
        'القوة في جودة التطوير، ليس في عدد الأبطال',
      ]},
    ],
    summaryH: 'الخلاصة',
    summary: 'قوّي 3 أبطال بالعتاد الذهبي، واهتم بصحة المشاة وفتك الرماة والرماح، ووزّع مواردك بحساب. القوة ليست في عدد الأبطال الذين لديهم عتاد، بل في جودة تطويرهم!',
    links: 'روابط مفيدة: المباني والأبحاث في الأقسام الجانبية (قائمة «التطوير»)، وقائمة العتاد والتمائم بفتحاتها في قسم «الحاكم والعتاد».',
    quickLinksTitle: 'أقسام وأدوات مرتبطة',
    quickLinks: [
      { to: '/sections/buildings', label: 'المباني ومتطلبات التطوير', sub: 'جداول المستويات والفئات' },
      { to: '/sections/research', label: 'الأبحاث والتقنيات', sub: 'الفروع والمستويات' },
      { to: '/calculator', label: 'حاسبة التطوير', sub: 'خطط الموارد والتسريعات' },
      { to: '/sections/troops', label: 'الجيش والأنواع', sub: 'تكاليف وقوة القوات' },
    ],
  },
  en: {
    breadcrumbHome: 'Home',
    breadcrumb: 'Development',
    kicker: 'Development',
    badge: 'Community Guidance',
    title: 'Chief, Charms and Hero Gear Development',
    intro: 'A complete guide to upgrading chief gear, charms and hero gear efficiently, with priorities and per-troop-class tips. The content below is community gameplay guidance from the site guide, not documented game data.',
    stats: [
      { label: 'Core Gear Systems', value: '3', sub: 'Chief · Heroes · Charms' },
      { label: 'Chief Gear Pieces', value: '6', sub: 'Keep upgrades balanced' },
      { label: 'Charm Slots', value: '18', sub: 'Never leave a slot empty' },
      { label: 'Core Gold-Gear Heroes', value: '3', sub: 'Infantry · Marksman · Lancer' },
    ],
    sectionsKicker: 'Detailed Priorities',
    sectionsTitle: 'Main Upgrade Pillars',
    cards: [
      { h: 'Chief Gear', s: 'Upgrading the six chief pieces', items: [
        'Prioritize infantry first, then marksmen, then lancers',
        'Mind health and lethality stats, not just the displayed power number',
        'Keep upgrade levels balanced across pieces',
        'Fill all 18 charm slots — never leave a slot empty',
        'In combat: balance infantry, marksman and lancer charms',
        'For more bear damage: prioritize marksman charms',
        'Save charm materials and spend them during development events',
      ]},
      { h: 'Hero Gear', s: 'Gold gear for every troop class', items: [
        'Focus gold gear on 3 core heroes: infantry, marksman, lancer',
        'Infantry: gloves and belt for health',
        'Marksmen: goggles and boots for lethality',
        'Lancers: goggles and boots for lethality',
        'Upgrade key pieces instead of spreading essence stones over everyone',
        'Strengthen 3 heroes with gold gear; mind infantry health and marksman/lancer lethality',
        'Buy legendary gear chests from the arena shop',
        'Buy mithril from the labyrinth shop every week',
      ]},
      { h: 'Charms', s: '18 charm slots and stat balance', items: [
        'Fill all 18 charm slots — never leave a slot empty',
        'In combat, balance infantry, marksman and lancer charms to your needs',
        'If your goal is bear damage, prioritize marksman charms',
        'Save charm materials and use development events for bonus rewards',
        'Strength lives in upgrade quality, not hero count',
      ]},
    ],
    summaryH: 'Summary',
    summary: 'Strengthen 3 heroes with gold gear, mind infantry health and marksman/lancer lethality, and spend resources deliberately. Strength is not how many heroes have gear — it is how well they are upgraded!',
    links: 'Useful links: Buildings and Research under the "Development" sidebar group, and the full gear/charm slot list under "Chief & Gear".',
    quickLinksTitle: 'Related Sections & Tools',
    quickLinks: [
      { to: '/sections/buildings', label: 'Buildings & Requirements', sub: 'Level counts and categories' },
      { to: '/sections/research', label: 'Research & Technologies', sub: 'Branches and levels' },
      { to: '/calculator', label: 'Upgrade Calculator', sub: 'Resource & speedup planning' },
      { to: '/sections/troops', label: 'Army & Troop Tiers', sub: 'Training costs & power' },
    ],
  },
} as const;

const CARD_META = [
  { icon: Crown, accent: 'gold' as const, iconBox: 'bg-[#D6AE63]/12 border-[#D6AE63]/30 text-[#EED9A3]', check: 'text-[#D6AE63]', bar: 'from-[#EED9A3] to-[#B8934A]' },
  { icon: Shield, accent: 'cyan' as const, iconBox: 'bg-[#55C8D9]/12 border-[#55C8D9]/30 text-[#9AE6F2]', check: 'text-[#55C8D9]', bar: 'from-[#55C8D9] to-[#2B8FA3]' },
  { icon: Gem, accent: 'default' as const, iconBox: 'bg-emerald-500/12 border-emerald-400/25 text-emerald-300', check: 'text-emerald-400', bar: 'from-emerald-400 to-emerald-600' },
];

const QUICK_ICONS = [Building2, FlaskConical, Calculator, Swords];
const STAT_ICONS = [Sparkles, Crown, Gem, Shield];
const STAT_ACCENTS = ['cyan', 'gold', 'emerald', 'amber'] as const;

export default function Development() {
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
          <span className="text-[#EED9A3] font-semibold">{c.breadcrumb}</span>
        </nav>

        <ArcticCard variant="gold" hudCorners className="p-6 md:p-8 lg:p-10 relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-start gap-5">
            <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-[#D6AE63]/14 border border-[#D6AE63]/30 flex items-center justify-center shrink-0 text-[#EED9A3]">
              <Crown className="w-6 h-6 md:w-7 md:h-7" strokeWidth={1.8} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#EED9A3]">{c.kicker}</span>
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

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {c.stats.map((st, idx) => (
            <StatTile
              key={st.label}
              icon={STAT_ICONS[idx]}
              label={st.label}
              value={st.value}
              sublabel={st.sub}
              accent={STAT_ACCENTS[idx]}
            />
          ))}
        </div>

        <section>
          <SectionHeading kicker={c.sectionsKicker} title={c.sectionsTitle} />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-5">
            {c.cards.map((card, ci) => {
              const meta = CARD_META[ci] ?? CARD_META[0];
              const Icon = meta.icon;
              return (
                <ArcticCard
                  key={card.h}
                  variant={meta.accent}
                  className="p-5 md:p-6 flex flex-col relative overflow-hidden"
                >
                  <div className="flex items-start justify-between gap-3 mb-5">
                    <div className="flex items-start gap-3 min-w-0">
                      <span className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${meta.iconBox}`}>
                        <Icon className="w-5 h-5" strokeWidth={1.8} />
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-heading font-bold text-lg text-[#F2F6FB] leading-snug">{card.h}</h3>
                        <p className="text-xs text-[#93A5BD] mt-0.5">{card.s}</p>
                      </div>
                    </div>
                    <ActionBadge tone={ci === 0 ? 'gold' : ci === 1 ? 'cyan' : 'emerald'}>
                      <span className="tabular-nums">0{ci + 1}</span>
                    </ActionBadge>
                  </div>

                  <ul className="space-y-2.5 text-[13px] md:text-sm text-[#C8D5E6] leading-relaxed flex-1">
                    {card.items.map((item, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <CheckCircle2 className={`w-4 h-4 mt-0.5 shrink-0 ${meta.check}`} strokeWidth={1.8} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <span
                    aria-hidden
                    className={`absolute bottom-0 inset-x-0 h-[2px] bg-gradient-to-l ${meta.bar} opacity-60`}
                  />
                </ArcticCard>
              );
            })}
          </div>
        </section>

        <ArcticCard variant="cyan" className="p-6 md:p-7">
          <div className="flex items-start gap-3 mb-4">
            <span className="w-9 h-9 rounded-xl bg-[#55C8D9]/12 border border-[#55C8D9]/25 text-[#55C8D9] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </span>
            <div>
              <h3 className="font-heading font-bold text-lg text-[#F2F6FB]">{c.summaryH}</h3>
              <p className="mt-1.5 text-sm text-[#DCE8F5] leading-relaxed">{c.summary}</p>
              <p className="mt-2 text-xs text-[#93A5BD] leading-relaxed">{c.links}</p>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-white/[0.08]">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#7A8FA9] mb-3">{c.quickLinksTitle}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {c.quickLinks.map((ql, idx) => {
                const Icon = QUICK_ICONS[idx];
                return (
                  <Link
                    key={ql.to}
                    to={ql.to}
                    className="group rounded-xl bg-[#070C16]/80 border border-white/[0.08] hover:border-[#55C8D9]/45 px-4 py-3 flex items-center gap-3 transition-colors"
                  >
                    <span className="w-8 h-8 rounded-lg bg-[#55C8D9]/10 text-[#55C8D9] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-bold text-[#F2F6FB] group-hover:text-[#9AE6F2] transition-colors truncate">
                        {ql.label}
                      </span>
                      <span className="block text-[11px] text-[#7A8FA9] truncate">{ql.sub}</span>
                    </span>
                    <Crumb className="w-3.5 h-3.5 text-[#5D718C] group-hover:text-[#55C8D9] shrink-0" />
                  </Link>
                );
              })}
            </div>
          </div>
        </ArcticCard>
      </div>
    </Layout>
  );
}
