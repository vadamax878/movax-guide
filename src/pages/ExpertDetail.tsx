import { useParams } from 'react-router-dom';
import { EXPERT_BY_SLUG, SPECIALTY_LABELS } from '../data/experts';
import Layout from '../components/layout/Layout';
import { useLang } from '../i18n';

export default function ExpertDetail() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const { slug } = useParams<{ slug: string }>();
  const expert = EXPERT_BY_SLUG.get(slug || '');

  if (!expert) {
    return (
      <Layout>
        <div className="glass-3d p-16 rounded-[24px] text-center border border-white/5">
          <h1 className="font-heading font-bold text-2xl text-white mb-2">{ar ? 'الخبير غير موجود' : 'Expert not found'}</h1>
          <p className="text-white/50">{ar ? 'الخبير الذي تبحث عنه غير متوفر.' : 'The expert you are looking for is not available.'}</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <nav className="container mx-auto px-4 md:px-8 mb-6 flex items-center gap-1 text-white/40 text-xs sm:text-sm font-arabic">
        <a href="/" className="hover:text-white transition-colors">{ar ? 'الرئيسية' : 'Home'}</a>
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" />
        </svg>
        <span className="text-amber-500 font-medium">{ar ? expert.nameAr : expert.name}</span>
      </nav>

      <div className="mb-8">
        <h1 className="font-heading font-bold text-3xl md:text-4xl gold-text mb-2 tracking-tight">
          {ar ? expert.nameAr : expert.name}
        </h1>
        <p className="text-amber-400 text-xs md:text-sm font-medium mb-1">{ar ? expert.titleAr : expert.title}</p>
        <p className="text-white/60 text-sm font-arabic leading-relaxed mb-4">
          {ar ? expert.descriptionAr : expert.description}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-3d p-6 rounded-[24px]">
          <h2 className="font-bold text-white text-lg mb-3">{ar ? 'التخصصات' : 'Specialties'}</h2>
          <div className="flex flex-wrap gap-2">
            {expert.specialties.map((s) => {
              const label = SPECIALTY_LABELS[s];
              return (
                <span key={s} className={`px-3 py-1.5 rounded text-xs font-bold border ${label.color}`}>
                  {ar ? label.labelAr : label.label}
                </span>
              );
            })}
          </div>
          <h2 className="font-bold text-white text-lg mt-6 mb-3">{ar ? 'الأبطال الموصى بهم' : 'Recommended Heroes'}</h2>
          <div className="flex flex-wrap gap-2">
            {expert.recommendedHeroes.map((h) => (
              <span key={h} className="px-3 py-1 rounded bg-white/5 text-white/70 border border-white/10 text-xs sm:text-sm capitalize">
                {h}
              </span>
            ))}
          </div>
          <h2 className="font-bold text-white text-lg mt-6 mb-3">{ar ? 'تركيز الأجيال' : 'Generation Focus'}</h2>
          <div className="flex flex-wrap gap-2">
            {expert.generationFocus.map((g) => (
              <span key={g} className="px-3 py-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-bold">
                {ar ? `الجيل ${g}` : `Gen ${g}`}
              </span>
            ))}
          </div>
        </div>
        <div className="glass-3d p-6 rounded-[24px]">
          <h2 className="font-bold text-white text-lg mb-3">{ar ? 'نصائح الخبير' : 'Expert Tips'}</h2>
          <ul className="space-y-3 text-white/60 text-sm font-arabic leading-relaxed">
            {(ar ? expert.tipsAr : expert.tips).map((tip, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-amber-400">▸</span>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Layout>
  );
}
