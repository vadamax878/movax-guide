import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Crosshair,
  GitCompare,
  Layers,
  RotateCcw,
  Search,
  Shield,
  Sparkles,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { HEROES } from '../data/heroes';
import { RARITIES, TROOP_CLASSES } from '../constants';
import { TroopClass, Rarity, GenerationNumber, Hero } from '../types';
import HeroCard from '../components/heroes/HeroCard';
import Layout from '../components/layout/Layout';
import ArcticCard from '../components/ui/ArcticCard';
import StatTile from '../components/ui/StatTile';
import ActionBadge from '../components/ui/ActionBadge';
import { useLang } from '../i18n';

const ALL_GENS: GenerationNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
const ALL_CLASSES: TroopClass[] = ['infantry', 'lancer', 'marksman'];
const ALL_RARITIES: Rarity[] = ['mythic', 'epic', 'rare'];

type SortMode = 'gen-desc' | 'gen-asc' | 'name';

const CLASS_ICONS: Record<TroopClass, typeof Shield> = {
  infantry: Shield,
  lancer: Zap,
  marksman: Crosshair,
};

export default function HeroesIndex() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const Crumb = ar ? ChevronLeft : ChevronRight;

  const [genFilter, setGenFilter] = useState<GenerationNumber | 'all'>('all');
  const [classFilter, setClassFilter] = useState<TroopClass | 'all'>('all');
  const [rarityFilter, setRarityFilter] = useState<Rarity | 'all'>('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortMode>('gen-desc');

  const totals = useMemo(() => {
    let mythic = 0;
    let epic = 0;
    let rare = 0;
    for (const h of HEROES) {
      if (h.rarity === 'mythic') mythic += 1;
      else if (h.rarity === 'epic') epic += 1;
      else rare += 1;
    }
    return { total: HEROES.length, mythic, epic, rare };
  }, []);

  const filtered = useMemo((): Hero[] => {
    const q = search.trim().toLocaleLowerCase('ar');
    const list = HEROES.filter((h: Hero) => {
      if (genFilter !== 'all' && h.generation !== genFilter) return false;
      if (classFilter !== 'all' && h.troopClass !== classFilter) return false;
      if (rarityFilter !== 'all' && h.rarity !== rarityFilter) return false;
      if (q) {
        return (
          h.name.toLocaleLowerCase('ar').includes(q) ||
          h.nameAr.toLocaleLowerCase('ar').includes(q)
        );
      }
      return true;
    });

    const sorted = [...list];
    if (sort === 'gen-desc') {
      sorted.sort((a, b) => b.generation - a.generation || a.name.localeCompare(b.name));
    } else if (sort === 'gen-asc') {
      sorted.sort((a, b) => a.generation - b.generation || a.name.localeCompare(b.name));
    } else {
      sorted.sort((a, b) => (ar ? a.nameAr.localeCompare(b.nameAr, 'ar') : a.name.localeCompare(b.name)));
    }
    return sorted;
  }, [genFilter, classFilter, rarityFilter, search, sort, ar]);

  const hasActiveFilters =
    genFilter !== 'all' || classFilter !== 'all' || rarityFilter !== 'all' || search.trim() !== '';

  const resetFilters = () => {
    setGenFilter('all');
    setClassFilter('all');
    setRarityFilter('all');
    setSearch('');
  };

  return (
    <Layout>
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-[#7A8FA9]" aria-label={ar ? 'مسار التصفح' : 'Breadcrumb'}>
        <Link to="/" className="hover:text-[#F2F6FB] transition-colors">{ar ? 'الرئيسية' : 'Home'}</Link>
        <Crumb className="w-3.5 h-3.5 text-[#5D718C]" />
        <span className="text-[#EED9A3] font-semibold">{ar ? 'موسوعة الأبطال' : 'Heroes'}</span>
      </nav>

      {/* Hero Header */}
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
                {ar ? 'قاعدة بيانات الأبطال' : 'Hero Roster Database'}
              </ActionBadge>
              <ActionBadge tone="gold" className="tabular-nums">
                {ar ? 'الجيل 1–19' : 'Gen 1–19'}
              </ActionBadge>
            </div>
            <h1 className="font-heading font-extrabold text-3xl md:text-4xl text-white tracking-tight">
              {ar ? 'موسوعة الأبطال' : 'Hero Encyclopedia'}
            </h1>
            <p className="mt-2 max-w-2xl text-xs md:text-sm leading-6 text-[#93A5BD]">
              {ar
                ? `استعرض جميع ${HEROES.length} بطلاً مع المهارات والتقييمات والعتاد الحصري وطرق الحصول. صفِّ حسب الجيل أو الفئة أو الندرة للوصول السريع.`
                : `Browse all ${HEROES.length} heroes with skills, documented ratings, exclusive gear and acquisition paths. Filter by generation, class or rarity.`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to="/generations"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D1626] border border-white/10 px-4 py-2 text-xs font-semibold text-[#DCE8F5] hover:border-[#55C8D9]/40 hover:text-white transition-colors"
            >
              <Layers className="w-3.5 h-3.5 text-[#55C8D9]" />
              {ar ? 'استعراض الأجيال' : 'Generations'}
            </Link>
            <Link
              to="/hero-comparer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#55C8D9]/15 border border-[#55C8D9]/35 px-4 py-2 text-xs font-bold text-[#9AE6F2] hover:bg-[#55C8D9]/22 transition-colors"
            >
              <GitCompare className="w-3.5 h-3.5" />
              {ar ? 'مقارن الأبطال' : 'Hero Comparer'}
            </Link>
          </div>
        </div>
      </ArcticCard>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
        <StatTile
          icon={Shield}
          label={ar ? 'المعروض / الإجمالي' : 'Showing / Total'}
          value={filtered.length}
          sublabel={ar ? `من أصل ${totals.total} بطلاً` : `of ${totals.total} total`}
          accent="cyan"
        />
        <StatTile
          icon={Trophy}
          label={ar ? 'أسطوري مطلق' : 'Mythic'}
          value={totals.mythic}
          sublabel={ar ? 'أعلى ندرة' : 'Highest rarity'}
          accent="gold"
        />
        <StatTile
          icon={Sparkles}
          label={ar ? 'ملحمي' : 'Epic'}
          value={totals.epic}
          sublabel={ar ? 'أبطال أساسيين' : 'Core roster'}
          accent="amber"
        />
        <StatTile
          icon={Layers}
          label={ar ? 'نادر' : 'Rare'}
          value={totals.rare}
          sublabel={ar ? 'اقتصاد وجمع' : 'Economy & gathering'}
          accent="emerald"
        />
      </div>

      {/* Filter Control Deck */}
      <ArcticCard className="p-4 md:p-6 mb-6 space-y-5">
        {/* Search + Sort + Reset */}
        <div className="flex flex-col md:flex-row gap-3 md:items-center">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3.5 text-[#6D829E] pointer-events-none" />
            <input
              type="search"
              placeholder={ar ? 'ابحث باسم البطل (عربي أو إنجليزي)...' : 'Search hero name (Arabic or English)...'}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full ps-10 pe-10 py-2.5 rounded-xl bg-[#070C16] border border-white/[0.08] text-sm text-[#F2F6FB] placeholder:text-[#5D718C] focus:outline-none focus:border-[#55C8D9]/60 transition-colors"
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
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortMode)}
              aria-label={ar ? 'ترتيب الأبطال' : 'Sort heroes'}
              className="rounded-xl bg-[#070C16] border border-white/[0.08] px-3 py-2.5 text-xs font-semibold text-[#DCE8F5] focus:outline-none focus:border-[#55C8D9]/60"
            >
              <option value="gen-desc">{ar ? 'الأحدث جيلًا أولًا' : 'Newest Gen first'}</option>
              <option value="gen-asc">{ar ? 'الأقدم جيلًا أولًا' : 'Oldest Gen first'}</option>
              <option value="name">{ar ? 'ترتيب أبجدي' : 'Alphabetical'}</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/10 border border-rose-400/30 px-3 py-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/18 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {ar ? 'إعادة ضبط' : 'Reset'}
              </button>
            )}
          </div>
        </div>

        {/* Class & Rarity Chips */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 border-t border-white/[0.06]">
          <div className="space-y-2 pt-3">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#55C8D9]">
              {ar ? 'فئة القوات' : 'Troop Class'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setClassFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                  classFilter === 'all'
                    ? 'bg-[#55C8D9]/18 text-[#9AE6F2] border-[#55C8D9]/45'
                    : 'bg-[#070C16] text-[#93A5BD] border-white/[0.06] hover:text-white'
                }`}
              >
                {ar ? 'الكل' : 'All'}
              </button>
              {ALL_CLASSES.map((c) => {
                const Icon = CLASS_ICONS[c];
                const active = classFilter === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setClassFilter(c)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                      active
                        ? 'bg-[#55C8D9]/18 text-[#9AE6F2] border-[#55C8D9]/45'
                        : 'bg-[#070C16] text-[#93A5BD] border-white/[0.06] hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {ar ? TROOP_CLASSES[c].labelAr : TROOP_CLASSES[c].label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 pt-3">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#D6AE63]">
              {ar ? 'الندرة' : 'Rarity'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setRarityFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                  rarityFilter === 'all'
                    ? 'bg-[#D6AE63]/18 text-[#EED9A3] border-[#D6AE63]/45'
                    : 'bg-[#070C16] text-[#93A5BD] border-white/[0.06] hover:text-white'
                }`}
              >
                {ar ? 'الكل' : 'All'}
              </button>
              {ALL_RARITIES.map((r) => {
                const active = rarityFilter === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRarityFilter(r)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                      active
                        ? 'bg-[#D6AE63]/18 text-[#EED9A3] border-[#D6AE63]/45'
                        : 'bg-[#070C16] text-[#93A5BD] border-white/[0.06] hover:text-white'
                    }`}
                  >
                    {ar ? RARITIES[r].labelAr : RARITIES[r].label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Generation Selector Strip */}
        <div className="space-y-2 pt-3 border-t border-white/[0.06]">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#93A5BD]">
              {ar ? 'الجيل' : 'Generation'}
            </p>
            {genFilter !== 'all' && (
              <Link
                to={`/generations/gen-${genFilter}`}
                className="text-[11px] font-semibold text-[#55C8D9] hover:text-[#9AE6F2]"
              >
                {ar ? `فتح صفحة الجيل ${genFilter}` : `Open Gen ${genFilter} page`}
              </Link>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setGenFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-[11.5px] font-bold border transition-colors ${
                genFilter === 'all'
                  ? 'bg-[#55C8D9] text-[#05080F] border-[#55C8D9]'
                  : 'bg-[#070C16] text-[#93A5BD] border-white/[0.06] hover:text-white'
              }`}
            >
              {ar ? 'الكل' : 'All'}
            </button>
            {ALL_GENS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGenFilter(g)}
                className={`min-w-[34px] px-2 py-1 rounded-lg text-[11.5px] font-bold tabular-nums border transition-colors ${
                  genFilter === g
                    ? 'bg-[#D6AE63] text-[#05080F] border-[#D6AE63]'
                    : 'bg-[#070C16] text-[#93A5BD] border-white/[0.06] hover:text-white hover:border-white/20'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
      </ArcticCard>

      {/* Roster Grid */}
      {filtered.length === 0 ? (
        <ArcticCard variant="subtle" className="p-12 md:p-16 text-center space-y-4">
          <p className="text-base font-semibold text-[#DCE8F5]">
            {ar ? 'لا توجد نتائج تطابق معايير التصفية المختارة.' : 'No heroes match the selected filters.'}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#55C8D9]/15 border border-[#55C8D9]/35 px-4 py-2 text-xs font-bold text-[#9AE6F2] hover:bg-[#55C8D9]/22 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {ar ? 'عرض جميع الأبطال' : 'Show all heroes'}
          </button>
        </ArcticCard>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 md:gap-4">
          {filtered.map((hero: Hero) => (
            <HeroCard key={hero.id} hero={hero} />
          ))}
        </div>
      )}
    </Layout>
  );
}
