import { useState, useMemo } from 'react';
import { EXPERTS } from '../data/experts';
import ExpertCard from '../components/experts/ExpertCard';
import Layout from '../components/layout/Layout';
import { useLang } from '../i18n';
import { EXPERT_SPECIALTIES } from '../data/experts';

export default function ExpertsIndex() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const [genFilter, setGenFilter] = useState<number | 'all'>('all');
  const [specialtyFilter, setSpecialtyFilter] = useState<string | 'all'>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return EXPERTS.filter((e) => {
      if (genFilter !== 'all' && e.generation !== genFilter) return false;
      if (specialtyFilter !== 'all' && e.specialty !== specialtyFilter) return false;
      if (search) {
        const q = search.trim().toLocaleLowerCase('ar');
        return (
          e.name.toLocaleLowerCase('ar').includes(q) ||
          e.nameAr.toLocaleLowerCase('ar').includes(q) ||
          e.specialty.toLocaleLowerCase('ar').includes(q) ||
          e.specialtyAr.toLocaleLowerCase('ar').includes(q)
        );
      }
      return true;
    });
  }, [genFilter, specialtyFilter, search]);

  const generations = Array.from(new Set(EXPERTS.map((e) => e.generation))).sort();
  const specialties = Array.from(new Set(EXPERTS.map((e) => e.specialty)));

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="font-heading font-bold text-3xl md:text-4xl text-white mb-2 tracking-tight">
          {ar ? 'موسوعة الخبراء' : 'Expert Encyclopedia'}
        </h1>
        <p className="text-white/50 text-sm font-arabic mb-4">
          {ar
            ? `دليل شامل لنظام Expert System في Whiteout Survival — ${EXPERTS.length} خبير، مهارات، مواهب، وتكاليف التطوير.`
            : `Complete guide to the Expert System in Whiteout Survival — ${EXPERTS.length} experts, skills, talents, and development costs.`}
        </p>
        <div className="glass-3d p-4 md:p-6 rounded-[24px] border border-white/5 mb-2">
          <p className="text-[#7FB0BE] text-xs md:text-sm font-arabic mb-3">
            {ar ? 'يبدأ نظام الخبراء بالظهور عند وصول عمر المقاطعة إلى اليوم 120 تقريبًا. يتوفر الخبير الأول (سيريل) عند opening النظام، ويظهر خبراء آخرون مع تقدم عمر المقاطعة.' : 'The Expert System starts appearing when your state reaches approximately day 120. The first expert (Cyrille) unlocks when the system opens, and more experts appear as your state ages.'}
          </p>
        </div>
      </div>

      <div className="glass-3d p-6 md:p-10 rounded-[24px] mb-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">{ar ? 'تصفية حسب الجيل' : 'Filter by generation'}</label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setGenFilter('all')}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                  genFilter === 'all' ? 'gold-bg text-black' : 'border border-white/10 bg-white/5 text-white/60 hover:text-white hover:border-white/30'
                }`}
              >
                {ar ? 'الكل' : 'All'}
              </button>
              {generations.map((g) => (
                <button
                  key={g}
                  onClick={() => setGenFilter(g)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                    genFilter === g ? 'gold-bg text-black' : 'border border-white/10 bg-white/5 text-white/60 hover:text-white hover:border-white/30'
                  }`}
                >
                  {ar ? `الجيل ${g}` : `Gen ${g}`}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">{ar ? 'التخصص' : 'Specialty'}</label>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => setSpecialtyFilter('all')}
                className={`text-start px-3 py-1.5 rounded text-xs font-bold transition-all ${
                  specialtyFilter === 'all' ? 'gold-bg text-black' : 'bg-white/5 text-white/60 hover:text-white'
                }`}
              >
                {ar ? 'جميع التخصصات' : 'All specialties'}
              </button>
              {specialties.map((s) => {
                const spec = EXPERT_SPECIALTIES[s];
                return (
                  <button
                    key={s}
                    onClick={() => setSpecialtyFilter(s)}
                    className={`text-start px-3 py-1.5 rounded text-xs font-bold transition-all ${
                      specialtyFilter === s ? 'gold-bg text-black' : 'bg-white/5 text-white/60 hover:text-white'
                    }`}
                  >
                    {ar ? spec.labelAr : spec.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="space-y-2 flex flex-col justify-end">
            <label className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">{ar ? 'بحث' : 'Search'}</label>
            <input
              type="text"
              placeholder={ar ? 'ابحث باسم الخبير أو التخصص...' : 'Search expert name or specialty...'}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-3 py-2 rounded bg-black/40 border border-white/5 text-white focus:outline-none focus:border-amber-500 text-sm font-arabic"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-3d p-16 rounded-[24px] text-center border border-white/5">
          <p className="text-white/50 text-lg font-arabic">{ar ? 'لا توجد نتائج تطابق معايير التصفية المختارة.' : 'No results match the selected filters.'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5 md:gap-7">
          {filtered.map((expert) => (
            <ExpertCard key={expert.id} expert={expert} />
          ))}
        </div>
      )}
    </Layout>
  );
}
