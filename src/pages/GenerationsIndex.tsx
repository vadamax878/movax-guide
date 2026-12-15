import { Link } from 'react-router-dom';
import { GENERATIONS } from '../data/generations';
import GenerationCard from '../components/generations/GenerationCard';
import Layout from '../components/layout/Layout';
import { useLang } from '../i18n';

export default function GenerationsIndex() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const sorted = [...GENERATIONS].sort((a, b) => a.number - b.number);

  return (
    <Layout>
      <nav className="container mx-auto px-4 md:px-8 mb-6 flex items-center gap-1 text-white/40 text-xs sm:text-sm font-arabic">
          <Link to="/" className="hover:text-white transition-colors">{ar ? 'الرئيسية' : 'Home'}</Link>
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" />
          </svg>
          <span className="text-amber-500 font-medium">{ar ? 'الأجيال' : 'Generations'}</span>
        </nav>

        <div className="mb-8">
          <h1 className="font-heading font-bold text-3xl md:text-4xl gold-text mb-2 tracking-tight">
            {ar ? `الأجيال (${GENERATIONS.length} جيل)` : `Generations (${GENERATIONS.length})`}
          </h1>
          <p className="text-white/50 text-sm font-arabic">
            {ar
              ? 'يفتح كل جيل في يوم محدد من تقويم ولاية الحرب، من الجيل الأول عند بدء الدولة حتى الجيل الأحدث.'
              : 'Each generation unlocks on a set day of the state timeline, from Generation 1 at the state\'s start to the latest generation.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8">
          {sorted.map((gen) => (
            <GenerationCard key={gen.number} gen={gen} />
          ))}
        </div>
      </Layout>
  );
}
