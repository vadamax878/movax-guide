import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Clock,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  Award,
  Gamepad2,
  X,
} from 'lucide-react';
import Layout from '../components/layout/Layout';
import ArcticCard from '../components/ui/ArcticCard';
import ActionBadge from '../components/ui/ActionBadge';
import GameImage from '../components/ui/GameImage';
import { useLang } from '../i18n';
import {
  SOLO_EVENTS,
  SOLO_EVENT_COUNT,
  EVENT_TYPE_FILTERS,
  EVENT_CADENCE_FILTERS,
  VERIFICATION_STATUS_FILTERS,
  searchSoloEvents,
  filterSoloEvents,
} from '../data/soloEventIndex';
import { EVENT_IMAGES } from '../data/imageMap';

const CATEGORY_ICONS: Record<string, typeof Gamepad2> = {
  'Recurring & Two-Day Events': Gamepad2,
  'Solo Events': Target,
  'Minigame Users': Award,
  'Development Events': Sparkles,
  'Combat Events': Users,
  'Collection Events': ShieldCheck,
  'Fire Crystal Events': Clock,
  'SvS Preparation Events': Award,
};

const CADENCE_LABELS: Record<string, { ar: string; en: string }> = {
  daily: { ar: 'يومي', en: 'Daily' },
  weekly: { ar: 'أسبوعي', en: 'Weekly' },
  'bi-weekly': { ar: 'كل أسبوعين', en: 'Bi-weekly' },
  monthly: { ar: 'شهري', en: 'Monthly' },
  irregular: { ar: 'غير منتظم', en: 'Irregular' },
  permanent: { ar: 'دائم', en: 'Permanent' },
  'rookie-only': { ar: 'مبتدئين فقط', en: 'Rookie Only' },
  'state-age-dependent': { ar: 'يعتمد على عمر المقاطعة', en: 'State Age Dependent' },
};

const VERIFICATION_BADGE: Record<string, { tone: string; label: string }> = {
  confirmed: { tone: 'emerald', label: 'مؤكد' },
  'community-verified': { tone: 'cyan', label: 'موثق من المجتمع' },
  'version-dependent': { tone: 'amber', label: 'يعتمد على الإصدار' },
  'state-age-dependent': { tone: 'amber', label: 'يعتمد على عمر المقاطعة' },
  unverified: { tone: 'slate', label: 'غير مؤكد' },
};

export default function SoloEventsIndex() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const Crumb = ar ? ChevronLeft : ChevronRight;
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    type: '' as string,
    category: '' as string,
    cadence: '' as string,
    verificationStatus: '' as string,
  });

  const filtered = useMemo(() => {
    let result = filterSoloEvents(SOLO_EVENTS, filters);
    if (searchQuery.trim()) {
      result = searchSoloEvents(result, searchQuery, lang);
    }
    return result;
  }, [filters, searchQuery, lang]);

  const uniqueCategories = useMemo(() => {
    const cats = new Set<string>();
    SOLO_EVENTS.forEach((e) => {
      if (e.primaryCategory) cats.add(e.primaryCategory);
    });
    return Array.from(cats);
  }, []);

  return (
    <Layout>
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-[#7A8FA9]" aria-label={ar ? 'مسار التصفح' : 'Breadcrumb'}>
        <Link to="/" className="hover:text-[#F2F6FB] transition-colors">{ar ? 'الرئيسية' : 'Home'}</Link>
        <Crumb className="w-3.5 h-3.5 text-[#5D718C]" />
        <Link
          to="/sections/events"
          className="hover:text-[#9AE6F2] transition-colors"
        >
          {ar ? 'الفعاليات' : 'Events'}
        </Link>
        <Crumb className="w-3.5 h-3.5 text-[#5D718C]" />
        <span className="text-[#EED9A3] font-semibold">
          {ar ? 'الفعاليات الفردية' : 'Solo Events'}
        </span>
      </nav>

      {/* Header */}
      <ArcticCard variant="cyan" hudCorners className="p-6 md:p-8 mb-6 relative overflow-hidden">
        <div
          className="absolute -top-24 -end-16 w-72 h-72 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(214,174,99,0.14) 0%, transparent 70%)' }}
          aria-hidden
        />
        <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <ActionBadge tone="cyan">
                <Target className="w-3 h-3" />
                {ar ? 'فعالية فردية' : 'Solo Event'}
              </ActionBadge>
              <ActionBadge tone="gold" className="tabular-nums">
                {ar ? `إجمالي: ${SOLO_EVENT_COUNT} فعالية` : `Total: ${SOLO_EVENT_COUNT} events`}
              </ActionBadge>
            </div>
            <h1 className="font-heading font-extrabold text-3xl md:text-4xl text-white tracking-tight">
              {ar ? 'موسوعة الفعاليات الفردية' : 'Solo Events Encyclopedia'}
            </h1>
            <p className="mt-2 max-w-2xl text-xs md:text-sm leading-6 text-[#93A5BD]">
              {ar
                ? 'دليل شامل للفعاليات الفردية في لعبة Whiteout Survival مع شرح آليات اللعب، المكافآت، والاستراتيجيات. جميع البيانات موثقة من مصادر مجتمع اللعبة.'
                : 'Complete guide to solo events in Whiteout Survival with gameplay mechanics, rewards, and strategies. All data documented from community sources.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to="/events/lucky-wheel"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#D6AE63]/14 border border-[#D6AE63]/35 px-4 py-2 text-xs font-bold text-[#EED9A3] hover:bg-[#D6AE63]/22 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {ar ? 'البدء بالعجلة المحظوظة' : 'Start with Lucky Wheel'}
            </Link>
          </div>
        </div>
      </ArcticCard>

      {/* Search & Filters */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-6">
        <div className="lg:col-span-4">
          <ArcticCard className="p-4 md:p-5">
            <div className="flex items-center gap-2 mb-3">
              <Search className="w-4 h-4 text-[#55C8D9]" />
              <h2 className="font-heading font-bold text-base text-[#F2F6FB]">
                {ar ? 'البحث' : 'Search'}
              </h2>
            </div>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={ar ? 'ابحث باسم الفعالية…' : 'Search by event name…'}
                className="w-full bg-[#070C16]/80 border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-[#DCE8F5] focus:border-[#55C8D9]/50 focus:ring-1 focus:ring-[#55C8D9]/30 outline-none transition-colors dir-auto"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#93A5BD] hover:text-white"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </ArcticCard>
        </div>

        <div className="lg:col-span-8 grid grid-cols-2 md:grid-cols-4 gap-3">
          <FilterButton
            label={ar ? 'النوع' : 'Type'}
            options={EVENT_TYPE_FILTERS}
            value={filters.type}
            onChange={(v) => setFilters((p) => ({ ...p, type: v }))}
            lang={lang}
          />
          <FilterButton
            label={ar ? 'الفئة' : 'Category'}
            options={uniqueCategories.map((c) => ({ key: c, label: c, labelEn: c }))}
            value={filters.category}
            onChange={(v) => setFilters((p) => ({ ...p, category: v }))}
            lang={lang}
          />
          <FilterButton
            label={ar ? 'المعدل' : 'Cadence'}
            options={EVENT_CADENCE_FILTERS}
            value={filters.cadence}
            onChange={(v) => setFilters((p) => ({ ...p, cadence: v }))}
            lang={lang}
          />
          <FilterButton
            label={ar ? 'التحقق' : 'Verification'}
            options={VERIFICATION_STATUS_FILTERS}
            value={filters.verificationStatus}
            onChange={(v) => setFilters((p) => ({ ...p, verificationStatus: v }))}
            lang={lang}
          />
        </div>
      </div>

      {/* Active filters chips */}
      {(filters.type || filters.category || filters.cadence || filters.verificationStatus) && (
        <div className="mb-4 flex flex-wrap gap-2">
          {filters.type && (
            <Chip label={filters.type} onRemove={() => setFilters((p) => ({ ...p, type: '' }))} />
          )}
          {filters.category && (
            <Chip label={filters.category} onRemove={() => setFilters((p) => ({ ...p, category: '' }))} />
          )}
          {filters.cadence && (
            <Chip label={filters.cadence} onRemove={() => setFilters((p) => ({ ...p, cadence: '' }))} />
          )}
          {filters.verificationStatus && (
            <Chip
              label={filters.verificationStatus}
              onRemove={() => setFilters((p) => ({ ...p, verificationStatus: '' }))}
            />
          )}
          <button
            onClick={() =>
              setFilters({ type: '', category: '', cadence: '', verificationStatus: '' })
            }
            className="inline-flex items-center gap-1.5 text-xs text-[#55C8D9] hover:text-[#9AE6F2]"
          >
            <ArrowLeft className="w-3 h-3" />
            {ar ? 'مسح كل الفلاتر' : 'Clear all filters'}
          </button>
        </div>
      )}

      {/* Results count */}
      <div className="mb-4 text-xs text-[#93A5BD]">
        {ar
          ? `عرض ${filtered.length} من ${SOLO_EVENT_COUNT} فعالية فردية`
          : `Showing ${filtered.length} of ${SOLO_EVENT_COUNT} solo events`}
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-12 text-center">
            <ActionBadge tone="slate">
              <Search className="w-5 h-5" />
              <span>{ar ? 'لا نتائج' : 'No results'}</span>
            </ActionBadge>
            <p className="mt-3 text-[#93A5BD]">
              {ar ? 'لا توجد فعاليات تطابق معايير البحث والفلترة.' : 'No events match your search and filters.'}
            </p>
          </div>
        ) : (
          filtered.map((event) => (
            <EventCard key={event.slug} event={event} ar={ar} />
          ))
        )}
      </div>

      {/* Footer note */}
      <ArcticCard variant="subtle" className="mt-8 p-4 md:p-6">
        <div className="flex flex-wrap items-center gap-3 text-xs text-[#7A8FA9]">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>
            {ar
              ? 'جميع البيانات موثقة من مصادر مجتمع اللعبة. راجع صفحة كل فعالية للمصادر الكاملة وحالة التحقق.'
              : 'All data documented from community sources. See each event page for full sources and verification status.'}
          </span>
        </div>
      </ArcticCard>
    </Layout>
  );
}

interface FilterButtonProps {
  label: string;
  options: ReadonlyArray<{ key: string; label: string; labelEn?: string }>;
  value: string;
  onChange: (v: string) => void;
  lang: 'ar' | 'en';
}

function FilterButton({ label, options, value, onChange, lang }: FilterButtonProps) {
  const ar = lang === 'ar';
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.key === value);
  const labelText = ar ? selected?.label ?? label : selected?.labelEn ?? selected?.label ?? label;

  return (
    <ArcticCard className="p-3">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#5D718C]">{label}</span>
        <button
          onClick={() => setOpen((o) => !o)}
          className="p-1 rounded hover:bg-white/[0.04] text-[#55C8D9]"
          aria-expanded={open}
        >
          {open ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
        </button>
      </div>
      {open && (
        <div className="space-y-1 pt-2 border-t border-white/[0.06]">
          <button
            onClick={() => onChange('')}
            className={`w-full text-left px-2 py-1.5 rounded text-xs transition-colors ${
              !value ? 'bg-[#D6AE63]/12 text-[#EED9A3]' : 'text-[#93A5BD] hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            {ar ? 'الكل' : 'All'}
          </button>
          {options.map((o) => {
            const active = o.key === value;
            const optLabel = ar ? o.label : (o.labelEn ?? o.label);
            return (
              <button
                key={o.key}
                onClick={() => onChange(o.key)}
                className={`w-full text-left px-2 py-1.5 rounded text-xs transition-colors ${
                  active
                    ? 'bg-[#D6AE63]/12 text-[#EED9A3] font-semibold'
                    : 'text-[#93A5BD] hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                {optLabel}
              </button>
            );
          })}
        </div>
      )}
      <div className="flex items-center gap-1.5 text-xs">
        <span className="text-[#5D718C]">{label}:</span>
        <span className={`font-semibold truncate max-w-[120px] ${value ? 'text-[#EED9A3]' : 'text-[#93A5BD]'}`}>
          {labelText}
        </span>
      </div>
    </ArcticCard>
  );
}

interface ChipProps {
  label: string;
  onRemove: () => void;
}

function Chip({ label, onRemove }: ChipProps) {
  return (
    <div className="flex items-center gap-1.5 rounded-xl bg-[#0B1322]/90 border border-white/[0.08] px-2.5 py-1 text-xs">
      <span className="text-[#DCE8F5]">{label}</span>
      <button onClick={onRemove} className="p-0.5 text-[#93A5BD] hover:text-white hover:bg-white/[0.06] rounded">
        <X className="w-3 h-3" />
      </button>
    </div>
  );
}

interface EventCardProps {
  event: typeof SOLO_EVENTS[number];
  ar: boolean;
}

function EventCard({ event, ar }: EventCardProps) {
  const Crumb = ar ? ChevronLeft : ChevronRight;
  const title = ar ? event.nameAr : event.name;
  const ver = VERIFICATION_BADGE[event.verificationStatus ?? 'unverified'];
  const CatIcon = CATEGORY_ICONS[event.primaryCategory ?? ''] || Gamepad2;
  const cadenceLabel = CADENCE_LABELS[event.cadence ?? 'irregular'];
  const cadenceText = ar ? cadenceLabel.ar : cadenceLabel.en;

  return (
    <Link
      to={`/events/${event.slug}`}
      className="group block"
    >
      <ArcticCard variant="default" interactive className="p-0 overflow-hidden flex flex-col h-full">
        <div className="relative h-32 bg-[#070C16]/60 overflow-hidden">
          <GameImage
            src={EVENT_IMAGES[event.slug]}
            alt={event.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute top-2 right-2 flex flex-col gap-1">
            <ActionBadge tone={ver.tone as 'cyan' | 'gold' | 'emerald' | 'sky' | 'amber' | 'violet' | 'slate' | 'rose'} className="text-[10px]">
              <ShieldCheck className="w-2.5 h-2.5" />
              <span>{ver.label}</span>
            </ActionBadge>
            <span className="absolute inset-0" aria-hidden />
          </div>
        </div>
        <div className="p-4 flex-1 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-heading font-bold text-base text-[#F2F6FB] leading-tight group-hover:text-[#9AE6F2] transition-colors">
              {title}
            </h3>
            <span className="text-[10px] font-semibold text-[#93A5BD] tabular-nums">
              {ar ? event.cadence : cadenceText}
            </span>
          </div>
          <p className="text-[12px] text-[#93A5BD] line-clamp-2 mb-3 flex-1">
            {ar ? event.descriptionAr : event.description}
          </p>
          <div className="mt-auto flex flex-wrap items-center gap-2">
            <CatIcon className="w-3.5 h-3.5 text-[#55C8D9]" />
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
