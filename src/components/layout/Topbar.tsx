import { Link } from 'react-router-dom';
import { useMemo, useRef, useState, useEffect } from 'react';
import {
  Globe,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';
import { HERO_INDEX } from '../../data/heroIndex';
import { GENERATIONS } from '../../data/generations';
import { useLang } from '../../i18n';

// sections.ts (422+ items, research, buildings, …) loads lazily on first search
// focus so it stays out of the initial bundle.
type SectionsModule = typeof import('../../data/sections');

const COMMUNITY_SLOT_AR: Record<string, string> = {
  Cap: 'قبعة', Watch: 'ساعة يد', Coat: 'معطف', Pants: 'سروال', Ring: 'خاتم', Weapon: 'سلاح',
  Goggles: 'نظارات', Gloves: 'قفازات', Belt: 'حزام', Boots: 'حذاء',
};

const SECTION_TOPICS: Array<{ to: string; ar: string; en: string }> = [
  { to: '/sections/formations', ar: 'التشكيلات والحشود', en: 'Formations & Rallies' },
  { to: '/sections/events-alliance', ar: 'فعاليات التحالف', en: 'Alliance Events' },
  { to: '/sections/events-solo', ar: 'الفعاليات الفردية', en: 'Solo Events' },
  { to: '/sections/events-seasonal', ar: 'فعاليات المواسم والعطلات', en: 'Seasonal & Holiday Events' },
  { to: '/sections/events-svs', ar: 'فعاليات SVS', en: 'SVS Events' },
  { to: '/sections/events-tips', ar: 'شرح الفعاليات والنصائح', en: 'Event Guides & Tips' },
  { to: '/sections/pets', ar: 'الحيوانات الأليفة — المهارات والتطوير', en: 'Pets — Skills & Growth' },
  { to: '/sections/pets-guide', ar: 'أفضل استخدامات الحيوانات الأليفة', en: 'Best Pet Uses' },
  { to: '/sections/buildings', ar: 'المباني ومتطلبات التطوير', en: 'Buildings & Requirements' },
  { to: '/sections/research', ar: 'الأبحاث والتقنيات', en: 'Research & Technologies' },
  { to: '/sections/troops', ar: 'الجيش — الأنواع والمستويات', en: 'Army — Types & Levels' },
  { to: '/archive', ar: 'الأرشيف المرجعي', en: 'Reference Archive' },
  { to: '/sections/guides', ar: 'الأدلة والنصائح الشائعة', en: 'Guides & Common Tips' },
  { to: '/state-4701', ar: 'مركز المقاطعة 4701', en: 'State 4701 Center' },
  { to: '/calculator', ar: 'حاسبة التطوير', en: 'Upgrade Calculator' },
  { to: '/hero-comparer', ar: 'مقارن الأبطال والتشكيلات', en: 'Hero Comparer' },
  { to: '/smart-calendar', ar: 'التقويم الذكي', en: 'Smart Calendar' },
  { to: '/experts', ar: 'موسوعة الخبراء', en: 'Experts Encyclopedia' },
];

type SearchFilter = 'all' | 'heroes' | 'gens' | 'sections';

interface TopbarProps {
  collapsed: boolean;
  onToggleSidebar: () => void;
  onOpenMobile: () => void;
}

export default function Topbar({ collapsed, onToggleSidebar, onOpenMobile }: TopbarProps) {
  const { lang, setLang, t } = useLang();
  const ar = lang === 'ar';
  const [query, setQuery] = useState('');
  const [searchFilter, setSearchFilter] = useState<SearchFilter>('all');
  const [searchFocus, setSearchFocus] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [libData, setLibData] = useState<SectionsModule | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchFocus(false);
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) setSettingsOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setSearchFocus(true);
        if (!libData) void import('../../data/sections').then(setLibData).catch(() => undefined);
      } else if (e.key === 'Escape') {
        setSearchFocus(false);
        setSettingsOpen(false);
        inputRef.current?.blur();
      }
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [libData]);

  const results = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('ar');
    if (!q) return [];
    type R = { to: string; title: string; sub: string; section: string; kind: SearchFilter };

    const heroes =
      searchFilter === 'all' || searchFilter === 'heroes'
        ? HERO_INDEX.filter((h) => h.name.toLocaleLowerCase('ar').includes(q) || h.nameAr.toLocaleLowerCase('ar').includes(q))
            .slice(0, searchFilter === 'heroes' ? 10 : 5)
            .map((h): R => ({
              to: `/heroes/${h.slug}`,
              title: ar ? h.nameAr : h.name,
              sub: `${ar ? `ج${h.generation}` : `G${h.generation}`} · ${h.name}`,
              section: t('heroes'),
              kind: 'heroes',
            }))
        : [];

    const gens =
      searchFilter === 'all' || searchFilter === 'gens'
        ? GENERATIONS.filter(
            (g) =>
              String(g.number) === q ||
              g.topHeroName.toLocaleLowerCase('ar').includes(q) ||
              g.topHeroNameAr.toLocaleLowerCase('ar').includes(q)
          )
            .slice(0, 4)
            .map((g): R => ({
              to: `/generations/${g.number}`,
              title: `${t('generations')} ${g.number}`,
              sub: ar ? g.topHeroNameAr : g.topHeroName,
              section: t('generations'),
              kind: 'gens',
            }))
        : [];

    const matchLib = (name: string, arName?: string | null) =>
      name.toLocaleLowerCase('ar').includes(q) || (arName ?? '').toLocaleLowerCase('ar').includes(q);

    const topics: R[] =
      searchFilter === 'all' || searchFilter === 'sections'
        ? SECTION_TOPICS.filter((s) => matchLib(s.en, s.ar))
            .slice(0, 4)
            .map((s) => ({
              to: s.to,
              title: ar ? s.ar : s.en,
              sub: s.en !== s.ar ? s.en : '',
              section: ar ? 'أقسام المنصة' : 'Platform sections',
              kind: 'sections',
            }))
        : [];

    const sec = (items: ReadonlyArray<{ name: string; arName?: string | null }>, to: string, section: string, limit = 2) =>
      items
        .filter((i) => matchLib(i.name, i.arName))
        .slice(0, limit)
        .map((i): R => ({ to, title: ar ? (i.arName ?? i.name) : i.name, sub: i.name, section, kind: 'sections' }));

    const slots =
      libData && (searchFilter === 'all' || searchFilter === 'sections')
        ? [...libData.CHIEF_GEAR_SLOTS, ...libData.CHARM_SLOTS, ...libData.HERO_GEAR_SLOTS]
            .filter((s) => matchLib(s.name, COMMUNITY_SLOT_AR[s.name]))
            .slice(0, 3)
            .map((s): R => ({
              to: '/development',
              title: ar ? (COMMUNITY_SLOT_AR[s.name] ?? s.name) : s.name,
              sub: s.name,
              section: t('development'),
              kind: 'sections',
            }))
        : [];

    const sections: R[] =
      libData && (searchFilter === 'all' || searchFilter === 'sections')
        ? [
            ...sec(libData.PETS_LIB, '/sections/pets', t('pets')),
            ...sec(libData.BUILDINGS_LIB, '/sections/buildings', ar ? 'المباني' : 'Buildings'),
            ...sec(libData.ITEMS_LIB, '/economy', t('resources')),
            ...sec(libData.RESEARCH_LIB, '/sections/research', ar ? 'الأبحاث' : 'Research'),
            ...sec(libData.TROOPS_LIB, '/sections/troops', t('army')),
            ...slots,
          ]
        : [];

    return [...heroes, ...gens, ...topics, ...sections];
  }, [query, ar, t, libData, searchFilter]);

  const filterChips: Array<{ id: SearchFilter; ar: string; en: string }> = [
    { id: 'all', ar: 'الكل', en: 'All' },
    { id: 'heroes', ar: 'الأبطال', en: 'Heroes' },
    { id: 'gens', ar: 'الأجيال', en: 'Gens' },
    { id: 'sections', ar: 'الأقسام', en: 'Sections' },
  ];

  const CollapseIcon = collapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <header className="sticky top-0 z-40 h-16 bg-[#070C16]/85 backdrop-blur-md border-b border-white/[0.06]">
      <div className="h-full px-3 md:px-6 flex items-center gap-2.5 md:gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={collapsed ? t('expandSidebar') : t('collapseSidebar')}
          className="hidden lg:inline-flex items-center justify-center w-9 h-9 rounded-xl border border-white/[0.06] bg-[#0D1626] text-[#93A5BD] hover:text-white hover:border-[#55C8D9]/35 transition-colors"
        >
          <CollapseIcon className="w-[18px] h-[18px]" strokeWidth={1.8} />
        </button>

        <button
          type="button"
          onClick={onOpenMobile}
          aria-label={t('openMenu')}
          className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border border-white/[0.06] bg-[#0D1626] text-[#93A5BD] hover:text-white transition-colors"
        >
          <Menu className="w-[18px] h-[18px]" strokeWidth={1.9} />
        </button>

        {/* Smart Global Command Search */}
        <div ref={searchRef} className="relative flex-1 max-w-xl">
          <Search
            className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3.5 text-[#6D829E] pointer-events-none"
            strokeWidth={1.9}
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => {
              setSearchFocus(true);
              if (!libData) void import('../../data/sections').then(setLibData).catch(() => undefined);
            }}
            placeholder={ar ? 'ابحث عن بطل، جيل، بحث أو أداة…' : 'Search hero, generation, research or tool…'}
            aria-label={t('searchPlaceholder')}
            className="w-full ps-10 pe-10 lg:pe-16 py-2 bg-[#0D1626] border border-white/[0.08] rounded-xl text-[13px] text-[#F2F6FB] placeholder:text-[#5D718C] focus:outline-none focus:border-[#55C8D9]/60 focus:bg-[#101C30] transition-colors"
          />
          <span className="hidden lg:inline-flex items-center gap-0.5 absolute top-1/2 -translate-y-1/2 end-2.5 pointer-events-none">
            {query ? null : (
              <kbd className="rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-semibold text-[#6D829E]" dir="ltr">
                Ctrl K
              </kbd>
            )}
          </span>
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label={ar ? 'مسح البحث' : 'Clear search'}
              className="absolute top-1/2 -translate-y-1/2 end-2.5 p-1 rounded-md text-[#6D829E] hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {searchFocus && (
            <div className="absolute top-full mt-2 inset-x-0 bg-[#0B1322] border border-[#55C8D9]/25 rounded-2xl shadow-[0_24px_60px_-12px_rgba(0,0,0,0.85)] overflow-hidden z-50">
              <div className="flex items-center gap-1.5 px-3 py-2 border-b border-white/[0.06] overflow-x-auto">
                {filterChips.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setSearchFilter(chip.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      searchFilter === chip.id
                        ? 'bg-[#55C8D9]/18 text-[#9AE6F2] border border-[#55C8D9]/35'
                        : 'text-[#8195B0] hover:text-white hover:bg-white/[0.05] border border-transparent'
                    }`}
                  >
                    {ar ? chip.ar : chip.en}
                  </button>
                ))}
              </div>

              {query.trim() ? (
                <div className="max-h-80 overflow-y-auto">
                  {results.length ? (
                    results.map((r) => (
                      <Link
                        key={r.to + r.title}
                        to={r.to}
                        onClick={() => {
                          setSearchFocus(false);
                          setQuery('');
                        }}
                        className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-white/[0.05] border-b border-white/[0.04] last:border-0 transition-colors"
                      >
                        <span className="min-w-0">
                          <span className="block text-[13px] font-semibold text-[#F2F6FB] truncate">{r.title}</span>
                          <span className="block text-[10.5px] text-[#55C8D9]">{r.section}</span>
                        </span>
                        <span className="text-[11px] text-[#8195B0] shrink-0" dir="ltr">
                          {r.sub}
                        </span>
                      </Link>
                    ))
                  ) : (
                    <p className="px-4 py-5 text-center text-xs text-[#8195B0]">{t('noResults')}</p>
                  )}
                </div>
              ) : (
                <div className="p-3">
                  <p className="px-1.5 pb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#5D718C]">
                    {ar ? 'وصول سريع' : 'Quick jump'}
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { to: '/calculator', ar: 'حاسبة التطوير', en: 'Calculator' },
                      { to: '/heroes', ar: 'قائمة الأبطال', en: 'Heroes' },
                      { to: '/hero-comparer', ar: 'مقارن الأبطال', en: 'Hero Comparer' },
                      { to: '/smart-calendar', ar: 'التقويم الذكي', en: 'Calendar' },
                    ].map((qItem) => (
                      <Link
                        key={qItem.to}
                        to={qItem.to}
                        onClick={() => setSearchFocus(false)}
                        className="flex items-center gap-2 rounded-xl bg-white/[0.03] hover:bg-[#55C8D9]/10 border border-white/[0.05] hover:border-[#55C8D9]/25 px-3 py-2 text-xs font-semibold text-[#C8D5E6] hover:text-white transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#D6AE63]" />
                        {ar ? qItem.ar : qItem.en}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Status / Actions */}
        <div className="ms-auto flex items-center gap-2">
          <Link
            to="/state-4701"
            className="hidden lg:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#D6AE63]/10 border border-[#D6AE63]/30 text-[12px] font-bold text-[#EED9A3] hover:bg-[#D6AE63]/18 transition-colors"
          >
            <Shield className="w-3.5 h-3.5 text-[#D6AE63]" />
            <span>{ar ? 'مقاطعة 4701' : 'State 4701'}</span>
          </Link>

          <button
            type="button"
            onClick={() => setLang(ar ? 'en' : 'ar')}
            className="inline-flex items-center gap-1.5 px-2.5 md:px-3 py-1.5 rounded-xl border border-white/[0.08] bg-[#0D1626] text-[12px] font-semibold text-[#C8D5E6] hover:text-white hover:border-[#55C8D9]/45 transition-colors"
            aria-label={t('language')}
          >
            <Globe className="w-3.5 h-3.5 text-[#55C8D9]" />
            <span>{ar ? 'EN' : 'العربية'}</span>
          </button>

          <div ref={settingsRef} className="relative">
            <button
              type="button"
              onClick={() => setSettingsOpen(!settingsOpen)}
              aria-label={t('settings')}
              aria-expanded={settingsOpen}
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-white/[0.08] bg-[#0D1626] text-[#93A5BD] hover:text-white hover:border-[#55C8D9]/35 transition-colors"
            >
              <Settings className="w-[17px] h-[17px]" strokeWidth={1.8} />
            </button>
            {settingsOpen && (
              <div className="absolute end-0 top-full mt-2 w-64 bg-[#0B1322] border border-[#55C8D9]/25 rounded-2xl shadow-2xl p-3.5 z-50 space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#55C8D9]">{t('settings')}</p>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#DCE8F5]">{t('language')}</span>
                  <span className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setLang('ar')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                        ar ? 'bg-[#55C8D9] text-[#05080F]' : 'border border-white/10 text-[#93A5BD] hover:text-white'
                      }`}
                    >
                      العربية
                    </button>
                    <button
                      type="button"
                      onClick={() => setLang('en')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                        !ar ? 'bg-[#55C8D9] text-[#05080F]' : 'border border-white/10 text-[#93A5BD] hover:text-white'
                      }`}
                    >
                      EN
                    </button>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onToggleSidebar();
                    setSettingsOpen(false);
                  }}
                  className="hidden lg:flex items-center justify-between w-full text-start text-xs font-medium text-[#B6C5D8] hover:text-white py-1.5 border-t border-white/[0.06] pt-2.5"
                >
                  <span>{collapsed ? t('expandSidebar') : t('collapseSidebar')}</span>
                  <CollapseIcon className="w-3.5 h-3.5 text-[#55C8D9]" />
                </button>
                <Link
                  to="/about-ratings"
                  onClick={() => setSettingsOpen(false)}
                  className="block text-xs font-medium text-[#B6C5D8] hover:text-[#EED9A3] py-1"
                >
                  {t('ratings')}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
