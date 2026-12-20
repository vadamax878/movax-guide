import { Link, NavLink, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  Archive,
  BookOpen,
  Calculator,
  CalendarClock,
  CalendarDays,
  ChevronDown,
  GraduationCap,
  Home,
  Landmark,
  PawPrint,
  Shield,
  Sparkles,
  Wrench,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useLang, type StringKey } from '../../i18n';
import Tooltip from '../ui/Tooltip';

export interface NavSub { label: string; labelEn?: string; to: string }
export type NavCategory = 'command' | 'encyclopedia' | 'tools';
export interface NavGroup {
  key: string;
  icon: LucideIcon;
  labelKey: StringKey;
  to: string;
  category: NavCategory;
  descAr: string;
  descEn: string;
  subs: NavSub[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    key: 'home',
    icon: Home,
    labelKey: 'home',
    to: '/',
    category: 'command',
    descAr: 'مركز القيادة والتحليلات',
    descEn: 'Command center & analytics',
    subs: [],
  },
  {
    key: 'state4701',
    icon: Landmark,
    labelKey: 'state4701',
    to: '/state-4701',
    category: 'command',
    descAr: 'بيانات ومنصة المقاطعة 4701',
    descEn: 'State 4701 hub & tracking',
    subs: [],
  },
  {
    key: 'heroes',
    icon: Shield,
    labelKey: 'heroes',
    to: '/heroes',
    category: 'encyclopedia',
    descAr: '71 بطلًا عبر 19 جيلًا مع التقييمات والعتاد',
    descEn: '71 heroes across 19 generations with ratings',
    subs: [
      { label: 'جميع الأبطال', labelEn: 'All Heroes', to: '/heroes' },
      { label: 'الأجيال', labelEn: 'Generations', to: '/generations' },
      { label: 'أفضل التشكيلات', labelEn: 'Best Formations', to: '/sections/formations' },
      { label: 'مقارن الأبطال', labelEn: 'Hero Comparer', to: '/hero-comparer' },
    ],
  },
  {
    key: 'experts',
    icon: GraduationCap,
    labelKey: 'experts',
    to: '/experts',
    category: 'encyclopedia',
    descAr: '11 خبيرًا بمهاراتهم ومواهبهم وتكاليفهم',
    descEn: '11 experts, skills, talents & affinity costs',
    subs: [],
  },
  {
    key: 'pets',
    icon: PawPrint,
    labelKey: 'pets',
    to: '/pets',
    category: 'encyclopedia',
    descAr: 'مهارات القتال والتطوير وأفضل استخدام لكل حدث',
    descEn: 'Combat & growth skills for every event',
    subs: [],
  },
  {
    key: 'development',
    icon: Wrench,
    labelKey: 'development',
    to: '/development',
    category: 'encyclopedia',
    descAr: 'المباني والأبحاث والقوات وعتاد الحاكم والأبطال',
    descEn: 'Buildings, research, troops, gear & charms',
    subs: [
      { label: 'تطوير المباني', labelEn: 'Buildings', to: '/sections/buildings' },
      { label: 'تطوير الأبحاث', labelEn: 'Research', to: '/sections/research' },
      { label: 'تطوير القوات', labelEn: 'Troops', to: '/sections/troops' },
      { label: 'تطوير الحاكم', labelEn: 'Chief Development', to: '/development' },
      { label: 'عتاد الحاكم', labelEn: 'Chief Gear', to: '/development' },
      { label: 'تمائم الحاكم', labelEn: 'Chief Charms', to: '/development' },
      { label: 'عتاد الأبطال', labelEn: 'Hero Gear', to: '/development' },
      { label: 'الاقتصاد والموارد', labelEn: 'Economy', to: '/economy' },
    ],
  },
  {
    key: 'events',
    icon: CalendarDays,
    labelKey: 'events',
    to: '/sections/events',
    category: 'encyclopedia',
    descAr: 'أدلة SVS والفعاليات الفردية والموسمية',
    descEn: 'SVS, solo, alliance & seasonal event guides',
    subs: [
      { label: 'فعاليات SVS', labelEn: 'SVS Events', to: '/sections/events-svs' },
      { label: 'فعاليات فردية', labelEn: 'Solo Events', to: '/sections/events-solo' },
      { label: 'فعاليات المواسم', labelEn: 'Seasonal Events', to: '/sections/events-seasonal' },
      { label: 'شرح الفعاليات', labelEn: 'Event Guides', to: '/sections/events-tips' },
    ],
  },
  {
    key: 'guides',
    icon: BookOpen,
    labelKey: 'guides',
    to: '/sections/guides',
    category: 'encyclopedia',
    descAr: 'استراتيجيات ونصائح شاملة للاعبين',
    descEn: 'Curated gameplay guides & strategies',
    subs: [],
  },
  {
    key: 'archive',
    icon: Archive,
    labelKey: 'archive',
    to: '/archive',
    category: 'encyclopedia',
    descAr: 'المرجع الثابت للبيانات الأساسية والعناصر',
    descEn: 'Static reference library of core game data',
    subs: [],
  },
  {
    key: 'calculator',
    icon: Calculator,
    labelKey: 'calculator',
    to: '/calculator',
    category: 'tools',
    descAr: 'حساب تكاليف ووقت المباني والأبحاث والكريستال',
    descEn: 'Exact building, research, troop & crystal costs',
    subs: [],
  },
  {
    key: 'smartCalendar',
    icon: CalendarClock,
    labelKey: 'smartCalendar',
    to: '/smart-calendar',
    category: 'tools',
    descAr: 'جدول الفعاليات القادم مع أحداثك المخصصة',
    descEn: 'Upcoming events with custom local entries',
    subs: [],
  },
];

const CATEGORY_META: Record<NavCategory, { ar: string; en: string }> = {
  command: { ar: 'القيادة', en: 'Command' },
  encyclopedia: { ar: 'الموسوعة', en: 'Encyclopedia' },
  tools: { ar: 'الأدوات التفاعلية', en: 'Tactical Tools' },
};

const CATEGORY_ORDER: NavCategory[] = ['command', 'tools', 'encyclopedia'];

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export default function Sidebar({ collapsed, mobileOpen, onCloseMobile }: SidebarProps) {
  const { lang, t } = useLang();
  const ar = lang === 'ar';
  const location = useLocation();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const active = NAV_GROUPS.find(
      (g) =>
        g.subs.some((s) => location.pathname === s.to || location.pathname.startsWith(s.to + '/')) ||
        (g.to !== '/' && location.pathname === g.to)
    );
    if (active && active.subs.length > 0) {
      setOpenGroups((prev) => ({ ...prev, [active.key]: true }));
    }
  }, [location.pathname]);

  const toggle = (key: string) => setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  const subLabel = (s: NavSub) => (ar ? s.label : (s.labelEn ?? s.label));
  const isSubActive = (to: string) => location.pathname === to;
  const desktopWidth = collapsed ? 'w-[76px]' : 'w-[272px]';

  const itemLabel = (g: NavGroup) =>
    g.key === 'state4701' ? (ar ? 'مركز المقاطعة 4701' : 'State 4701 Center') : t(g.labelKey);

  const renderGroupLink = (g: NavGroup, forMobile: boolean) => {
    const Icon = g.icon;
    const isCollapsedDesktop = !forMobile && collapsed;
    const open = openGroups[g.key] ?? false;
    const showSubs = g.subs.length > 0 && !isCollapsedDesktop && open;
    const isDirectActive = g.to === '/' ? location.pathname === '/' : location.pathname === g.to;
    const hasActiveSub = g.subs.some((s) => location.pathname === s.to);

    if (g.subs.length === 0) {
      const linkEl = (
        <NavLink
          key={g.key}
          to={g.to}
          onClick={onCloseMobile}
          aria-label={itemLabel(g)}
          className={({ isActive }) => {
            const active = g.to === '/' ? isDirectActive : isActive || isDirectActive;
            return `group relative flex items-center ${isCollapsedDesktop ? 'w-11 h-11 mx-auto justify-center px-0' : 'gap-3 px-3 py-2.5'} rounded-xl text-[13px] font-semibold transition-all duration-150 ${
              active
                ? 'bg-gradient-to-l from-[#55C8D9]/15 via-[#D6AE63]/10 to-transparent text-[#F2F6FB] border border-[#55C8D9]/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]'
                : 'text-[#93A5BD] hover:text-[#F2F6FB] hover:bg-white/[0.04] border border-transparent'
            }`;
          }}
        >
          {({ isActive }) => {
            const active = g.to === '/' ? isDirectActive : isActive || isDirectActive;
            return (
              <>
                {active && !isCollapsedDesktop && (
                  <span
                    className="absolute inset-y-2 start-0 w-[3px] rounded-full bg-gradient-to-b from-[#EED9A3] to-[#55C8D9]"
                    aria-hidden
                  />
                )}
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                    active ? 'text-[#55C8D9]' : 'text-[#6D829E] group-hover:text-[#9AE6F2]'
                  }`}
                  strokeWidth={active ? 2.1 : 1.8}
                />
                {!isCollapsedDesktop && <span className="truncate">{itemLabel(g)}</span>}
              </>
            );
          }}
        </NavLink>
      );

      if (isCollapsedDesktop) {
        return (
          <Tooltip key={g.key} content={itemLabel(g)} side="inline-end">
            <span className="flex justify-center w-full">{linkEl}</span>
          </Tooltip>
        );
      }
      return linkEl;
    }

    const buttonEl = (
      <button
        type="button"
        onClick={() => (isCollapsedDesktop ? undefined : toggle(g.key))}
        aria-expanded={open}
        aria-label={itemLabel(g)}
        className={`group relative w-full flex items-center ${isCollapsedDesktop ? 'justify-center px-0' : 'gap-3 px-3'} py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-150 border ${
          hasActiveSub || isDirectActive
            ? 'bg-white/[0.04] text-[#F2F6FB] border-white/[0.08]'
            : 'text-[#93A5BD] hover:text-[#F2F6FB] hover:bg-white/[0.04] border-transparent'
        }`}
      >
        <Icon
          className={`w-[18px] h-[18px] shrink-0 transition-colors ${
            hasActiveSub || isDirectActive ? 'text-[#EED9A3]' : 'text-[#6D829E] group-hover:text-[#9AE6F2]'
          }`}
          strokeWidth={1.85}
        />
        {!isCollapsedDesktop && (
          <>
            <span className="flex-1 text-start truncate">{itemLabel(g)}</span>
            <ChevronDown
              className={`w-4 h-4 text-[#5D718C] transition-transform duration-200 ${open ? 'rotate-180 text-[#55C8D9]' : ''}`}
            />
          </>
        )}
      </button>
    );

    if (isCollapsedDesktop) {
      return (
        <Tooltip key={g.key} content={itemLabel(g)} side="inline-end">
          <NavLink
            to={g.to}
            onClick={onCloseMobile}
            className={`w-11 h-11 mx-auto flex items-center justify-center rounded-xl transition-colors ${
              hasActiveSub || isDirectActive
                ? 'bg-[#D6AE63]/12 text-[#EED9A3] border border-[#D6AE63]/30'
                : 'text-[#93A5BD] hover:text-[#F2F6FB] hover:bg-white/[0.04]'
            }`}
            aria-label={itemLabel(g)}
          >
            <Icon className="w-[18px] h-[18px]" strokeWidth={1.85} />
          </NavLink>
        </Tooltip>
      );
    }

    return (
      <div key={g.key}>
        {buttonEl}
        {showSubs && (
          <ul className="mt-1 mb-2 space-y-0.5 ps-3 border-s border-[#55C8D9]/20 ms-5">
            {g.subs.map((s) => {
              const active = isSubActive(s.to);
              return (
                <li key={s.to + s.label}>
                  <NavLink
                    to={s.to}
                    onClick={onCloseMobile}
                    className={`block px-3 py-1.5 rounded-lg text-[12.5px] transition-colors ${
                      active
                        ? 'bg-[#D6AE63]/12 text-[#EED9A3] font-semibold'
                        : 'text-[#8195B0] hover:text-[#F2F6FB] hover:bg-white/[0.04]'
                    }`}
                  >
                    {subLabel(s)}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    );
  };

  const renderNav = (forMobile: boolean) => {
    const isCollapsedDesktop = !forMobile && collapsed;
    return (
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label={ar ? 'القائمة الرئيسية' : 'Main navigation'}>
        {CATEGORY_ORDER.map((cat) => {
          const items = NAV_GROUPS.filter((g) => g.category === cat);
          return (
            <div key={cat} className="space-y-1">
              {!isCollapsedDesktop ? (
                <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#5D718C]">
                  {ar ? CATEGORY_META[cat].ar : CATEGORY_META[cat].en}
                </p>
              ) : (
                <div className="mx-3 my-2 h-px bg-white/[0.06]" aria-hidden />
              )}
              {items.map((g) => renderGroupLink(g, forMobile))}
            </div>
          );
        })}
      </nav>
    );
  };

  const brand = (forMobile: boolean) => {
    const isCollapsedDesktop = !forMobile && collapsed;
    return (
      <div className="flex items-center justify-between gap-2 px-4 h-16 border-b border-white/[0.06] shrink-0">
        <Link
          to="/"
          onClick={onCloseMobile}
          className={`flex items-center gap-2.5 min-w-0 ${isCollapsedDesktop ? 'mx-auto' : ''}`}
        >
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-[#D6AE63]/20 via-[#0E1A2C] to-[#55C8D9]/20 border border-[#D6AE63]/40 shadow-[0_0_20px_-8px_rgba(214,174,99,0.55)] shrink-0">
            <Sparkles className="w-4 h-4 text-[#EED9A3]" strokeWidth={2} />
          </span>
          {!isCollapsedDesktop && (
            <span className="min-w-0 leading-tight">
              <span dir="ltr" className="block font-heading font-extrabold text-[17px] tracking-tight text-white">
                <span className="gold-premium-text">MOVAX</span> GUIDE
              </span>
              <span className="block text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#55C8D9]/80">
                {ar ? 'مركز القيادة' : 'Arctic Command'}
              </span>
            </span>
          )}
        </Link>
        {forMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label={t('closeMenu')}
            className="p-2 rounded-lg text-[#93A5BD] hover:text-white hover:bg-white/[0.06]"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
    );
  };

  return (
    <>
      <aside
        className={`hidden lg:flex flex-col ${desktopWidth} shrink-0 h-screen sticky top-0 bg-[#070C16]/95 backdrop-blur-md border-e border-white/[0.06] transition-[width] duration-200 z-30`}
      >
        {brand(false)}
        {renderNav(false)}
        {!collapsed && (
          <div className="p-3 border-t border-white/[0.06]">
            <div className="rounded-xl bg-[#0D1626] border border-white/[0.06] px-3 py-2.5 flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-[#34D399] shadow-[0_0_8px_#34D399] shrink-0" aria-hidden />
              <p className="text-[11px] leading-4 text-[#8195B0]">
                {ar ? (
                  <>بيانات موثّقة بالمصدر · <span dir="ltr">Gen 1–19</span></>
                ) : (
                  'Source-backed data · Gen 1–19'
                )}
              </p>
            </div>
          </div>
        )}
      </aside>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label={ar ? 'قائمة التنقل' : 'Navigation menu'}>
          <button
            type="button"
            aria-label={t('closeMenu')}
            onClick={onCloseMobile}
            className="absolute inset-0 bg-[#02050B]/75 backdrop-blur-[2px]"
          />
          <aside className="absolute inset-y-0 start-0 w-[280px] max-w-[85vw] flex flex-col bg-[#070C16] border-e border-[#55C8D9]/20 shadow-2xl">
            {brand(true)}
            {renderNav(true)}
          </aside>
        </div>
      )}
    </>
  );
}
