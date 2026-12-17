import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EXPERTS, ExpertSpecialty } from '../data/experts';
import Layout from '../components/layout/Layout';
import ExpertCard from '../components/experts/ExpertCard';
import { useLang } from '../i18n';

export default function ExpertsIndex() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const [search, setSearch] = useState('');
  const [spec, setSpec] = useState<string>('all');

  const SPECIALTIES: { key: ExpertSpecialty | 'all'; ar: string; en: string }[] = [
    { key: 'all', ar: 'الكل', en: 'All' },
    { key: 'field_march', ar: 'مسيرة الميدان', en: 'Field March' },
    { key: 'rally_lead', ar: 'قيادة الهجمات الجماعية', en: 'Rally Lead' },
    { key: 'garrison_lead', ar: 'قيادة الحامية', en: 'Garrison Lead' },
    { key: 'exploration', ar: 'الاستكشاف', en: 'Exploration' },
    { key: 'bear_leader', ar: 'قائد صيد الدببة', en: 'Bear Leader' },
    { key: 'bear_join', ar: 'انضمام لصيد الدببة', en: 'Bear Join' },
    { key: 'economy', ar: 'الاقتصاد', en: 'Economy' },
  ];

  const filtered = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('ar');
    return EXPERTS.filter((e) => {
      if (spec !== 'all' && !e.specialties.includes(spec as any)) return false;
      if (!q) return true;
      return (
        e.name.toLocaleLowerCase('ar').includes(q) ||
        e.nameAr.toLocaleLowerCase('ar').includes(q) ||
        e.descriptionAr.toLocaleLowerCase('ar').includes(q) ||
        e.description.toLocaleLowerCase('ar').includes(q)
      );
    });
  }, [search, spec]);

  return (
    <Layout>
      <nav className="container mx-auto px-4 md:px-8 mb-6 flex items-center gap-1 text-white/40 text-xs sm:text-sm font-arabic">
        <Link to="/" className="hover:text-white transition-colors">{ar ? 'الرئيسية' : 'Home'}</Link>
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" />
        </svg>
        <span className="text-amber-500 font-medium">{ar ? 'نظام الخبراء' : 'Expert System'}</span>
      </nav>

      <div className="mb-8">
        <h1 className="font-heading font-bold text-3xl md:text-4xl gold-text mb-2 tracking-tight">
          {ar ? 'نظام الخبراء' : 'Expert System'}
        </h1>
        <p className="text-white/50 text-sm font-arabic">
          {ar
            ? `دليل خبراء Whiteout Survival — ${EXPERTS.length} خبير متخصص في أنواع المعارك والأبطال والاستراتيجيات. صفِّف حسب التخصص أو ابحث باسم الخبير.`
            : `Whiteout Survival expert system — ${EXPERTS.length} specialists across battle types, heroes, and strategies. Filter by specialty or search by name.`}
        </p>
      </div>

      <div className="glass-3d p-6 rounded-[24px] mb-8 space-y-4">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={ar ? 'ابحث باسم الخبير أو التخصص (عربي أو إنجليزي)…' : 'Search expert name or specialty (Arabic or English)…'}
          aria-label={ar ? 'بحث في الخبراء' : 'Search experts'}
          className="w-full md:max-w-md px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-500"
        />
        <div className="flex flex-wrap gap-2">
          {SPECIALTIES.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setSpec(c.key)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${spec === c.key ? 'gold-bg text-black' : 'border border-white/10 bg-white/5 text-white/60 hover:text-white hover:border-white/30'}`}
            >
              {ar ? c.ar : c.en}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-white/40">{ar ? `${filtered.length} من ${EXPERTS.length} خبير` : `${filtered.length} of ${EXPERTS.length} experts`}</p>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-3d p-16 rounded-[24px] text-center border border-white/5">
          <p className="text-white/50 text-lg font-arabic">{ar ? 'لا توجد نتائج تطابق البحث أو التخصص المختار.' : 'No results match the search or selected specialty.'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((expert) => (
            <ExpertCard key={expert.id} expert={expert} />
          ))}
        </div>
      )}
    </Layout>
  );
}
