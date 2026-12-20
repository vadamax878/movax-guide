import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Database,
  Hammer,
  Info,
  Lightbulb,
  PawPrint,
  Swords,
} from 'lucide-react';
import Layout from '../components/layout/Layout';
import GameImage from '../components/ui/GameImage';
import { PET_IMAGES } from '../data/imageMap';
import { useLang } from '../i18n';

const COPY = {
  ar: {
    breadcrumbHome: 'الرئيسية',
    breadcrumb: 'الحيوانات الأليفة',
    kicker: 'دليل الحيوانات الأليفة',
    badge: 'إرشاد مجتمعي',
    title: 'الحيوانات الأليفة – وايت أوت سيرفايفل',
    intro: 'دليل شامل للحيوانات الأليفة، مهاراتها، ومتى يستخدم كل حيوان للاستفادة القصوى. النصائح التالية إرشاد لعب مجتمعي؛ أرقام الحيوانات ومهاراتها الموثقة في قسم «الحيوانات الأليفة — المهارات والتطوير».',
    statsCta: 'عرض الأرقام الموثقة للحيوانات',
    statSupport: 'حيوانات التطوير والموارد',
    statCombat: 'حيوانات القتال والحروب',
    statEvents: 'تشكيلات الأحداث',
    statTips: 'نصائح استخدام',
    supportH: 'حيوانات التطوير والموارد',
    supportKicker: 'الدعم الاقتصادي',
    support: [
      { id: 'cave-hyena', name: 'ضبع الكهف', skill: 'يقلل وقت البناء', usage: 'استخدمه قبل تطوير المباني الكبيرة' },
      { id: 'arctic-wolf', name: 'ذئب القطب الشمالي', skill: 'يرجع جزء من طاقة الحاكم', usage: 'استخدمه قبل صيد الوحوش أو تنفيذ المهام المستهلكة للطاقة' },
      { id: 'musk-ox', name: 'ثور المسك', skill: 'يجمع موارد المنجم البري فورًا', usage: 'اختر منجم بمستوى عالٍ للاستفادة بأكبر كمية موارد' },
      { id: 'giant-tapir', name: 'التابير العملاق', skill: 'يعطيك طعام للحيوانات الأليفة', usage: 'استخدمه باستمرار لتطوير باقي الحيوانات' },
      { id: 'giant-elk', name: 'الأيل العملاق', skill: 'يعطيك مكافآت من خلال البحث عن الأغراض المفقودة', usage: 'استخدمه باستمرار لجمع موارد ومكافآت إضافية' },
    ],
    combatH: 'حيوانات القتال والحروب',
    combatKicker: 'العمليات العسكرية',
    combat: [
      { id: 'titan-roc', name: 'الرخ الضخم', skill: 'يقلل صحة قوات العدو', usage: 'استخدمه في الحروب والمعارك الكبيرة' },
      { id: 'snow-leopard', name: 'نمر الثلج', skill: 'يزيد سرعة المسيرة ويقلل فتك قوات العدو', usage: 'مفيد جدًا في حرب القلعة والمسبك والتنقل بين المنشآت' },
      { id: 'cave-lion', name: 'أسد الكهف', skill: 'يزيد هجوم القوات', usage: 'استخدمه قبل الهجمات والحشود ومعارك القلعة' },
      { id: 'snow-ape', name: 'قرد الثلج', skill: 'يزيد سعة المسيرة', usage: 'فعّله قبل الهجوم أو الانضمام للحشود' },
      { id: 'iron-rhino', name: 'وحيد القرن الحديدي', skill: 'يزيد سعة الحشد', usage: 'مهم جدًا لقائد الحشد، فعّله قبل فتح الحشد' },
      { id: 'saber-tooth-tiger', name: 'نمر شاحذ الأسنان', skill: 'يزيد فتك القوات (الضرر للعدو)', usage: 'استخدمه في المعارك المهمة لزيادة قوة هجومك' },
      { id: 'mammoth', name: 'الماموث', skill: 'يزيد دفاع القوات', usage: 'استخدمه في الدفاع عن المدن والمنشآت والمعارك الكبيرة' },
      { id: 'frost-gorilla', name: 'غوريلا الصقيع', skill: 'يزيد صحة القوات', usage: 'استخدمه لزيادة قدرة القوات على الصمود في المعارك' },
      { id: 'frostscale-chameleon', name: 'الحرباء ذات الحراشف الجليدية', skill: 'يقلل دفاع القوات المعادية', usage: 'استخدمه لتضعيف دفاعات العدو في المعارك المهمة' },
    ],
    eventsH: 'الحيوانات المناسبة لكل حدث',
    eventsKicker: 'توصيات سريعة',
    events: [
      { event: 'دب الصيد', pets: 'الأسد + النمر شاحذ الأسنان + الرخ' },
      { event: 'حرب القلعة', pets: 'الأسد + النمر شاحذ الأسنان + قرد الثلج' },
      { event: 'المسبك', pets: 'الأسد + النمر شاحذ الأسنان + نمر الثلج' },
      { event: 'قيادة الحشد', pets: 'وحيد القرن + حيوانات زيادة القوة' },
      { event: 'الدفاع عن المنشآت', pets: 'الماموث + الرخ + الأسد' },
    ],
    tipsH: 'نصائح مهمة',
    tips: [
      'لا تستخدم مهارات الحيوانات بشكل عشوائي، وفّرها للأحداث والمعارك المهمة',
      'طوّر التابير باستمرار لأنه يساعدك على جمع طعام أكثر',
      'اهتم بتطوير الحيوانات القتالية لأنها تفرق في قوة جيشك',
      'لو أنت قائد حشد، اهتم بوحيد القرن الحديدي',
      'لو تشارك في حروب كثيرة، اهتم بالأسد والنمر شاحذ الأسنان',
      'فعّل مهارات القتال قبل المعركة مباشرة لتستفيد من مدتها بالكامل',
    ],
  },
  en: {
    breadcrumbHome: 'Home',
    breadcrumb: 'Pets',
    kicker: 'Pets Guide',
    badge: 'Community Guidance',
    title: 'Pets – Whiteout Survival',
    intro: 'A complete pets guide: their skills and when to use each one. The tips below are community gameplay guidance; documented pet stats and skills are under "Pets — Skills & Growth".',
    statsCta: 'View documented pet stats',
    statSupport: 'Development & Resource Pets',
    statCombat: 'Combat & War Pets',
    statEvents: 'Event Loadouts',
    statTips: 'Usage Tips',
    supportH: 'Development & Resource Pets',
    supportKicker: 'Economy Support',
    support: [
      { id: 'cave-hyena', name: 'Cave Hyena', skill: 'Reduces construction time', usage: 'Use it before upgrading large buildings' },
      { id: 'arctic-wolf', name: 'Arctic Wolf', skill: 'Refunds part of chief energy', usage: 'Use it before beast hunts or energy-costing tasks' },
      { id: 'musk-ox', name: 'Musk Ox', skill: 'Instantly gathers a wild mine\'s resources', usage: 'Pick a high-level mine for the biggest haul' },
      { id: 'giant-tapir', name: 'Giant Tapir', skill: 'Grants pet food', usage: 'Use it constantly to raise your other pets' },
      { id: 'giant-elk', name: 'Giant Elk', skill: 'Rewards from searching for lost items', usage: 'Use it constantly for extra resources and rewards' },
    ],
    combatH: 'Combat & War Pets',
    combatKicker: 'Military Operations',
    combat: [
      { id: 'titan-roc', name: 'Titan Roc', skill: 'Reduces enemy troop health', usage: 'Use it in wars and large battles' },
      { id: 'snow-leopard', name: 'Snow Leopard', skill: 'Raises march speed, reduces enemy lethality', usage: 'Very useful in castle/foundry wars and moving between facilities' },
      { id: 'cave-lion', name: 'Cave Lion', skill: 'Raises troop attack', usage: 'Use it before attacks, rallies and castle battles' },
      { id: 'snow-ape', name: 'Snow Ape', skill: 'Raises march capacity', usage: 'Activate it before attacking or joining rallies' },
      { id: 'iron-rhino', name: 'Iron Rhino', skill: 'Raises rally capacity', usage: 'Essential for rally leaders — activate before opening a rally' },
      { id: 'saber-tooth-tiger', name: 'Saber-tooth Tiger', skill: 'Raises troop lethality (damage to enemies)', usage: 'Use it in key battles to boost your attack power' },
      { id: 'mammoth', name: 'Mammoth', skill: 'Raises troop defense', usage: 'Use it defending cities and facilities and in large battles' },
      { id: 'frost-gorilla', name: 'Frost Gorilla', skill: 'Raises troop health', usage: 'Use it to boost troop survivability in battles' },
      { id: 'frostscale-chameleon', name: 'Frostscale Chameleon', skill: 'Reduces enemy troop defense', usage: 'Use it to weaken enemy defenses in key battles' },
    ],
    eventsH: 'Best Pets per Event',
    eventsKicker: 'Quick Loadouts',
    events: [
      { event: 'Bear Hunt', pets: 'Lion + Saber-tooth Tiger + Roc' },
      { event: 'Castle War', pets: 'Lion + Saber-tooth Tiger + Snow Ape' },
      { event: 'Foundry', pets: 'Lion + Saber-tooth Tiger + Snow Leopard' },
      { event: 'Rally Leader', pets: 'Iron Rhino + power pets' },
      { event: 'Facility Defense', pets: 'Mammoth + Roc + Lion' },
    ],
    tipsH: 'Important Tips',
    tips: [
      'Don\'t burn pet skills randomly — save them for important events and battles',
      'Keep raising the Tapir: it helps you gather more pet food',
      'Invest in combat pets — they make a real difference to army strength',
      'Rally leaders: prioritize the Iron Rhino',
      'Frequent war players: prioritize the Cave Lion and Saber-tooth Tiger',
      'Activate combat skills right before battle to use their full duration',
    ],
  },
} as const;

type ReactNode = React.ReactNode;

function ArcticCard({
  children,
  variant = 'default',
  interactive = false,
  hudCorners = false,
  className = '',
}: {
  children?: ReactNode;
  variant?: 'default' | 'gold' | 'cyan' | 'subtle';
  interactive?: boolean;
  hudCorners?: boolean;
  className?: string;
}) {
  const VARIANT_CLASSES: Record<string, string> = {
    default: 'arctic-panel',
    gold: 'arctic-panel-gold',
    cyan: 'arctic-panel-cyan',
    subtle: 'bg-[#0B1322]/75 border border-white/[0.06]',
  };
  return (
    <div
      className={`rounded-2xl ${VARIANT_CLASSES[variant]} ${interactive ? 'arctic-panel-interactive' : ''} ${hudCorners ? 'arctic-hud-corner' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

function ActionBadge({
  children,
  tone = 'slate',
  className = '',
}: {
  children?: ReactNode;
  tone?: 'cyan' | 'gold' | 'emerald' | 'sky' | 'amber' | 'violet' | 'slate' | 'rose';
  className?: string;
}) {
  const TONE_CLASSES: Record<string, string> = {
    cyan: 'bg-[#55C8D9]/12 text-[#9AE6F2] border-[#55C8D9]/30',
    gold: 'bg-[#D6AE63]/14 text-[#EED9A3] border-[#D6AE63]/35',
    emerald: 'bg-emerald-500/12 text-emerald-300 border-emerald-400/25',
    sky: 'bg-sky-500/12 text-sky-300 border-sky-400/25',
    amber: 'bg-amber-500/12 text-amber-300 border-amber-400/25',
    violet: 'bg-violet-500/12 text-violet-300 border-violet-400/25',
    slate: 'bg-white/[0.06] text-[#B6C5D8] border-white/10',
    rose: 'bg-rose-500/12 text-rose-300 border-rose-400/25',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold leading-5 whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

type Accent = 'cyan' | 'gold' | 'emerald' | 'amber' | 'rose';

function StatTile({
  icon: Icon,
  label,
  value,
  accent = 'cyan',
  className = '',
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  value: string | number;
  accent?: Accent;
  className?: string;
}) {
  const ACCENT_STYLES: Record<Accent, { iconBox: string; bar: string; value: string }> = {
    cyan: {
      iconBox: 'bg-[#55C8D9]/10 border-[#55C8D9]/25 text-[#55C8D9]',
      bar: 'from-[#55C8D9] to-[#2B8FA3]',
      value: 'text-[#E8F8FB]',
    },
    gold: {
      iconBox: 'bg-[#D6AE63]/10 border-[#D6AE63]/30 text-[#EED9A3]',
      bar: 'from-[#EED9A3] to-[#B8934A]',
      value: 'text-[#F5E6BE]',
    },
    emerald: {
      iconBox: 'bg-emerald-500/10 border-emerald-400/25 text-emerald-300',
      bar: 'from-emerald-400 to-emerald-600',
      value: 'text-emerald-50',
    },
    amber: {
      iconBox: 'bg-amber-500/10 border-amber-400/25 text-amber-300',
      bar: 'from-amber-400 to-amber-600',
      value: 'text-amber-50',
    },
    rose: {
      iconBox: 'bg-rose-500/10 border-rose-400/25 text-rose-300',
      bar: 'from-rose-400 to-rose-600',
      value: 'text-rose-50',
    },
  };
  const s = ACCENT_STYLES[accent];
  return (
    <div
      className={`arctic-panel arctic-panel-interactive relative overflow-hidden rounded-2xl p-4 md:p-5 flex flex-col gap-3 ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={`inline-flex items-center justify-center w-9 h-9 rounded-xl border ${s.iconBox} shrink-0`}>
          <Icon className="w-4 h-4" strokeWidth={1.9} />
        </span>
      </div>
      <div>
        <p className={`font-heading font-extrabold text-2xl md:text-[30px] leading-none tracking-tight tabular-nums ${s.value}`}>
          {value}
        </p>
        <p className="mt-2 text-xs md:text-[13px] font-semibold text-[#C8D5E6]">{label}</p>
      </div>
      <span
        className={`absolute bottom-0 inset-x-0 h-[2px] bg-gradient-to-l ${s.bar} opacity-65`}
        aria-hidden
      />
    </div>
  );
}

function SectionHeading({
  kicker,
  title,
  trailing,
  className = '',
}: {
  kicker?: string;
  title: string;
  trailing?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap items-end justify-between gap-3 mb-4 ${className}`}>
      <div className="min-w-0">
        {kicker && (
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#55C8D9] mb-1">
            {kicker}
          </p>
        )}
        <h2 className="font-heading font-bold text-lg md:text-xl text-[#F2F6FB] tracking-tight">
          {title}
        </h2>
      </div>
      {trailing ? (
        trailing
      ) : null}
    </div>
  );
}

function PetGrid({
  items,
  tone,
}: {
  items: ReadonlyArray<{ id: string; name: string; skill: string; usage: string }>;
  tone: 'gold' | 'emerald';
}) {
  const skillText = tone === 'gold' ? 'text-[#EED9A3]' : 'text-emerald-300';
  const imgRing = tone === 'gold' ? 'border-[#D6AE63]/20' : 'border-emerald-400/20';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {items.map((pet) => (
        <ArcticCard key={pet.id} interactive className="p-4 flex flex-col gap-3">
          <div className="flex items-center gap-3.5">
            <div className={`w-16 h-16 rounded-2xl bg-[#070C16]/90 border ${imgRing} overflow-hidden shrink-0`}>
              <GameImage
                src={PET_IMAGES[pet.id]}
                alt={pet.name}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="font-heading font-bold text-base text-[#F2F6FB] leading-snug">{pet.name}</h4>
              <p className={`${skillText} text-xs font-semibold mt-1 leading-snug`}>{pet.skill}</p>
            </div>
          </div>
          <p className="text-[13px] text-[#B6C5D8] leading-relaxed pt-2 border-t border-white/[0.06] flex-1">{pet.usage}</p>
        </ArcticCard>
      ))}
    </div>
  );
}

export default function Pets() {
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
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-col md:flex-row md:items-start gap-5 max-w-3xl">
              <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-[#55C8D9]/12 border border-[#55C8D9]/30 flex items-center justify-center shrink-0 text-[#55C8D9]">
                <PawPrint className="w-6 h-6 md:w-7 md:h-7" strokeWidth={1.8} />
              </div>
              <div className="min-w-0">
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
                <p className="mt-3 text-sm md:text-[15px] text-[#B6C5D8] leading-relaxed">
                  {c.intro}
                </p>
              </div>
            </div>
            <Link
              to="/sections/pets"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#55C8D9]/12 border border-[#55C8D9]/35 hover:bg-[#55C8D9]/20 text-[#9AE6F2] text-xs font-bold px-4 py-2.5 transition-colors shrink-0"
            >
              <Database className="w-4 h-4" />
              <span>{c.statsCta}</span>
            </Link>
          </div>
        </ArcticCard>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          <StatTile icon={Hammer} label={c.statSupport} value={c.support.length} accent="gold" />
          <StatTile icon={Swords} label={c.statCombat} value={c.combat.length} accent="emerald" />
          <StatTile icon={Crosshair} label={c.statEvents} value={c.events.length} accent="cyan" />
          <StatTile icon={Lightbulb} label={c.statTips} value={c.tips.length} accent="amber" />
        </div>

        <section>
          <SectionHeading
            kicker={c.supportKicker}
            title={c.supportH}
            trailing={
              <ActionBadge tone="gold">
                <Hammer className="w-3 h-3" />
                <span className="tabular-nums">{c.support.length}</span>
              </ActionBadge>
            }
          />
          <PetGrid items={c.support} tone="gold" />
        </section>

        <section>
          <SectionHeading
            kicker={c.combatKicker}
            title={c.combatH}
            trailing={
              <ActionBadge tone="emerald">
                <Swords className="w-3 h-3" />
                <span className="tabular-nums">{c.combat.length}</span>
              </ActionBadge>
            }
          />
          <PetGrid items={c.combat} tone="emerald" />
        </section>

        <section>
          <SectionHeading kicker={c.eventsKicker} title={c.eventsH} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {c.events.map((item, i) => (
              <ArcticCard key={item.event} variant="subtle" className="p-5 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-heading font-bold text-base text-[#EED9A3] flex items-center gap-2">
                    <Crosshair className="w-4 h-4 text-[#D6AE63] shrink-0" />
                    <span>{item.event}</span>
                  </h4>
                  <ActionBadge tone="slate"><span className="tabular-nums">0{i + 1}</span></ActionBadge>
                </div>
                <p className="text-sm text-[#DCE8F5] leading-relaxed">{item.pets}</p>
              </ArcticCard>
            ))}
          </div>
        </section>

        <ArcticCard variant="subtle" className="p-5 md:p-6">
          <div className="flex items-center gap-2.5 mb-4">
            <span className="w-9 h-9 rounded-xl bg-amber-500/12 border border-amber-400/25 text-amber-300 flex items-center justify-center shrink-0">
              <Lightbulb className="w-4 h-4" />
            </span>
            <h3 className="font-heading font-bold text-lg text-[#F2F6FB]">{c.tipsH}</h3>
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[13px] md:text-sm text-[#C8D5E6] leading-relaxed">
            {c.tips.map((tip, i) => (
              <li
                key={i}
                className="flex items-start gap-2.5 rounded-xl bg-[#070C16]/70 border border-white/[0.06] px-3.5 py-3"
              >
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" aria-hidden />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </ArcticCard>
      </div>
    </Layout>
  );
}
