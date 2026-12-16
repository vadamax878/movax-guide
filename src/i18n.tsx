import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Lang = 'ar' | 'en';

const STRINGS = {
  ar: {
    home: 'الرئيسية', heroes: 'الأبطال', events: 'الفعاليات', pets: 'الحيوانات الأليفة',
    development: 'التطوير', army: 'الجيش والحرب', chief: 'الحاكم والعتاد',
    resources: 'الموارد والمتاجر', svs: 'حرب الولايات SVS', guides: 'الأدلة والنصائح',
    state4701: 'مركز المقاطعة 4701 | State 4701', calculator: 'حاسبة التطوير',
    searchPlaceholder: 'ابحث في الموسوعة: بطل، فعالية، جيل…',
    settings: 'الإعدادات', language: 'اللغة', collapseSidebar: 'تصغير القائمة الجانبية',
    expandSidebar: 'توسيع القائمة الجانبية', openMenu: 'فتح القائمة', closeMenu: 'إغلاق القائمة',
    noResults: 'لا نتائج مطابقة', results: 'نتائج البحث',
    welcomeTitle: 'MOVAX GUIDE', welcomeSub: 'موسوعة Whiteout Survival الموثّقة',
    welcomeText: 'دليل شامل للأبطال والأجيال والفعاليات والتطوير والحرب — بمعلومات موثقة المصدر.',
    sections: 'أقسام الموسوعة', quickAccess: 'وصول سريع', latest: 'أحدث المحتويات',
    allHeroes: 'جميع الأبطال', allEvents: 'جميع الفعاليات', generations: 'الأجيال',
    guidesLink: 'الأدلة والنصائح', ratings: 'حول التقييم',
    heroesCount: 'بطلًا', eventsCount: 'فعالية', gensCount: 'جيلًا',
    sourceNote: 'بيانات موثقة بالمصدر — انظر سجل المصادر في الموسوعة.',
    viewAll: 'عرض الكل', collapse: 'طيّ القائمة', expand: 'توسيع القائمة',
    // New pages
    accountProgress: 'محلل تقدم الحساب', smartCalendar: 'التقويم الذكي',
    accountProgressShort: 'تقدم الحساب', smartCalendarShort: 'التقويم',
  },
  en: {
    home: 'Home', heroes: 'Heroes', events: 'Events', pets: 'Pets',
    development: 'Development', army: 'Army & War', chief: 'Chief & Gear',
    resources: 'Resources & Shops', svs: 'SVS — State vs State', guides: 'Guides & Tips',
    state4701: 'State 4701 Center', calculator: 'Upgrade Calculator',
    searchPlaceholder: 'Search the encyclopedia: hero, event, generation…',
    settings: 'Settings', language: 'Language', collapseSidebar: 'Collapse sidebar',
    expandSidebar: 'Expand sidebar', openMenu: 'Open menu', closeMenu: 'Close menu',
    noResults: 'No matching results', results: 'Search results',
    welcomeTitle: 'MOVAX GUIDE', welcomeSub: 'The documented Whiteout Survival encyclopedia',
    welcomeText: 'A complete guide to heroes, generations, events, development and war — with sourced information.',
    sections: 'Encyclopedia sections', quickAccess: 'Quick access', latest: 'Latest content',
    allHeroes: 'All heroes', allEvents: 'All events', generations: 'Generations',
    guidesLink: 'Guides & tips', ratings: 'About ratings',
    heroesCount: 'heroes', eventsCount: 'events', gensCount: 'generations',
    sourceNote: 'Source-documented data — see the encyclopedia source registry.',
    viewAll: 'View all', collapse: 'Collapse menu', expand: 'Expand menu',
    // New pages
    accountProgress: 'Account Progress Analyzer', smartCalendar: 'Smart Calendar',
    accountProgressShort: 'Account Progress', smartCalendarShort: 'Calendar',
  },
} as const;

export type StringKey = keyof (typeof STRINGS)['ar'];

interface LangCtx {
  lang: Lang;
  dir: 'rtl' | 'ltr';
  setLang: (l: Lang) => void;
  t: (k: StringKey) => string;
}

const Ctx = createContext<LangCtx>({ lang: 'ar', dir: 'rtl', setLang: () => {}, t: (k) => STRINGS.ar[k] });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    try { return (localStorage.getItem('movax-lang') as Lang) || 'ar'; } catch { return 'ar'; }
  });
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    try { localStorage.setItem('movax-lang', lang); } catch { /* ignore */ }
  }, [lang, dir]);
  const value = useMemo<LangCtx>(() => ({
    lang, dir, setLang,
    t: (k) => STRINGS[lang][k],
  }), [lang, dir]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);
