// MOVAX GUIDE — Archive page.
// Static reference data for buildings, resources, research, troops, gear,
// charms, items, and core game data. No interactive calculators here.
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { useLang } from '../i18n';
import {
  BUILDINGS_LIB, RESEARCH_LIB, TROOPS_LIB, PETS_LIB,
  CHIEF_GEAR_SLOTS, CHARM_SLOTS, HERO_GEAR_SLOTS, ITEMS_LIB,
  EXPERTS_LIB,
} from '../data/sections';

const ARCHIVE_CATEGORIES: Array<{
  key: string;
  icon: string;
  label: string;
  labelAr: string;
  count: number;
  to: string;
}> = [
  { key: 'buildings', icon: '🏛️', label: 'Buildings', labelAr: 'المباني', count: 0, to: '/sections/buildings' },
  { key: 'resources', icon: '💰', label: 'Resources', labelAr: 'الموارد', count: 0, to: '/economy' },
  { key: 'research', icon: '🔬', label: 'Research', labelAr: 'الأبحاث', count: 0, to: '/sections/research' },
  { key: 'troops', icon: '⚔️', label: 'Troops', labelAr: 'القوات', count: 0, to: '/sections/troops' },
  { key: 'chief-gear', icon: '👑', label: 'Chief Gear', labelAr: 'عتاد الحاكم', count: 0, to: '/development' },
  { key: 'charms', icon: '💎', label: 'Charms', labelAr: 'تمائم الحاكم', count: 0, to: '/development' },
  { key: 'hero-gear', icon: '🛡️', label: 'Hero Gear', labelAr: 'عتاد الأبطال', count: 0, to: '/development' },
  { key: 'items', icon: '📦', label: 'Items', labelAr: 'العناصر والمستلزمات', count: 0, to: '/sections/resources' },
  { key: 'experts', icon: '🎓', label: 'Experts', labelAr: 'الخبراء', count: 0, to: '/experts' },
  { key: 'pets', icon: '🐾', label: 'Pets', labelAr: 'الحيوانات الأليفة', count: 0, to: '/sections/pets' },
];

const COPY = {
  ar: {
    kicker: 'الأرشيف المرجعي',
    title: 'الأرشيف — معلومات اللعبة الثابتة',
    intro: 'مرجع للمعلومات الثابتة الخاصة باللعبة: المباني، الموارد، الأبحاث، القوات، العتاد، التمائم، العناصر، والبيانات الأساسية. هذا الأرشيف للعرض والمرجع فقط؛ الحاسبات التفاعلية تبقى في أدواتها المناسبة.',
    searchPlaceholder: 'البحث في الأرشيف…',
    noResults: 'لا نتائج مطابقة.',
    note: 'البيانات من مجموعة whiteout-survival-data@0.12.0. الأسماء العربية تُستخدم عند توفرها.',
  },
  en: {
    kicker: 'Reference Archive',
    title: 'Archive — Static Game Data',
    intro: 'Reference for static game data: buildings, resources, research, troops, gear, charms, items, and core data. This archive is for viewing and reference only; interactive calculators remain in their respective tools.',
    searchPlaceholder: 'Search archive…',
    noResults: 'No matching results.',
    note: 'Data from whiteout-survival-data@0.12.0. Arabic names are used where available.',
  },
} as const;

export default function Archive() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const c = COPY[lang];

  // Count items per category for display
  const counts = useMemo(() => ({
    buildings: BUILDINGS_LIB.length,
    resources: ITEMS_LIB.length,
    research: RESEARCH_LIB.length,
    troops: TROOPS_LIB.length,
    'chief-gear': CHIEF_GEAR_SLOTS.length,
    charms: CHARM_SLOTS.length,
    'hero-gear': HERO_GEAR_SLOTS.length,
    items: ITEMS_LIB.length,
    experts: EXPERTS_LIB.length,
    pets: PETS_LIB.length,
  }), []);

  const categories = ARCHIVE_CATEGORIES.map(cat => ({
    ...cat,
    count: counts[cat.key as keyof typeof counts] ?? 0,
  }));

  return (
    <Layout>
      <section className="glass-3d p-8 md:p-16 rounded-[30px] mb-16 md:mb-24">
        <div className="mb-10">
          <span className="text-amber-500 text-xs font-bold uppercase tracking-wider mb-2 block">{c.kicker}</span>
          <h1 className="font-heading font-bold text-4xl md:text-5xl gold-text mb-4 tracking-tight">{c.title}</h1>
          <p className="text-white/60 text-sm md:text-base font-arabic leading-relaxed max-w-2xl">{c.intro}</p>
        </div>

        <p className="text-[11px] text-[#5f6d7d] mb-8 max-w-3xl">{c.note}</p>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.key}
              to={cat.to}
              className="block bg-[#101722] border border-white/5 rounded-2xl p-6 hover:border-[#7FB0BE]/40 hover:bg-white/5 transition-colors"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-3xl" aria-hidden>{cat.icon}</span>
                <span className="text-xs font-bold text-[#929EAD] uppercase tracking-wider">{ar ? 'مرجع مرجعي' : 'Reference'}</span>
              </div>
              <h3 className="font-bold text-white text-lg mb-2">{ar ? cat.labelAr : cat.label}</h3>
              <p className="text-[11px] text-[#B9C4D1] mb-4">{cat.count} {ar ? 'عنصر' : 'items'}</p>
              <span className="text-xs text-[#7FB0BE] hover:text-[#9CC7D2]">
                {ar ? 'افتح المرجع →' : 'Open reference →'}
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-white/10">
          <h3 className="font-bold text-white text-lg mb-4">{ar ? 'روابط سريعة للأدوات التفاعلية' : 'Quick links to interactive tools'}</h3>
          <div className="grid md:grid-cols-3 gap-4">
            <Link to="/calculator" className="bg-[#D6AE63]/10 border border-[#D6AE63]/30 text-[#D6AE63] px-4 py-3 rounded-xl text-sm hover:bg-[#D6AE63]/20 transition-colors">
              {ar ? 'حاسبة التطوير' : 'Upgrade Calculator'}
            </Link>
            <Link to="/development" className="bg-[#D6AE63]/10 border border-[#D6AE63]/30 text-[#D6AE63] px-4 py-3 rounded-xl text-sm hover:bg-[#D6AE63]/20 transition-colors">
              {ar ? 'التطوير' : 'Development'}
            </Link>
            <Link to="/economy" className="bg-[#D6AE63]/10 border border-[#D6AE63]/30 text-[#D6AE63] px-4 py-3 rounded-xl text-sm hover:bg-[#D6AE63]/20 transition-colors">
              {ar ? 'الاقتصاد' : 'Economy'}
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
