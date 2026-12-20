import { NavLink, useLocation } from 'react-router-dom';
import { Calculator, CalendarClock, Home, Menu, Shield } from 'lucide-react';
import { useLang } from '../../i18n';

interface MobileBottomNavProps {
  onOpenMenu: () => void;
}

export default function MobileBottomNav({ onOpenMenu }: MobileBottomNavProps) {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const location = useLocation();

  const items = [
    { to: '/', label: ar ? 'الرئيسية' : 'Home', icon: Home },
    { to: '/heroes', label: ar ? 'الأبطال' : 'Heroes', icon: Shield },
    { to: '/calculator', label: ar ? 'الحاسبة' : 'Calc', icon: Calculator },
    { to: '/smart-calendar', label: ar ? 'التقويم' : 'Calendar', icon: CalendarClock },
  ];

  return (
    <nav
      aria-label={ar ? 'تنقل سريع للجوال' : 'Mobile quick navigation'}
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-[#070C16]/95 backdrop-blur-md border-t border-white/[0.08] px-2 flex items-center justify-around"
    >
      {items.map(({ to, label, icon: Icon }) => {
        const active = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);
        return (
          <NavLink
            key={to}
            to={to}
            className={`relative flex flex-col items-center justify-center gap-0.5 flex-1 h-full text-[10.5px] font-semibold transition-colors ${
              active ? 'text-[#55C8D9]' : 'text-[#7A8FA9]'
            }`}
          >
            {active && (
              <span
                className="absolute top-0 inset-x-4 h-[2px] rounded-full bg-gradient-to-l from-[#EED9A3] to-[#55C8D9]"
                aria-hidden
              />
            )}
            <Icon className="w-[19px] h-[19px]" strokeWidth={active ? 2.1 : 1.75} />
            <span>{label}</span>
          </NavLink>
        );
      })}
      <button
        type="button"
        onClick={onOpenMenu}
        className="flex flex-col items-center justify-center gap-0.5 flex-1 h-full text-[10.5px] font-semibold text-[#7A8FA9] hover:text-white transition-colors"
        aria-label={ar ? 'المزيد' : 'More'}
      >
        <Menu className="w-[19px] h-[19px]" strokeWidth={1.75} />
        <span>{ar ? 'المزيد' : 'More'}</span>
      </button>
    </nav>
  );
}
