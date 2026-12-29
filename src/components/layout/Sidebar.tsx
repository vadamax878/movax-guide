import { Link, NavLink, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  BookOpen,
  Calculator,
  CalendarClock,
  CalendarDays,
  ChevronDown,
  Coins,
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
    descAr: 'الدليل الرئيسي والتحليلات',
    descEn: 'Main guide & analytics',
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
    key: 'generations',
    icon: CalendarDays,
    labelKey: 'generations',
    to: '/generations',
    category: 'encyclopedia',
    descAr: '19 جيلًا من الأبطال مع قائمة الأبطال لكل جيل',
    descEn: '19 generations of heroes with hero list per generation',
    subs: [],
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
    key: 'gear',
    icon: Wrench,
    labelKey: 'chief',
    to: '/development',
    category: 'encyclopedia',
    descAr: 'عتاد الحاكم، التمائم، وعتاد الأبطال',
    descEn: 'Chief gear, charms & hero gear',
    subs: [
      { label: 'تطوير الحاكم', labelEn: 'Chief Development', to: '/development' },
      { label: 'عتاد الحاكم', labelEn: 'Chief Gear', to: '/development' },
      { label: 'تمائم الحاكم', labelEn: 'Chief Charms', to: '/development' },
      { label: 'عتاد الأبطال', labelEn: 'Hero Gear', to: '/development' },
    ],
  },
  {
    key: 'economy',
    icon: Coins,
    labelKey: 'resources',
    to: '/economy',
    category: 'encyclopedia',
    descAr: 'الموارد والاقتصاد في اللعبة',
    descEn: 'Resources & economy',
    subs: [
      { label: 'الاقتصاد والموارد', labelEn: 'Economy', to: '/economy' },
    ],
  },
  {
    key: 'events',
    icon: CalendarDays,
    labelKey: 'events',
    to: '/events',
    category: 'encyclopedia',
    descAr: 'موسوعة الفعاليات مقسمة حسب نوع المشاركة',
    descEn: 'Events Encyclopedia organized by participation type',
    subs: [
      { label: 'الفعاليات الفردية', labelEn: 'Solo Events', to: '/events/category/solo' },
      { label: 'فعاليات التحالف', labelEn: 'Alliance Events', to: '/events/category/alliance' },
      { label: 'فعاليات المبتدئين وعمر المقاطعة', labelEn: 'Rookie & State-Age Events', to: '/events/category/rookie' },
      { label: 'الفعاليات الموسمية والخاصة', labelEn: 'Holiday & Special Events', to: '/events/category/holiday' },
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
    subs: [
      { label: 'الأدلة والنصائح', labelEn: 'Guides & Tips', to: '/sections/guides' },
      { label: 'التشكيلات والحشود', labelEn: 'Formations & Rallies', to: '/sections/formations' },
      { label: 'المباني ومتطلبات التطوير', labelEn: 'Buildings & Requirements', to: '/sections/buildings' },
      { label: 'الأبحاث والتقنيات', labelEn: 'Research & Technologies', to: '/sections/research' },
      { label: 'الجيش — الأنواع والمستويات', labelEn: 'Army — Types & Levels', to: '/sections/troops' },
    ],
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

const CATEGORY_ORDER: NavCategory[] = ['command', 'encyclopedia', 'tools'];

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
    const active = NAV_GROUPS.find((g) =>
      g.subs.some((s) => location.pathname === s.to || location.pathname.startsWith(s.to + '/')) ||
      (g.to !== '/' && (location.pathname === g.to || location.pathname.startsWith(g.to + '/')))
    );
    if (active && active.subs.length > 0) {
      setOpenGroups((prev) => ({ ...prev, [active.key]: true }));
    }
  }, [location.pathname]);

  const toggle = (key: string) => setOpenGroups((prev) => ({ ...prev, [key]: !prev[key]}));
  const subLabel = (s: NavSub) => (ar ? s.label : (s.labelEn ?? s.label));
  const isSubActive = (to: string) => location.pathname === to;
  const desktopWidth = collapsed ? 'w-[76px]' : 'w-[280px]';

  const itemLabel = (g: NavGroup) =>
    g.key === 'state4701' ? (ar ? 'مركز المقاطعة 4701' : 'State 4701 Center') : t(g.labelKey);

  const renderGroupLink = (g: NavGroup, forMobile: boolean) => {
    const Icon = g.icon;
    const isCollapsedDesktop = !forMobile && collapsed;
    const open = openGroups[g.key] ?? false;
    const showSubs = g.subs.length > 0 && !isCollapsedDesktop && open;
    const isDirectActive = g.to === '/' ? location.pathname === '/' : location.pathname === g.to || location.pathname.startsWith(g.to + '/');
    const hasActiveSub = g.subs.some((s) => location.pathname === s.to || location.pathname.startsWith(s.to + '/'));

    if (g.subs.length === 0) {
      const linkEl = (
        <NavLink
          key={g.key}
          to={g.to}
          onClick={onCloseMobile}
          aria-label={itemLabel(g)}
          className={({ isActive }) => {
            const active = g.to === '/' ? isDirectActive : isActive || isDirectActive;
            return `group relative flex items-center ${isCollapsedDesktop ? 'w-10 h-10 mx-auto justify-center px-0' : 'gap-3 px-3.5 py-3'} rounded-2xl text-[13px] font-semibold transition-all duration-200 ${
              active
                ? 'bg-gradient-to-l from-[#D6AE63]/15 via-[#1A1C23] to-transparent text-[#F2F1ED] border border-[#D6AE63]/35 shadow-[inset_0_1px_0_rgba(255,250,230,0.05)]'
                : 'text-[#9898A2] hover:text-[#F2F1ED] hover:bg-white/[0.04] border border-transparent'
            }`;
          }}
        >
          {({ isActive }) => {
            const active = g.to === '/' ? isDirectActive : isActive || isDirectActive;
            return (
              <>
                {active && !isCollapsedDesktop && (
                  <span
                    className="absolute inset-y-2 start-0 w-[3px] rounded-full bg-gradient-to-b from-[#F0D9A0] to-[#B8934A]"
                    aria-hidden
                  />
                )}
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                    active ? 'text-[#D6AE63]' : 'text-[#6E7380] group-hover:text-[#F0D9A0]'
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
        className={`group relative w-full flex items-center ${isCollapsedDesktop ? 'justify-center px-0' : 'gap-3 px-3.5'} py-3 rounded-2xl text-[13px] font-semibold transition-all duration-200 border ${
          hasActiveSub || isDirectActive
            ? 'bg-white/[0.04] text-[#F2F1ED] border-white/[0.08]'
            : 'text-[#9898A2] hover:text-[#F2F1ED] hover:bg-white/[0.04] border-transparent'
        }`}
      >
        <Icon
          className={`w-[18px] h-[18px] shrink-0 transition-colors ${
            hasActiveSub || isDirectActive ? 'text-[#F0D9A0]' : 'text-[#6E7380] group-hover:text-[#9898A2]'
          }`}
          strokeWidth={1.85}
        />
        {!isCollapsedDesktop && (
          <>
            <span className="flex-1 text-start truncate">{itemLabel(g)}</span>
            <ChevronDown
              className={`w-4 h-4 text-[#5E5E66] transition-transform duration-200 ${open ? 'rotate-180 text-[#D6AE63]' : ''}`}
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
            className={`w-10 h-10 mx-auto flex items-center justify-center rounded-xl transition-colors ${
              hasActiveSub || isDirectActive
                ? 'bg-[#D6AE63]/15 text-[#F0D9A0] border border-[#D6AE63]/35'
                : 'text-[#9898A2] hover:text-[#F2F1ED] hover:bg-white/[0.04]'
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
          <ul className="mt-1 mb-2 space-y-0.5 ps-3 border-s border-[#D6AE63]/20 ms-4">
            {g.subs.map((s) => {
              const active = isSubActive(s.to);
              return (
                <li key={s.to + s.label}>
                  <NavLink
                    to={s.to}
                    onClick={onCloseMobile}
                    className={`block px-3 py-1.5 rounded-xl text-[12.5px] transition-colors ${
                      active
                        ? 'bg-[#D6AE63]/12 text-[#F0D9A0] font-semibold border-r-2 border-[#D6AE63]'
                        : 'text-[#7A8FA9] hover:text-[#F2F1ED] hover:bg-white/[0.04] border-transparent'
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
      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-4" aria-label={ar ? 'القائمة الرئيسية' : 'Main navigation'}>
        {CATEGORY_ORDER.map((cat) => {
          const items = NAV_GROUPS.filter((g) => g.category === cat);
          return (
            <div key={cat} className="space-y-1">
              {!isCollapsedDesktop ? (
                <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#9898A2]">
                  {ar ? CATEGORY_META[cat].ar : CATEGORY_META[cat].en}
                </p>
              ) : (
                <div className="mx-2 my-2 h-[1px] bg-white/[0.06]" aria-hidden />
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
      <div className="flex items-center justify-between gap-2 px-4 h-20 border-b border-white/[0.06] shrink-0">
        <Link
          to="/"
          onClick={onCloseMobile}
          className={`flex items-center gap-2 min-w-0 ${isCollapsedDesktop ? 'mx-auto' : ''}`}
        >
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-gradient-to-br from-[#D6AE63]/20 via-[#0E1A2C] to-[#D6AE63]/20 border border-[#D6AE63]/50 shadow-[0_0_24px_-10px_rgba(214,174,99,0.6)] shrink-0">
            <Sparkles className="w-4.5 h-4.5 text-[#F0D9A0]" strokeWidth={2} />
          </span>
          {!isCollapsedDesktop && (
            <span className="min-w-0 leading-tight">
              <span dir="ltr" className="block font-heading font-extrabold text-[17px] tracking-tight text-white">
                <span className="lux-gold-text">MOVAX</span> GUIDE
              </span>
            </span>
          )}
        </Link>
        {forMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label={t('closeMenu')}
            className="p-2 rounded-xl text-[#9898A2] hover:text-white hover:bg-white/[0.06]"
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
        className={`hidden lg:flex flex-col ${desktopWidth} shrink-0 h-[calc(100vh-4rem)] sticky top-[4rem] bg-[#080808]/97 backdrop-blur-md border-e border-white/[0.06] transition-[width] duration-300 z-30`}
      >
        {brand(false)}
        {renderNav(false)}
        {!collapsed && (
          <div className="p-4 border-t border-white/[0.06]">
            <div className="rounded-2xl bg-[#101116] border border-white/[0.08] px-3 py-3 flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-[#D6AE63] shadow-[0_0_10px_#D6AE63] shrink-0" aria-hidden />
              <p className="text-[11px] leading-5 text-[#9898A2]">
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
            className="absolute inset-0 bg-[#020304]/80 backdrop-blur-[2px]"
          />
          <aside className="absolute inset-y-0 start-0 w-[300px] max-w-[90vw] flex flex-col bg-[#080808] border-e border-[#D6AE63]/25 shadow-2xl">
            {brand(true)}
            {renderNav(true)}
          </aside>
        </div>
      )}
    </>
  );
}
