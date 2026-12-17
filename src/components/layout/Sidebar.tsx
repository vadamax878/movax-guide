import { Link, NavLink, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useLang, type StringKey } from '../../i18n';

export interface NavSub { label: string; labelEn?: string; to: string }
export interface NavGroup { key: string; icon: string; labelKey: StringKey; to: string; subs: NavSub[] }

export const NAV_GROUPS: NavGroup[] = [
  { key: 'home', icon: '🏠', labelKey: 'home', to: '/', subs: [] },
  { key: 'state4701', icon: '🏰', labelKey: 'state4701', to: '/state-4701', subs: [] },
  {
    key: 'heroes', icon: '🦸', labelKey: 'heroes', to: '/heroes',
    subs: [
      { label: 'جميع الأبطال', labelEn: 'All Heroes', to: '/heroes' },
      { label: 'الأجيال', labelEn: 'Generations', to: '/generations' },
      { label: 'مهارات الأبطال', labelEn: 'Hero Skills', to: '/sections/hero-skills' },
      { label: 'إحصائيات الأبطال', labelEn: 'Hero Stats', to: '/sections/hero-stats' },
      { label: 'استخدامات الأبطال', labelEn: 'Hero Uses', to: '/sections/hero-uses' },
      { label: 'أفضل التشكيلات', labelEn: 'Best Formations', to: '/sections/formations' },
      { label: 'مقارن الأبطال', labelEn: 'Hero Comparer', to: '/hero-comparer' },
      { label: 'مقارنة الاستخدام', labelEn: 'Usage Comparison', to: '/usage-comparison' },
    ],
  },
  {
    key: 'development', icon: '🏗️', labelKey: 'development', to: '/development',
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
  { key: 'pets', icon: '🐾', labelKey: 'pets', to: '/pets', subs: [] },
  { key: 'archive', icon: '📦', labelKey: 'archive', to: '/archive', subs: [] },
  {
    key: 'events', icon: '📅', labelKey: 'events', to: '/sections/events',
    subs: [
      { label: 'فعاليات SVS', labelEn: 'SVS Events', to: '/sections/events-svs' },
      { label: 'فعاليات فردية', labelEn: 'Solo Events', to: '/sections/events-solo' },
      { label: 'فعاليات المواسم', labelEn: 'Seasonal Events', to: '/sections/events-seasonal' },
      { label: '説明 الفعاليات', labelEn: 'Event Guides', to: '/sections/events-tips' },
    ],
  },
  { key: 'guides', icon: '📚', labelKey: 'guides', to: '/sections/guides', subs: [] },
  { key: 'calculator', icon: '🧮', labelKey: 'calculator', to: '/calculator', subs: [] },
  { key: 'smartCalendar', icon: '📆', labelKey: 'smartCalendar', to: '/smart-calendar', subs: [] },
  { key: 'experts', icon: '🎓', labelKey: 'experts', to: '/experts', subs: [] },
];

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export default function Sidebar({ collapsed, mobileOpen, onCloseMobile }: SidebarProps) {
  const { lang, t } = useLang();
  const location = useLocation();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const active = NAV_GROUPS.find((g) =>
      g.subs.some((s) => location.pathname === s.to || location.pathname.startsWith(s.to + '/')) ||
      location.pathname === g.to);
    if (active) setOpenGroups((prev) => ({ ...prev, [active.key]: true }));
  }, [location.pathname]);

  const toggle = (key: string) => setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  const label = (s: NavSub) => (lang === 'ar' ? s.label : (s.labelEn ?? s.label));
  const isSubActive = (to: string) => location.pathname === to;
  const desktopWidth = collapsed ? 'w-20' : 'w-72';

  const renderNav = (forMobile: boolean) => (
    <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main">
      {NAV_GROUPS.map((g) => {
        const open = openGroups[g.key] ?? false;
        const showSubs = g.subs.length > 0 && (forMobile || !collapsed) && open;
        const headerActive = location.pathname === g.to && g.subs.length === 0;
        if (g.subs.length === 0) {
          return (
            <NavLink
              key={g.key}
              to={g.to}
              onClick={onCloseMobile}
              title={t(g.labelKey)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${isActive || headerActive ? 'bg-[#D6AE63]/10 text-white border-s-2 border-[#D6AE63]' : 'text-[#B9C4D1] hover:bg-white/5 hover:text-white'}`
              }
            >
              <span className="text-lg leading-none shrink-0" aria-hidden>{g.icon}</span>
              {(forMobile || !collapsed) && <span>{t(g.labelKey)}</span>}
            </NavLink>
          );
        }
        return (
          <div key={g.key}>
            <button
              type="button"
              onClick={() => toggle(g.key)}
              aria-expanded={open}
              title={t(g.labelKey)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[#B9C4D1] hover:bg-white/5 hover:text-white transition-colors"
            >
              <span className="text-lg leading-none shrink-0" aria-hidden>{g.icon}</span>
              {(forMobile || !collapsed) && (
                <>
                  <span className="flex-1 text-start">{t(g.labelKey)}</span>
                  <svg className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </>
              )}
            </button>
            {showSubs && (
              <ul className="mt-1 mb-2 space-y-0.5 ps-4 border-s border-white/10 ms-5">
                {g.subs.map((s) => (
                  <li key={s.to + s.label}>
                    <NavLink
                      to={s.to}
                      onClick={onCloseMobile}
                        className={`block px-3 py-1.5 rounded-lg text-[13px] transition-colors ${isSubActive(s.to) ? 'bg-[#D6AE63]/10 text-[#EAD9A8] font-semibold' : 'text-[#929EAD] hover:text-white hover:bg-white/5'}`}
                    >
                      {label(s)}
                    </NavLink>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );

  const brand = (forMobile: boolean) => (
    <div className="flex items-center gap-2 px-4 h-16 border-b border-white/5 shrink-0">
      <Link to="/" onClick={onCloseMobile} className="flex items-center gap-2 font-heading font-bold text-xl text-white tracking-tight">
        <span className="text-[#D6AE63]">MOVAX</span>
        {(forMobile || !collapsed) && <span>GUIDE</span>}
      </Link>
    </div>
  );

  return (
    <>
      <aside className={`hidden md:flex flex-col ${desktopWidth} shrink-0 h-screen sticky top-0 bg-[#0B101B] border-e border-white/5 transition-[width] duration-200`}>
        {brand(false)}
        {renderNav(false)}
        <p className={`px-4 py-3 text-[10px] text-[#5f6d7d] border-t border-white/5 ${collapsed ? 'hidden' : ''}`}>{t('sourceNote')}</p>
      </aside>

      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-[70]">
          <button type="button" aria-label={t('closeMenu')} onClick={onCloseMobile} className="absolute inset-0 bg-black/60" />
          <aside className="absolute inset-y-0 start-0 w-72 max-w-[85vw] flex flex-col bg-[#0B101B] border-e border-white/10 shadow-2xl">
            {brand(true)}
            {renderNav(true)}
          </aside>
        </div>
      )}
    </>
  );
}
