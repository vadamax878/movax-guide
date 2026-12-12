import { useLocation } from 'react-router-dom';

interface BreadcrumbItem {
  label: string;
  to?: string;
}

const BREADCRUMB_MAP: Record<string, BreadcrumbItem[]> = {
  '/': [{ label: 'الرئيسية' }],
  '/heroes': [{ label: 'الرئيسية', to: '/' }, { label: 'الأبطال' }],
  '/generations': [{ label: 'الرئيسية', to: '/' }, { label: 'الأجيال' }],
  '/events': [{ label: 'الرئيسية', to: '/' }, { label: 'الفعاليات' }],
  '/about-ratings': [{ label: 'الرئيسية', to: '/' }, { label: 'حول التقييم' }],
};

function getBreadcrumbs(pathname: string): BreadcrumbItem[] {
  if (pathname.startsWith('/heroes/') && pathname !== '/heroes') {
    return [
      { label: 'الرئيسية', to: '/' },
      { label: 'الأبطال', to: '/heroes' },
      { label: 'البطل', to: pathname },
    ];
  }
  if (pathname.startsWith('/generations/') && pathname !== '/generations') {
    return [
      { label: 'الرئيسية', to: '/' },
      { label: 'الأجيال', to: '/generations' },
      { label: 'الجيل', to: pathname },
    ];
  }
  if (pathname.startsWith('/events/') && pathname !== '/events') {
    return [
      { label: 'الرئيسية', to: '/' },
      { label: 'الفعاليات', to: '/events' },
      { label: 'الفعالية', to: pathname },
    ];
  }
  return BREADCRUMB_MAP[pathname] ?? [{ label: 'الرئيسية' }];
}

export default function Breadcrumbs() {
  const { pathname } = useLocation();
  const items = getBreadcrumbs(pathname);

  return (
    <nav className="container mx-auto px-4 md:px-8 py-4 text-right" aria-label="مسار التتبع">
      <ol className="flex flex-wrap items-center gap-2 text-white/40 text-xs sm:text-sm font-arabic">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={item.to ?? item.label + i} className="flex items-center gap-1">
              {isLast ? (
                <span className="text-amber-500 font-medium">{item.label}</span>
              ) : (
                <>
                  {item.to ? (
                    <a href={item.to} className="hover:text-white transition-colors">
                      {item.label}
                    </a>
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
