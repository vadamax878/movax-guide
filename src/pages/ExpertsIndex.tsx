import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  LayoutGrid,
  Layers,
  ListTree,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { EXPERTS, EXPERT_SPECIALTIES } from '../data/experts';
import ExpertCard from '../components/experts/ExpertCard';
import Layout from '../components/layout/Layout';
import ArcticCard from '../components/ui/ArcticCard';
import StatTile from '../components/ui/StatTile';
import ActionBadge from '../components/ui/ActionBadge';
import SectionHeading from '../components/ui/SectionHeading';
import { useLang } from '../i18n';

export default function ExpertsIndex() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const Crumb = ar ? ChevronLeft : ChevronRight;

  const [genFilter, setGenFilter] = useState<number | 'all'>('all');
  const [specialtyFilter, setSpecialtyFilter] = useState<string | 'all'>('all');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grouped' | 'grid'>('grid');

  const generations = useMemo(() => Array.from(new Set(EXPERTS.map((e) => e.generation))).sort((a, b) => a - b), []);
  const specialties = useMemo(() => Array.from(new Set(EXPERTS.map((e) => e.specialty))), []);

  const filtered = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('ar');
    return EXPERTS.filter((e) => {
      if (genFilter !== 'all' && e.generation !== genFilter) return false;
      if (specialtyFilter !== 'all' && e.specialty !== specialtyFilter) return false;
      if (q) {
        return (
          e.name.toLocaleLowerCase('ar').includes(q) ||
          e.nameAr.toLocaleLowerCase('ar').includes(q) ||
          e.title.toLocaleLowerCase('ar').includes(q) ||
          e.specialty.toLocaleLowerCase('ar').includes(q) ||
          e.specialtyAr.toLocaleLowerCase('ar').includes(q)
        );
      }
      return true;
    });
  }, [genFilter, specialtyFilter, search]);

  const groupedBySpecialty = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    for (const e of filtered) {
      const list = map.get(e.specialty) ?? [];
      list.push(e);
      map.set(e.specialty, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  const hasFilters = genFilter !== 'all' || specialtyFilter !== 'all' || search.trim() !== '';
  const reset = () => {
    setGenFilter('all');
    setSpecialtyFilter('all');
    setSearch('');
  };

  const firstUnlockDay = useMemo(() => Math.min(...EXPERTS.map((e) => e.unlockDay)), []);

  return (
    <Layout>
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-[#7A8FA9]" aria-label={ar ? 'مسار التصفح' : 'Breadcrumb'}>
        <Link to="/" className="hover:text-[#F2F6FB] transition-colors">{ar ? 'الرئيسية' : 'Home'}</Link>
        <Crumb className="w-3.5 h-3.5 text-[#5D718C]" />
        <span className="text-[#9AE6F2] font-semibold">{ar ? 'نظام الخبراء' : 'Expert System'}</span>
      </nav>

      {/* Specialist System Header */}
      <ArcticCard variant="cyan" hudCorners className="p-6 md:p-8 mb-6 relative overflow-hidden">
        <div
          className="absolute -top-24 -end-16 w-72 h-72 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(85,200,217,0.16) 0%, transparent 70%)' }}
          aria-hidden
        />
        <div className="relative space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <ActionBadge tone="cyan">
              <GraduationCap className="w-3 h-3" />
              {ar ? 'نظام التخصصات المتقدمة' : 'Advanced Specialist System'}
            </ActionBadge>
            <ActionBadge tone="gold" className="tabular-nums">
              {ar ? 'يبدأ تقريبًا باليوم 120' : 'Unlocks ~Day 120'}
            </ActionBadge>
          </div>
          <h1 className="font-heading font-extrabold text-3xl md:text-4xl text-white tracking-tight">
            {ar ? 'موسوعة الخبراء' : 'Expert Encyclopedia'}
          </h1>
          {ar && (
            <p className="text-sm font-semibold text-[#55C8D9]/85">
              <span dir="ltr">Expert System</span>
            </p>
          )}
          <p className="max-w-3xl text-xs md:text-sm leading-6 text-[#93A5BD]">
            {ar
              ? `نظام الخبراء مستقل تمامًا عن الأبطال القتاليين العاديين، ويبدأ بالظهور عند وصول عمر المقاطعة إلى اليوم 120 تقريبًا. يضم ${EXPERTS.length} خبيرًا بمهاراتهم ومواهبهم وتكاليف الألفة والسيغيل.`
              : `The Expert System is distinct from regular combat heroes and begins appearing around state day 120. Includes ${EXPERTS.length} specialists with talents, learned skills, affinity and sigil costs.`}
          </p>
          <p className="text-xs text-[#9AE6F2]/90">
            {ar
              ? 'يتوفر الخبير الأول (سيريل) عند فتح النظام، ويظهر خبراء آخرون مع تقدم عمر المقاطعة.'
              : 'The first expert (Cyrille) unlocks when the system opens, and more appear as your state ages.'}
          </p>
        </div>
      </ArcticCard>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
        <StatTile icon={GraduationCap} label={ar ? 'إجمالي الخبراء' : 'Total Specialists'} value={EXPERTS.length} accent="cyan" />
        <StatTile icon={Sparkles} label={ar ? 'التخصصات المسجّلة' : 'Specialties'} value={specialties.length} accent="gold" />
        <StatTile icon={Layers} label={ar ? 'الأجيال' : 'Expert Gens'} value={generations.length} accent="emerald" />
        <StatTile icon={Calendar} label={ar ? 'أول يوم فتح' : 'First Unlock Day'} value={firstUnlockDay} sublabel={ar ? 'من عمر السيرفر' : 'State day'} accent="amber" />
      </div>

      {/* Filter & View Deck */}
      <ArcticCard className="p-4 md:p-6 mb-6 space-y-4">
        <div className="flex flex-col md:flex-row gap-3 md:items-center">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3.5 text-[#6D829E] pointer-events-none" />
            <input
              type="search"
              placeholder={ar ? 'ابحث باسم الخبير أو التخصص...' : 'Search expert name or specialty...'}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full ps-10 pe-10 py-2.5 rounded-xl bg-[#070C16] border border-white/[0.08] text-sm text-[#F2F6FB] placeholder:text-[#5D718C] focus:outline-none focus:border-[#55C8D9]/60"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label={ar ? 'مسح البحث' : 'Clear search'}
                className="absolute top-1/2 -translate-y-1/2 end-3 p-1 text-[#7A8FA9] hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex rounded-xl bg-[#070C16] border border-white/[0.08] p-1">
              <button
                type="button"
                onClick={() => setViewMode('grouped')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  viewMode === 'grouped' ? 'bg-[#55C8D9]/18 text-[#9AE6F2]' : 'text-[#8195B0] hover:text-white'
                }`}
              >
                <ListTree className="w-3.5 h-3.5" />
                {ar ? 'حسب التخصص' : 'By Specialty'}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  viewMode === 'grid' ? 'bg-[#55C8D9]/18 text-[#9AE6F2]' : 'text-[#8195B0] hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                {ar ? 'شبكة' : 'Grid'}
              </button>
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/10 border border-rose-400/30 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/18"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {ar ? 'إعادة ضبط' : 'Reset'}
              </button>
            )}
          </div>
        </div>

        {/* Generation Chips */}
        <div className="pt-3 border-t border-white/[0.06] flex flex-wrap items-center gap-2">
          <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#D6AE63] me-1">
            {ar ? 'الجيل:' : 'Gen:'}
          </span>
          <button
            type="button"
            onClick={() => setGenFilter('all')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
              genFilter === 'all' ? 'bg-[#D6AE63] text-[#05080F] border-[#D6AE63]' : 'bg-[#070C16] text-[#93A5BD] border-white/[0.06] hover:text-white'
            }`}
          >
            {ar ? 'الكل' : 'All'}
          </button>
          {generations.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGenFilter(g)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold border tabular-nums transition-colors ${
                genFilter === g ? 'bg-[#D6AE63] text-[#05080F] border-[#D6AE63]' : 'bg-[#070C16] text-[#93A5BD] border-white/[0.06] hover:text-white'
              }`}
            >
              {ar ? `الجيل ${g}` : `Gen ${g}`}
            </button>
          ))}
        </div>

        {/* Specialty Chips */}
        <div className="pt-3 border-t border-white/[0.06] flex flex-wrap items-center gap-1.5">
          <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#55C8D9] me-1">
            {ar ? 'التخصص:' : 'Specialty:'}
          </span>
          <button
            type="button"
            onClick={() => setSpecialtyFilter('all')}
            className={`px-2.5 py-1 rounded-lg text-[11.5px] font-semibold border transition-colors ${
              specialtyFilter === 'all' ? 'bg-[#55C8D9]/18 text-[#9AE6F2] border-[#55C8D9]/45' : 'bg-[#070C16] text-[#93A5BD] border-white/[0.06] hover:text-white'
            }`}
          >
            {ar ? 'جميع التخصصات' : 'All'}
          </button>
          {specialties.map((s) => {
            const spec = EXPERT_SPECIALTIES[s];
            const active = specialtyFilter === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => setSpecialtyFilter(s)}
                className={`px-2.5 py-1 rounded-lg text-[11.5px] font-semibold border transition-colors ${
                  active ? 'bg-[#55C8D9]/18 text-[#9AE6F2] border-[#55C8D9]/45' : 'bg-[#070C16] text-[#93A5BD] border-white/[0.06] hover:text-white'
                }`}
              >
                {ar ? spec.labelAr : spec.label}
              </button>
            );
          })}
        </div>
      </ArcticCard>

      {/* Results */}
      {filtered.length === 0 ? (
        <ArcticCard variant="subtle" className="p-12 text-center space-y-3">
          <p className="text-base font-semibold text-[#DCE8F5]">
            {ar ? 'لا توجد نتائج تطابق معايير التصفية المختارة.' : 'No experts match the selected filters.'}
          </p>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#55C8D9]/15 border border-[#55C8D9]/35 px-4 py-2 text-xs font-bold text-[#9AE6F2]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {ar ? 'عرض الكل' : 'Show all'}
          </button>
        </ArcticCard>
      ) : viewMode === 'grouped' ? (
        <div className="space-y-8">
          {groupedBySpecialty.map(([specKey, items]) => {
            const spec = EXPERT_SPECIALTIES[specKey as keyof typeof EXPERT_SPECIALTIES];
            return (
              <section key={specKey}>
                <SectionHeading
                  kicker={ar ? 'تخصص متقدم' : 'Specialty'}
                  title={spec ? (ar ? spec.labelAr : spec.label) : specKey}
                  subtitle={ar ? `${items.length} خبير في هذا التخصص` : `${items.length} specialist(s)`}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {items.map((expert) => (
                    <ExpertCard key={expert.id} expert={expert} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((expert) => (
            <ExpertCard key={expert.id} expert={expert} />
          ))}
        </div>
      )}
    </Layout>
  );
}
