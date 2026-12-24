import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Shield,
  Target,
  Users,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import Layout from '../components/layout/Layout';
import ArcticCard from '../components/ui/ArcticCard';
import ActionBadge from '../components/ui/ActionBadge';
import GameImage from '../components/ui/GameImage';
import { useLang } from '../i18n';
import { SOLO_EVENTS } from '../data/soloEvents';
import { EVENT_IMAGES } from '../data/imageMap';

interface EventSectionMeta {
  key: string;
  icon: typeof Shield;
  label: string;
  labelEn: string;
  desc: string;
  descEn: string;
  tone: 'default' | 'gold' | 'cyan' | 'subtle';
}

const EVENT_SECTIONS: EventSectionMeta[] = [
  {
    key: 'solo',
    icon: Target,
    label: 'الفعاليات الفردية',
    labelEn: 'Solo Events',
    desc: 'فعاليات منافسة فردية بين اللاعبين مع مكافآت شخصية ومناحل متدرجة',
    descEn: 'Individual competitive events with personal rewards and milestone tiers',
    tone: 'cyan',
  },
  {
    key: 'alliance',
    icon: Users,
    label: 'فعاليات التحالف',
    labelEn: 'Alliance Events',
    desc: 'فعاليات تعاونية وتنافسية بين التحالفات مع تنسيق جماعي ومكافآت مشتركة',
    descEn: 'Cooperative and competitive alliance events with group coordination and shared rewards',
    tone: 'gold',
  },
  {
    key: 'rookie',
    icon: GraduationCap,
    label: 'فعاليات المبتدئين وعمر المقاطعة',
    labelEn: 'Rookie & State-Age Events',
    desc: 'فعاليات مخصصة للاعبين الجدد والمقاطعات في مراحلها المبكرة من التطوير',
    descEn: 'Events for new players and states in early development stages',
    tone: 'subtle',
  },
  {
    key: 'holiday',
    icon: Sparkles,
    label: 'الفعاليات الموسمية والخاصة',
    labelEn: 'Holiday & Special Events',
    desc: 'فعاليات موسمية وعطلات خاصة بطابع بصري ومكافآت محدودة الوقت',
    descEn: 'Seasonal and holiday events with themed visuals and limited-time rewards',
    tone: 'cyan',
  },
];

const SECTION_ICONS: Record<string, typeof Target> = {
  solo: Target,
  alliance: Users,
  rookie: GraduationCap,
  holiday: Sparkles,
};

const SECTION_BANNERS: Record<string, string[]> = {
  solo: ['lucky-wheel', 'hall-of-chiefs', 'king-of-icefield'],
  alliance: ['alliance-championship', 'foundry-battle', 'frostdragon-tyrant'],
  rookie: ['beast-whisperer', 'city-development', 'grow-your-heroes'],
  holiday: ['frosty-fortune-skin-event', 'romance-season', 'vault-of-enigma'],
};

function countByType(type: string): number {
  return SOLO_EVENTS.filter((e) => e.type === type).length;
}

export default function EventsIndex() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const Crumb = ar ? ChevronLeft : ChevronRight;

  const sectionsWithCounts = useMemo(
    () =>
      EVENT_SECTIONS.map((s) => ({
        ...s,
        count: countByType(s.key),
      })),
    []
  );
  const totalEvents = useMemo(() => SOLO_EVENTS.length, []);

  return (
    <Layout>
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-[#7A8FA9]" aria-label={ar ? 'مسار التصفح' : 'Breadcrumb'}>
        <Link to="/" className="hover:text-[#F2F6FB] transition-colors">{ar ? 'الرئيسية' : 'Home'}</Link>
        <Crumb className="w-3.5 h-3.5 text-[#5D718C]" />
        <span className="text-[#EED9A3] font-semibold">{ar ? 'موسوعة الفعاليات' : 'Events Encyclopedia'}</span>
      </nav>

      <ArcticCard variant="gold" hudCorners className="p-6 md:p-8 mb-6 relative overflow-hidden">
        <div
          className="absolute -top-24 -end-16 w-72 h-72 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(85,200,217,0.14) 0%, transparent 70%)' }}
          aria-hidden
        />
        <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <ActionBadge tone="cyan">
                <Shield className="w-3 h-3" />
                {ar ? 'قاعدة بيانات الفعاليات' : 'Events Database'}
              </ActionBadge>
              <ActionBadge tone="gold" className="tabular-nums">
                {ar ? `إجمالي: ${totalEvents} فعالية` : `Total: ${totalEvents} events`}
              </ActionBadge>
            </div>
            <h1 className="font-heading font-extrabold text-3xl md:text-4xl text-white tracking-tight">
              {ar ? 'موسوعة الفعاليات' : 'Events Encyclopedia'}
            </h1>
            <p className="mt-2 max-w-2xl text-xs md:text-sm leading-6 text-[#93A5BD]">
              {ar
                ? 'استعرض الفعاليات مقسمة حسب نوع المشاركة: فردية، تحالفية، مبتدئين، وموسمية. اختر قسمًا لعرض فعالياته فقط.'
                : 'Browse events organized by participation type: Solo, Alliance, Rookie & State-Age, and Holiday & Special. Select a section to view only its events.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to="/events/category/solo"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#D6AE63]/14 border border-[#D6AE63]/35 px-4 py-2 text-xs font-bold text-[#EED9A3] hover:bg-[#D6AE63]/22 transition-colors"
            >
              <Target className="w-3.5 h-3.5" />
              {ar ? 'بدءًا بالفعاليات الفردية' : 'Start with Solo Events'}
            </Link>
          </div>
        </div>
      </ArcticCard>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {sectionsWithCounts.map((section) => {
          const Icon = SECTION_ICONS[section.key];
          return (
            <Link
              key={section.key}
              to={`/events/category/${section.key}`}
              className="group block"
            >
              <ArcticCard variant={section.tone} interactive className="p-0 overflow-hidden flex flex-col h-full">
                <div className="relative h-40 bg-[#070C16] overflow-hidden">
                  <div className="absolute inset-0 grid grid-cols-3">
                    {SECTION_BANNERS[section.key].map((slug) => (
                      <GameImage
                        key={slug}
                        src={EVENT_IMAGES[slug]}
                        alt=""
                        className="w-full h-full object-cover opacity-80"
                      />
                    ))}
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#05080F] via-[#05080F]/25 to-transparent" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="w-12 h-12 rounded-2xl bg-[#070C16]/85 border border-white/15 backdrop-blur-sm flex items-center justify-center">
                      <Icon className="w-6 h-6 text-[#9AE6F2]" />
                    </span>
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-heading font-bold text-lg text-[#F2F6FB] leading-tight group-hover:text-[#9AE6F2] transition-colors">
                      {ar ? section.label : section.labelEn}
                    </h3>
                    <ActionBadge
                      tone={section.tone as any}
                      className="text-[10px]"
                    >
                      {section.count}
                    </ActionBadge>
                  </div>
                  <p className="text-[12px] text-[#93A5BD] line-clamp-2 mb-3 flex-1">
                    {ar ? section.desc : section.descEn}
                  </p>
                  <div className="mt-auto flex items-center gap-2 pt-4 border-t border-white/[0.06]">
                    <span className="text-[11px] font-bold text-[#55C8D9]">
                      {ar ? 'عرض فعاليات القسم' : 'View section events'}
                    </span>
                    <ChevronRight className="w-3 h-3 text-[#55C8D9]" />
                  </div>
                </div>
              </ArcticCard>
            </Link>
          );
        })}
      </div>

      <ArcticCard variant="subtle" className="mt-8 p-4 md:p-6">
        <div className="flex flex-wrap items-center gap-3 text-xs text-[#7A8FA9]">
          <Shield className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>
{ar
                ? 'جميع البيانات موثقة من مصادر مجتمع اللعبة. اظهر صفحة كل فعالية لحالة التحقق ودليل اللعب.'
                : 'All data is documented from community sources. Each event page shows its verification status and practical guidance.'}
          </span>
        </div>
      </ArcticCard>
    </Layout>
  );
}
