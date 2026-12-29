import { useLocation, Link } from 'react-router-dom';
import { useLang } from '../../i18n';

interface BreadcrumbItem {
  label: string;
  to?: string;
}

const SECTION_TITLES: Record<string, { ar: string; en: string }> = {
  formations: { ar: 'التشكيلات والحشود', en: 'Formations & Rallies' },
  'events-alliance': { ar: 'فعاليات التحالف', en: 'Alliance Events' },
  'events-solo': { ar: 'الفعاليات الفردية', en: 'Solo Events' },
  'events-seasonal': { ar: 'فعاليات المواسم والعطلات', en: 'Seasonal & Holiday Events' },
  'events-svs': { ar: 'فعاليات SVS', en: 'SVS Events' },
  'events-tips': { ar: 'شرح الفعاليات والنصائح', en: 'Event Guides & Tips' },
  pets: { ar: 'الحيوانات الأليفة', en: 'Pets' },
  'pets-guide': { ar: 'دليل الحيوانات الأليفة', en: 'Pets Guide' },
  buildings: { ar: 'المباني', en: 'Buildings' },
  research: { ar: 'الأبحاث والتقنيات', en: 'Research' },
  troops: { ar: 'القوات', en: 'Troops' },
  chief: { ar: 'الحاكم والعتاد', en: 'Chief & Gear' },
  experts: { ar: 'الخبراء', en: 'Experts' },
  guides: { ar: 'الأدلة والنصائح', en: 'Guides' },
};

function getBreadcrumbs(pathname: string, ar: boolean): BreadcrumbItem[] {
  const root = [{ label: ar ? 'الرئيسية' : 'Home', to: '/' }];

  if (pathname === '/') return root;

  if (pathname === '/heroes') {
    return [...root, { label: ar ? 'الأبطال' : 'Heroes' }];
  }
  if (pathname.startsWith('/heroes/') && pathname !== '/heroes') {
    const slug = pathname.split('/').pop() ?? '';
    return [
      ...root,
      { label: ar ? 'الأبطال' : 'Heroes', to: '/heroes' },
      { label: slug },
    ];
  }

  if (pathname === '/generations') {
    return [...root, { label: ar ? 'الأجيال' : 'Generations' }];
  }
  if (pathname.startsWith('/generations/') && pathname !== '/generations') {
    const gen = pathname.split('/').pop() ?? '';
    return [
      ...root,
      { label: ar ? 'الأجيال' : 'Generations', to: '/generations' },
      { label: ar ? `جيل ${gen}` : `Gen ${gen}` },
    ];
  }

  if (pathname === '/development') {
    return [...root, { label: ar ? 'التطوير' : 'Development' }];
  }
  if (pathname === '/economy') {
    return [...root, { label: ar ? 'الموارد والمتاجر' : 'Resources & Shops' }];
  }
  if (pathname === '/pets') {
    return [...root, { label: ar ? 'الحيوانات الأليفة' : 'Pets' }];
  }
  if (pathname === '/about-ratings') {
    return [...root, { label: ar ? 'حول التقييم' : 'About Ratings' }];
  }
  if (pathname === '/state-4701') {
    return [...root, { label: ar ? 'مركز المقاطعة 4701' : 'State 4701 Center' }];
  }
  if (pathname === '/calculator') {
    return [...root, { label: ar ? 'حاسبة التطوير' : 'Upgrade Calculator' }];
  }
  if (pathname === '/smart-calendar') {
    return [...root, { label: ar ? 'التقويم الذكي' : 'Smart Calendar' }];
  }
  if (pathname === '/hero-comparer') {
    return [...root, { label: ar ? 'مقارن الأبطال' : 'Hero Comparer' }];
  }
  if (pathname === '/experts') {
    return [...root, { label: ar ? 'الخبراء' : 'Experts' }];
  }
  if (pathname.startsWith('/experts/') && pathname !== '/experts') {
    const slug = pathname.split('/').pop() ?? '';
    return [
      ...root,
      { label: ar ? 'الخبراء' : 'Experts', to: '/experts' },
      { label: slug },
    ];
  }

  if (pathname === '/events') {
    return [...root, { label: ar ? 'الفعاليات' : 'Events' }];
  }
  if (pathname.startsWith('/events/category/')) {
    const type = pathname.split('/').pop() ?? '';
    const typeLabels: Record<string, { ar: string; en: string }> = {
      solo: { ar: 'الفعاليات الفردية', en: 'Solo Events' },
      alliance: { ar: 'فعاليات التحالف', en: 'Alliance Events' },
      rookie: { ar: 'مبتدئين وعمر المقاطعة', en: 'Rookie & State-Age' },
      holiday: { ar: 'المواسم والعطلات', en: 'Seasonal & Holiday' },
    };
    const label = typeLabels[type] ?? { ar: type, en: type };
    return [
      ...root,
      { label: ar ? 'الفعاليات' : 'Events', to: '/events' },
      { label: ar ? label.ar : label.en },
    ];
  }
  if (pathname.startsWith('/events/') && pathname !== '/events' && !pathname.startsWith('/events/category/')) {
    const slug = pathname.split('/').pop() ?? '';
    return [
      ...root,
      { label: ar ? 'الفعاليات' : 'Events', to: '/events' },
      { label: slug },
    ];
  }

  if (pathname.startsWith('/sections/')) {
    const topic = pathname.split('/').pop() ?? '';
    const title = SECTION_TITLES[topic];
    return [
      ...root,
      { label: ar ? 'أقسام الموسوعة' : 'Sections', to: '/sections/guides' },
      { label: title ? (ar ? title.ar : title.en) : topic },
    ];
  }

  return [...root, { label: ar ? 'الصفحة' : 'Page' }];
}

export default function Breadcrumbs() {
  const { pathname } = useLocation();
  const { lang } = useLang();
  const ar = lang === 'ar';

  const items = getBreadcrumbs(pathname, ar);

  return (
    <nav className="container mx-auto px-4 md:px-8 py-3 text-right" aria-label={ar ? 'مسار التتبع' : 'Breadcrumb'}>
      <ol className="flex flex-wrap items-center gap-2 text-white/40 text-xs sm:text-sm font-arabic">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={item.to ?? item.label + i} className="flex items-center gap-1">
              {isLast ? (
                <span className="text-[#F0D9A0] font-medium">{item.label}</span>
              ) : (
                <>
                  {item.to ? (
                    <Link
                      to={item.to}
                      className="hover:text-white transition-colors"
                      aria-current={i === items.length - 2 ? 'page' : undefined}
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span>{item.label}</span>
                  )}
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" />
                  </svg>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
