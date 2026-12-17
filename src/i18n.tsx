import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Lang = 'ar' | 'en';

const STRINGS = {
  ar: {
    home: 'الرئيسية', heroes: 'الأبطال', events: 'الفعاليات', pets: 'الحيوانات الأليفة',
    development: 'التطوير', army: 'الجيش والحرب', chief: 'الحاكم والعتاد',
    resources: 'الموارد والمتاجر', svs: 'حرب الولايات SVS', guides: 'الأدلة والنصائح',
    state4701: 'مركز المقاطعة 4701 | State 4701', calculator: 'حاسبة التطوير',
    archive: 'الأرشيف',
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
    experts: 'نظام الخبراء', expertShort: 'الخبراء',
    expertsPage: 'دليل الخبراء', expertDetail: 'تفاصيل الخبير',
    // Hero Comparer & Formation Selector
    heroComparer: 'مقارن الأبطال والتشكيلات', heroComparerShort: 'مقارن الأبطال',
    compareHeroes: 'مقارنة الأبطال', selectHeroes: 'اختر الأبطال', formationBuilder: 'باني التشكيلات',
    selectLeader: 'اختر القائد', selectMembers: 'اختر الأعضاء', battleType: 'نوع المعركة',
    usageFieldMarch: 'مسيرة الميدان', usageRallyLead: 'قيادة الهجوم الجماعي', usageGarrisonLead: 'قيادة الحامية',
    usageBearLeader: 'قائد صيد الدببة', usageExploration: 'الاستكشاف', usageArenaAttack: 'هجوم الساحة',
    usageRallyJoin: 'انضمام للهجوم الجماعي', usageGarrisonJoin: 'انضمام للحامية', usageBearJoin: 'انضمام لصيد الدببة',
    compareTwoFormations: 'مقارنة تشكيلتين', formationA: 'التشكيل أ', formationB: 'التشكيل ب',
    saveFormation: 'حفظ التشكيلة', loadFormation: 'تحميل التشكيلة', shareFormation: 'مشاركة التشكيلة',
    copyFormation: 'نسخ التشكيلة', skillsAffecting: 'المهارات المؤثرة', troopMix: 'نسبة القوات',
    strengthWeakness: 'نقاط القوة والضعف', generationWarning: 'تحذير الجيل',
    genNotAvailable: 'هذا البطل من جيل متقدم قد لا يكون متاحاً بعد.',
    recommendedFor: 'الموصى به للاستخدام', notRecommendation: 'هذه توصية وليست محاكاة قتالية دقيقة.',
    // Bear Trap Planner & Rally Calculator
    bearPlanner: 'مخطط الدب وحاسبة الحشود', bearPlannerShort: 'مخطط الدب',
    bearTrap: 'فخ الدب', rallyCalculator: 'حاسبة الحشود',
    selectBearLeader: 'اختر قائد الدب', selectBearJoiners: 'اختر أبطال الانضمام',
    bearLeaderBonus: 'مكافأة قائد الدب', joinerBonus: 'مكافأة المنضم',
    rallySize: 'حجم الحشد', troopCapacity: 'سعة الحشد', soldiersPerMarch: 'عدد الجنود في المسيرة',
    participantsCount: 'عدد المشاركين', totalCapacity: 'الإجمالي', missingCapacity: 'نقص السعة',
    distribution: 'توزيع المشاركين', sendTime: 'توقيت الإرسال', unifiedArrival: 'وصول موحد',
    bestBearLeaders: 'أفضل قادة الدب', bestBearJoiners: 'أفضل أبطال الانضمام',
    recommendedTroopMix: 'نسبة القوات المقترحة', adjustMix: 'تعديل النسبة يدوياً',
    saveBearFormation: 'حفظ تشكيل الدب', loadBearFormation: 'تحميل تشكيل الدب',
    // Smart Development Planner
    devPlanner: 'خطة تطوير الحساب الذكية', devPlannerShort: 'خطة التطوير',
    selectGoal: 'اختر الهدف', currentLevel: 'المستوى الحالي', targetLevel: 'المستوى المستهدف',
    availableResources: 'الموارد المتوفرة', analyzeGoal: 'تحليل الهدف',
    prerequisites: 'المتطلبات السابقة', developmentChain: 'سلسلة التطوير',
    totalCost: 'التكلفة الإجمالية', totalTime: 'الوقت الإجمالي', missingResources: 'الموارد الناقصة',
    recommendedOrder: 'ترتيب التطوير المقترح', adjustPlan: 'تعديل الخطة', savePlan: 'حفظ الخطة',
    loadPlan: 'تحميل الخطة', prerequisiteMissing: 'شرط سابق مفقود', svsTiming: 'توقيت SVS',
    delayForSVS: 'تأجيل التطوير ليوم SVS', resourceConflict: 'تعارض في الموارد',
    cheapestOption: 'الأقل تكلفة', assumptions: 'الافتراضات المستخدمة',
    dataIncomplete: 'بعض البيانات ناقصة، الخطة تقديرية.',
    // Hero Comparison by Usage
    usageComparison: 'مقارنة الأبطال حسب الاستخدام', usageComparisonShort: 'مقارنة الاستخدام',
    selectHeroesToCompare: 'اختر أبطاله للمقارنة', compareByUsage: 'مقارنة حسب الاستخدام',
    skillImpact: 'تأثير المهارات', starImpact: 'تأثير النجوم', exclusiveGear: 'السلاح الحصري',
    worthInvesting: 'هل يستحق الاستثمار؟', betterAlternative: 'هل يوجد بديل أفضل؟',
    bestForRallyLead: 'الأفضل لقيادة الهجوم الجماعي', bestForRallyJoin: 'الأفضل للانضمام',
    bestForAttack: 'الأفضل للهجوم', bestForDefense: 'الأفضل للدفاع',
    bestForF2P: 'الأفضل للاعب المجاني', bestValue: 'الأفضل من حيث قيمة الاستثمار',
    changesByGeneration: 'ما الذي يتغير عند وصول جيل جديد؟',
    // Daily Event Assistant
    dailyAssistant: 'مساعد اليومي للأحداث', dailyAssistantShort: 'المساعد اليومي',
    todayEvents: 'أحداث اليوم', dailyTasks: 'المهام اليومية', suitableActivities: 'الأنشطة المناسبة',
    dontMiss: 'لا تفوت', freeRewards: 'مكافآت مجانية', saveForUpcoming: 'وفر للأحداث القادمة',
    svsAlerts: 'تنبيهات SVS', allianceEvents: 'أحداث التحالف',
    markComplete: 'حدد كمنجز', saveProgress: 'حفظ التقدم', dailySummary: 'ملخص اليوم',
    copySummary: 'نسخ الملخص للتحالف', whatToDoToday: 'ماذا تفعل اليوم؟', resourcesToGather: 'ما الموارد التي تجمعها؟',
    dontSpendNow: 'ما الذي لا ينبغي صرفه الآن؟', bestValueTasks: 'ما المهام التي تمنح أفضل قيمة؟',
    saveForUpcomingEvent: 'ما الذي يجب توفيره لحدث قادم؟', limitedTime: 'ما الأولوية إذا كان وقتك محدوداً؟',
    lastUpdated: 'آخر تحديث', confirmedDate: 'موعد مؤكد', estimatedDate: 'موعد متوقع',
    taskCompleted: 'مهمه مكتملة', allianceMessage: 'رسالة للتحالف',
    // Navigation groups
    tools: 'الأدوات', heroTools: 'أدوات الأبطال', combatTools: 'أدوات القتال', devTools: 'أدوات التطوير', eventTools: 'أدوات الأحداث',
    // Smart Calendar (free)
    calendarFreeNote: 'التقويم مجاني بالكامل — لا يحتاج مفتاحاً أو اشتراكاً.',
    calendarEstimatedNote: 'بعض المواعيد تقديرية بناءً على جداول مجتمع اللعبة، وليست مواعيد رسمية من API.',
    addEventBtn: 'إضافة حدث',
    editEvent: 'تعديل',
    deleteEvent: 'حذف',
    saveEvent: 'حفظ',
    cancelEvent: 'إلغاء',
    eventName: 'اسم الحدث',
    eventCategory: 'الفئة',
    eventStart: 'وقت البداية',
    eventEnd: 'وقت النهاية',
    eventEstimated: 'الموعد تقديري (غير مؤكد)',
    eventSourceCommunity: 'مجتمع اللعبة',
    eventSourceLocal: 'مخصص محلياً',
    eventSourceApi: 'واجهة برمجة (مجاني)',
    sourceConfirmed: 'مؤكد',
    sourceEstimated: 'تقديري',
    noEvents: 'لا توجد أحداث مجدولة.',
    eventAdded: 'تم إضافة الحدث.',
    eventUpdated: 'تم تحديث الحدث.',
    eventDeleted: 'تم حذف الحدث.',
    localStorageNote: 'الأحداث المضافة محلياً تُحفظ في متصفحك فقط.',
  },
  en: {
    home: 'Home', heroes: 'Heroes', events: 'Events', pets: 'Pets',
    development: 'Development', army: 'Army & War', chief: 'Chief & Gear',
    resources: 'Resources & Shops', svs: 'SVS — State vs State', guides: 'Guides & Tips',
    state4701: 'State 4701 Center', calculator: 'Upgrade Calculator',
    archive: 'Archive',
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
    experts: 'Expert System', expertShort: 'Experts',
    expertsPage: 'Expert Guide', expertDetail: 'Expert Details',
    // Hero Comparer & Formation Selector
    heroComparer: 'Hero Comparer & Formations', heroComparerShort: 'Hero Comparer',
    compareHeroes: 'Compare Heroes', selectHeroes: 'Select Heroes', formationBuilder: 'Formation Builder',
    selectLeader: 'Select Leader', selectMembers: 'Select Members', battleType: 'Battle Type',
    usageFieldMarch: 'Field March', usageRallyLead: 'Rally Lead', usageGarrisonLead: 'Garrison Lead',
    usageBearLeader: 'Bear Leader', usageExploration: 'Exploration', usageArenaAttack: 'Arena Attack',
    usageRallyJoin: 'Rally Join', usageGarrisonJoin: 'Garrison Join', usageBearJoin: 'Bear Join',
    compareTwoFormations: 'Compare Two Formations', formationA: 'Formation A', formationB: 'Formation B',
    saveFormation: 'Save Formation', loadFormation: 'Load Formation', shareFormation: 'Share Formation',
    copyFormation: 'Copy Formation', skillsAffecting: 'Skills Affecting', troopMix: 'Troop Mix',
    strengthWeakness: 'Strengths & Weaknesses', generationWarning: 'Generation Warning',
    genNotAvailable: 'This hero is from an advanced generation and may not be available yet.',
    recommendedFor: 'Recommended For', notRecommendation: 'This is a recommendation, not an accurate combat simulation.',
    // Bear Trap Planner & Rally Calculator
    bearPlanner: 'Bear Trap Planner & Rally Calculator', bearPlannerShort: 'Bear Planner',
    bearTrap: 'Bear Trap', rallyCalculator: 'Rally Calculator',
    selectBearLeader: 'Select Bear Leader', selectBearJoiners: 'Select Bear Joiners',
    bearLeaderBonus: 'Bear Leader Bonus', joinerBonus: 'Joiner Bonus',
    rallySize: 'Rally Size', troopCapacity: 'Troop Capacity', soldiersPerMarch: 'Soldiers Per March',
    participantsCount: 'Participants Count', totalCapacity: 'Total Capacity', missingCapacity: 'Missing Capacity',
    distribution: 'Participant Distribution', sendTime: 'Send Time', unifiedArrival: 'Unified Arrival',
    bestBearLeaders: 'Best Bear Leaders', bestBearJoiners: 'Best Bear Joiners',
    recommendedTroopMix: 'Recommended Troop Mix', adjustMix: 'Adjust Mix Manually',
    saveBearFormation: 'Save Bear Formation', loadBearFormation: 'Load Bear Formation',
    // Smart Development Planner
    devPlanner: 'Smart Development Planner', devPlannerShort: 'Dev Planner',
    selectGoal: 'Select Goal', currentLevel: 'Current Level', targetLevel: 'Target Level',
    availableResources: 'Available Resources', analyzeGoal: 'Analyze Goal',
    prerequisites: 'Prerequisites', developmentChain: 'Development Chain',
    totalCost: 'Total Cost', totalTime: 'Total Time', missingResources: 'Missing Resources',
    recommendedOrder: 'Recommended Order', adjustPlan: 'Adjust Plan', savePlan: 'Save Plan',
    loadPlan: 'Load Plan', prerequisiteMissing: 'Prerequisite Missing', svsTiming: 'SVS Timing',
    delayForSVS: 'Delay for SVS Day', resourceConflict: 'Resource Conflict', cheapestOption: 'Cheapest Option',
    assumptions: 'Assumptions Used', dataIncomplete: 'Some data is incomplete, plan is estimated.',
    // Hero Comparison by Usage
    usageComparison: 'Hero Comparison by Usage', usageComparisonShort: 'Usage Comparison',
    selectHeroesToCompare: 'Select Heroes to Compare', compareByUsage: 'Compare by Usage',
    skillImpact: 'Skill Impact', starImpact: 'Star Impact', exclusiveGear: 'Exclusive Gear',
    worthInvesting: 'Worth Investing?', betterAlternative: 'Better Alternative?',
    bestForRallyLead: 'Best for Rally Lead', bestForRallyJoin: 'Best for Rally Join',
    bestForAttack: 'Best for Attack', bestForDefense: 'Best for Defense',
    bestForF2P: 'Best for F2P', bestValue: 'Best Value for Investment',
    changesByGeneration: 'What Changes When You Reach a New Generation?',
    // Daily Event Assistant
    dailyAssistant: 'Daily Event Assistant', dailyAssistantShort: 'Daily Assistant',
    todayEvents: "Today's Events", dailyTasks: 'Daily Tasks', suitableActivities: 'Suitable Activities',
    dontMiss: "Don't Miss", freeRewards: 'Free Rewards', saveForUpcoming: 'Save for Upcoming',
    svsAlerts: 'SVS Alerts', allianceEvents: 'Alliance Events',
    markComplete: 'Mark Complete', saveProgress: 'Save Progress', dailySummary: 'Daily Summary',
    copySummary: 'Copy Summary for Alliance', whatToDoToday: "What to Do Today?", resourcesToGather: 'Resources to Gather',
    dontSpendNow: "What Not to Spend Now?", bestValueTasks: 'Best Value Tasks?',
    saveForUpcomingEvent: 'Save for Upcoming Event?', limitedTime: 'Priority if Time is Limited?',
    lastUpdated: 'Last Updated', confirmedDate: 'Confirmed Date', estimatedDate: 'Estimated Date',
    taskCompleted: 'Task Completed', allianceMessage: 'Alliance Message',
    // Navigation groups
    tools: 'Tools', heroTools: 'Hero Tools', combatTools: 'Combat Tools', devTools: 'Development Tools', eventTools: 'Event Tools',
    // Smart Calendar (free)
    calendarFreeNote: 'The calendar is completely free — no key or subscription required.',
    calendarEstimatedNote: 'Some dates are estimated based on community schedules, not official API data.',
    addEventBtn: 'Add Event',
    editEvent: 'Edit',
    deleteEvent: 'Delete',
    saveEvent: 'Save',
    cancelEvent: 'Cancel',
    eventName: 'Event name',
    eventCategory: 'Category',
    eventStart: 'Start time',
    eventEnd: 'End time',
    eventEstimated: 'Date is estimated (not confirmed)',
    eventSourceCommunity: 'Community',
    eventSourceLocal: 'Local',
    eventSourceApi: 'API (free)',
    sourceConfirmed: 'Confirmed',
    sourceEstimated: 'Estimated',
    noEvents: 'No events scheduled.',
    eventAdded: 'Event added.',
    eventUpdated: 'Event updated.',
    eventDeleted: 'Event deleted.',
    localStorageNote: 'Locally added events are saved in your browser only.',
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
