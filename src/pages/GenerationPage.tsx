import { Link, useParams } from 'react-router-dom';
import { HEROES_BY_GEN } from '../data/heroes';
import { GENERATION_BY_ID } from '../data/generations';
import { Hero } from '../types';
import HeroCard from '../components/heroes/HeroCard';
import Layout from '../components/layout/Layout';

export default function GenerationPage() {
  const { gen } = useParams();
  const num = gen ? parseInt(gen.replace('gen-', ''), 10) : NaN;
  const generation = GENERATION_BY_ID.get(num as never);

  if (!generation) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center text-center px-4">
          <div className="glass-3d p-12 md:p-24 rounded-[30px] max-w-lg">
          <h1 className="font-heading font-bold text-6xl gold-text mb-4">الجيل غير موجود</h1>
          <p className="text-white/40 text-lg font-arabic mb-8">
            الجيل الذي تبحث عنه غير مسجل في قاعدة البيانات.
          </p>
          <Link
            to="/generations"
            className="gold-bg text-black px-8 py-3 rounded-full font-bold hover:scale-105 transition-all"
          >
            العودة لقائمة الأجيال
          </Link>
        </div>
        </div>
      </Layout>
    );
  }

  const heroes: Hero[] = HEROES_BY_GEN.get(num as never) ?? [];

  return (
    <Layout>
      <nav className="container mx-auto px-4 md:px-8 mb-6 flex items-center gap-1 text-white/40 text-xs sm:text-sm font-arabic">
          <Link to="/" className="hover:text-white transition-colors">الرئيسية</Link>
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" />
          </svg>
          <Link to="/generations" className="hover:text-white transition-colors">الأجيال</Link>
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" />
          </svg>
          <span className="text-amber-500 font-medium">Gen {generation.number}</span>
        </nav>

        <section className="glass-3d p-6 md:p-12 rounded-[30px] mb-12 relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="relative z-10 text-right">
            <div className="gold-bg text-black px-4 py-2 rounded-full font-heading font-bold text-xl inline-block mb-4">
              Generation {generation.number}
            </div>
            <h1 className="font-heading font-bold text-5xl md:text-6xl gold-text mb-3 tracking-tight">
              اليوم {generation.unlockDay} من ولاية الحرب
            </h1>
            <p className="text-white/50 text-lg font-arabic leading-relaxed max-w-2xl">
              {generation.description}
            </p>
            <div className="mt-6 flex flex-wrap gap-2 text-xs sm:text-sm">
              {generation.topHeroBattleTypes.map((bt: string) => (
                <span key={bt} className="px-3 py-1 rounded bg-white/5 text-white/60 border border-white/10">
                  {bt}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xs font-bold text-amber-400 uppercase tracking-wider">
              أبطال هذا الجيل ({heroes.length})
            </h2>
            <span className="text-xs font-bold text-white/40">أقوى أولاً</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5 md:gap-7">
            {heroes.length > 0 ? (
              heroes.map((hero) => (
                <Link key={hero.id} to={`/heroes/${hero.slug}`}>
                  <HeroCard hero={hero} />
                </Link>
              ))
            ) : (
              <div className="col-span-full text-center py-10 border border-dashed border-white/10 rounded-xl bg-white/5">
                <p className="text-white/50 text-sm font-arabic">لا توجد أبطال مسجلة لهذا الجيل.</p>
              </div>
            )}
          </div>
        </section>

        <section className="glass-3d p-6 md:p-10 rounded-[24px]">
          <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider text-right mb-4">
            من تبني أولاً؟
          </h3>
          <div className="text-center py-10 border border-dashed border-white/10 rounded-xl bg-white/5">
            <p className="text-white/50 text-sm font-arabic">
              لا تتوفر توصيات بناء موثقة لهذا الجيل من المصدر المرجعي (wosunraveled.com).
            </p>
          </div>
        </section>

        <div className="text-right mt-8 mb-4 text-[10px] text-white/30 font-arabic uppercase tracking-wider">
          مصدر البيانات: wosunraveled.com — يتم تحديث البيانات عند إصدار أجيال جديدة أو تعديلات توازن اللعبة.
        </div>
      </Layout>
  );
}
