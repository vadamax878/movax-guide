import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  GraduationCap,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  X,
} from 'lucide-react';
import Layout from '../components/layout/Layout';
import ArcticCard from '../components/ui/ArcticCard';
import ActionBadge from '../components/ui/ActionBadge';
import GameImage from '../components/ui/GameImage';
import { useLang } from '../i18n';
import { SOLO_EVENTS } from '../data/soloEvents';
import { EVENT_IMAGES } from '../data/imageMap';

interface SectionMeta {
  key: string;
  label: string;
  labelEn: string;
  desc: string;
  descEn: string;
  tone: 'default' | 'gold' | 'cyan' | 'subtle';
}

const SECTIONS: Record<string, SectionMeta> = {
  solo: {
    key: 'solo',
    label: 'الفعاليات الفردية',
    labelEn: 'Solo Events',
    desc: 'فعاليات منافسة فردية بين اللاعبين مع مكافآت شخصية ومناحل متدرجة',
    descEn: 'Individual competitive events with personal rewards and milestone tiers',
    tone: 'cyan',
  },
  alliance: {
    key: 'alliance',
    label: 'فعاليات التحالف',
    labelEn: 'Alliance Events',
    desc: 'فعاليات تعاونية وتنافسية بين التحالفات مع تنسيق جماعي ومكافآت مشتركة',
    descEn: 'Cooperative and competitive alliance events with group coordination and shared rewards',
    tone: 'gold',
  },
  rookie: {
    key: 'rookie',
    label: 'فعاليات المبتدئين وعمر المقاطعة',
    labelEn: 'Rookie & State-Age Events',
    desc: 'فعاليات مخصصة للاعبين الجدد والمقاطعات في مراحلها المبكرة من التطوير',
    descEn: 'Events for new players and states in early development stages',
    tone: 'subtle',
  },
  holiday: {
    key: 'holiday',
    label: 'الفعاليات الموسمية والخاصة',
    labelEn: 'Holiday & Special Events',
    desc: 'فعاليات موسمية وعطلات خاصة بطابع بصري ومكافآت محدودة الوقت',
    descEn: 'Seasonal and holiday events with themed visuals and limited-time rewards',
    tone: 'cyan',
  },
};

const VERIFICATION_BADGE: Record<string, { tone: string; label: string }> = {
  confirmed: { tone: 'emerald', label: 'مؤكد' },
  'community-verified': { tone: 'cyan', label: 'موثق من المجتمع' },
  'version-dependent': { tone: 'amber', label: 'يعتمد على الإصدار' },
  'state-age-dependent': { tone: 'amber', label: 'يعتمد على عمر المقاطعة' },
  unverified: { tone: 'slate', label: 'غير مؤكد' },
};

const SECTION_ICONS: Record<string, typeof Target> = {
  solo: Target,
  alliance: Users,
  rookie: GraduationCap,
  holiday: Sparkles,
};

const CADENCE_LABELS: Record<string, { ar: string; en: string }> = {
  'bi-weekly': { ar: 'أسبوعان', en: 'Bi-weekly' },
  monthly: { ar: 'شهري', en: 'Monthly' },
  weekly: { ar: 'أسبوعي', en: 'Weekly' },
  permanent: { ar: 'دائم', en: 'Permanent' },
  irregular: { ar: 'غير منتظم', en: 'Irregular' },
  'rookie-only': { ar: 'للمبتدئين فقط', en: 'Rookie-only' },
};

export default function EventsSection() {
  const { type } = useParams();
  const { lang } = useLang();
  const ar = lang === 'ar';
  const Crumb = ar ? ChevronLeft : ChevronRight;
  const [searchQuery, setSearchQuery] = useState('');

  const section = SECTIONS[type ?? ''];
  const isValidSection = !!section;

  const sectionEvents = useMemo(() => {
    if (!type || !isValidSection) return [];
    return SOLO_EVENTS.filter((e) => e.type === type);
  }, [type, isValidSection]);

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return sectionEvents;
    const q = searchQuery.toLowerCase();
    return sectionEvents.filter((e) => {
      const name = ar ? e.nameAr : e.name;
      const desc = ar ? e.descriptionAr : e.description;
      return name.toLowerCase().includes(q) || desc.toLowerCase().includes(q);
    });
  }, [sectionEvents, searchQuery, ar, lang]);

  if (!isValidSection) {
    return (
      <Layout>
        <nav className="mb-4 flex items-center gap-1.5 text-xs text-[#7A8FA9]" aria-label={ar ? 'مسار التصفح' : 'Breadcrumb'}>
          <Link to="/" className="hover:text-[#F2F6FB] transition-colors">{ar ? 'الرئيسية' : 'Home'}</Link>
          <Crumb className="w-3.5 h-3.5 text-[#5D718C]" />
          <Link to="/events" className="hover:text-[#9AE6F2] transition-colors">{ar ? 'موسوعة الفعاليات' : 'Events Encyclopedia'}</Link>
          <Crumb className="w-3.5 h-3.5 text-[#5D718C]" />
          <span className="text-[#EED9A3] font-semibold">{ar ? 'قسم غير معروف' : 'Unknown Section'}</span>
        </nav>
        <ArcticCard variant="gold" hudCorners className="p-8 md:p-12 text-center max-w-lg w-full mx-auto">
          <h1 className="font-heading font-extrabold text-3xl text-[#F2F6FB] mb-3">{ar ? 'قسم غير متاح' : 'Section Not Available'}</h1>
          <p className="text-[#93A5BD] text-sm leading-relaxed mb-7">
            {ar ? 'القسم المطلوب غير موجود في موسوعة الفعاليات.' : 'The requested section is not available in the Events Encyclopedia.'}
          </p>
          <Link
            to="/events"
            className="inline-flex items-center gap-2 rounded-xl bg-[#D6AE63]/14 border border-[#D6AE63]/35 px-5 py-2.5 text-xs font-bold text-[#EED9A3] hover:bg-[#D6AE63]/22 transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            {ar ? 'العودة إلى الموسوعة' : 'Back to Encyclopedia'}
          </Link>
        </ArcticCard>
      </Layout>
    );
  }

  const SectionIcon = SECTION_ICONS[section!.key] ?? ShieldCheck;

  return (
    <Layout>
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-[#7A8FA9]" aria-label={ar ? 'مسار التصفح' : 'Breadcrumb'}>
        <Link to="/" className="hover:text-[#F2F6FB] transition-colors">{ar ? 'الرئيسية' : 'Home'}</Link>
        <Crumb className="w-3.5 h-3.5 text-[#5D718C]" />
        <Link to="/events" className="hover:text-[#9AE6F2] transition-colors">{ar ? 'موسوعة الفعاليات' : 'Events Encyclopedia'}</Link>
        <Crumb className="w-3.5 h-3.5 text-[#5D718C]" />
        <span className="text-[#EED9A3] font-semibold">{ar ? section!.label : section!.labelEn}</span>
      </nav>

      <ArcticCard variant={section.tone} hudCorners className="p-6 md:p-8 mb-6 relative overflow-hidden">
        <div
          className="absolute -top-24 -end-16 w-72 h-72 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(85,200,217,0.14) 0%, transparent 70%)' }}
          aria-hidden
        />
        <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <ActionBadge tone={section.tone === 'subtle' || section.tone === 'default' ? 'slate' : section.tone}>
                <SectionIcon className="w-3 h-3" />
                {ar ? section.label : section.labelEn}
              </ActionBadge>
              <ActionBadge tone="gold" className="tabular-nums">
                {ar ? `إجمالي: ${sectionEvents.length} فعالية` : `Total: ${sectionEvents.length} events`}
              </ActionBadge>
            </div>
            <h1 className="font-heading font-extrabold text-3xl md:text-4xl text-white tracking-tight">
              {ar ? section.label : section.labelEn}
            </h1>
            <p className="mt-2 max-w-2xl text-xs md:text-sm leading-6 text-[#93A5BD]">
              {ar ? section.desc : section.descEn}
            </p>
          </div>
        </div>
      </ArcticCard>

      <div className="lg:col-span-4 mb-6">
        <ArcticCard className="p-4 md:p-5">
          <div className="flex items-center gap-2 mb-3">
            <Search className="w-4 h-4 text-[#55C8D9]" />
            <h2 className="font-heading font-bold text-base text-[#F2F6FB]">
              {ar ? 'البحث داخل القسم' : 'Search within section'}
            </h2>
          </div>
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={ar ? 'ابحث بالاسم العربي أو الوصف…' : 'Search by event name or description…'}
              className="w-full bg-[#070C16]/80 border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-[#DCE8F5] focus:border-[#55C8D9]/50 focus:ring-1 focus:ring-[#55C8D9]/30 outline-none transition-colors dir-auto"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#93A5BD] hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </ArcticCard>
      </div>

      <div className="mb-4 text-xs text-[#93A5BD]">
        {ar
          ? `عرض ${filtered.length} من ${sectionEvents.length} فعالية`
          : `Showing ${filtered.length} of ${sectionEvents.length} events`}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-12 text-center">
            <ActionBadge tone="slate">
              <Search className="w-5 h-5" />
              <span>{ar ? 'لا نتائج' : 'No results'}</span>
            </ActionBadge>
            <p className="mt-3 text-[#93A5BD]">
              {ar ? 'لا توجد فعاليات تطابق بحثك داخل هذا القسم.' : 'No events match your search within this section.'}
            </p>
          </div>
        ) : (
          filtered.map((event) => (
            <EventCard key={event.slug} event={event} ar={ar} />
          ))
        )}
      </div>
    </Layout>
  );
}

interface EventCardProps {
  event: typeof SOLO_EVENTS[number];
  ar: boolean;
}

function EventCard({ event, ar }: EventCardProps) {
  const title = ar ? event.nameAr : event.name;
  const ver = VERIFICATION_BADGE[event.verificationStatus ?? 'unverified'];
  const Crumb = ar ? ChevronLeft : ChevronRight;

  return (
    <Link
      to={`/events/${event.slug}`}
      className="group block"
    >
      <ArcticCard variant="default" interactive className="p-0 overflow-hidden flex flex-col h-full">
        <div className="relative h-32 bg-[#070C16]/60 overflow-hidden">
          <GameImage
            src={EVENT_IMAGES[event.slug]}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute top-2 right-2 flex flex-col gap-1">
            <ActionBadge tone={ver.tone as 'cyan' | 'gold' | 'emerald' | 'sky' | 'amber' | 'violet' | 'slate' | 'rose'} className="text-[10px]">
              <ShieldCheck className="w-2.5 h-2.5" />
              <span>{ver.label}</span>
            </ActionBadge>
          </div>
        </div>
        <div className="p-4 flex-1 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-heading font-bold text-base text-[#F2F6FB] leading-tight group-hover:text-[#9AE6F2] transition-colors">
              {title}
            </h3>
          </div>
          <p className="text-[12px] text-[#93A5BD] line-clamp-2 mb-3 flex-1">
            {ar ? event.descriptionAr : event.description}
          </p>
          <div className="mt-auto flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#55C8D9]/10 border border-[#55C8D9]/20 px-2 py-0.5 text-[10px] font-semibold text-[#9AE6F2]">
              <Clock className="w-3 h-3" />
              {ar
                ? CADENCE_LABELS[event.cadence ?? '']?.ar ?? 'غير محدد'
                : CADENCE_LABELS[event.cadence ?? '']?.en ?? 'Not set'}
            </span>
            <span className="text-[11px] text-[#7A8FA9]">
              {ar ? event.primaryCategoryAr : event.primaryCategory}
            </span>
          </div>
        </div>
        <div className="px-4 pb-3 flex items-center gap-2 border-t border-white/[0.06]">
          <span className="text-[11px] font-bold text-[#55C8D9]">
            {ar ? 'عرض التفاصيل' : 'View details'}
          </span>
          <Crumb className="w-3 h-3 text-[#55C8D9]" />
        </div>
      </ArcticCard>
    </Link>
  );
}
