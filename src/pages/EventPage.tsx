import { Link, useParams } from 'react-router-dom';
import { EVENT_BY_ID } from '../data/events';
import Layout from '../components/layout/Layout';
import GameImage from '../components/ui/GameImage';
import { EVENT_IMAGES } from '../data/imageMap';
import { useLang } from '../i18n';

export default function EventPage() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const { slug } = useParams();
  const event = slug ? EVENT_BY_ID.get(slug as string) : undefined;

  if (!event) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center text-center px-4">
          <div className="glass-3d p-12 md:p-24 rounded-[30px] max-w-lg">
          <h1 className="font-heading font-bold text-6xl gold-text mb-4">404</h1>
          <p className="text-white/40 text-lg font-arabic mb-8">
            {ar ? 'الفعالية التي تبحث عنها غير مسجلة في قاعدة البيانات.' : 'The event you are looking for is not in the database.'}
          </p>
          <Link
            to="/events"
            className="gold-bg text-black px-8 py-3 rounded-full font-bold hover:scale-105 transition-all"
          >
            {ar ? 'العودة لقائمة الفعاليات' : 'Back to events'}
          </Link>
        </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <nav className="container mx-auto px-4 md:px-8 mb-6 flex items-center gap-1 text-white/40 text-xs sm:text-sm font-arabic">
          <Link to="/" className="hover:text-white transition-colors">{ar ? 'الرئيسية' : 'Home'}</Link>
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" />
          </svg>
          <Link to="/events" className="hover:text-white transition-colors">{ar ? 'الفعاليات' : 'Events'}</Link>
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" />
          </svg>
          <span className="text-amber-500 font-medium">{ar ? event.nameAr : event.name}</span>
        </nav>

        <section className="glass-3d p-6 md:p-12 rounded-[30px] mb-12 relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="relative z-10 text-start">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-3 block">
              {ar ? 'فعالية' : 'Event'}
            </span>
            <h1 className="font-heading font-bold text-5xl md:text-6xl gold-text mb-4 tracking-tight">
              {ar ? event.nameAr : event.name}
            </h1>
            <h2 className="text-2xl md:text-3xl text-amber-400 font-bold mb-6">{ar ? event.name : event.nameAr}</h2>
            <div className="flex flex-wrap gap-2 mb-6 text-xs sm:text-sm">
              {event.relatedGenerations.map((g: number) => (
                <span key={g} className="px-3 py-1 rounded bg-white/5 text-white/70 border border-white/10">
                  {ar ? `جيل ${g}` : `Gen ${g}`}
                </span>
              ))}
            </div>
            <GameImage src={EVENT_IMAGES[event.slug]} alt={event.name} eager className="w-full h-44 md:h-64 object-cover rounded-2xl" />
          </div>
        </section>

        <section className="glass-3d p-6 md:p-10 rounded-[24px] mb-10">
          <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider text-start mb-4">
            {ar ? 'شرح الفعالية' : 'About this event'}
          </h3>
          <div className="space-y-4 text-white/70 text-sm font-arabic leading-relaxed">
            {(ar ? event.descriptionAr : event.description).split('\n\n').map((p: string, i: number) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </section>

        <section className="glass-3d p-6 md:p-10 rounded-[24px] mb-10">
          <div className="flex flex-col md:flex-row justify-between items-end mb-6 gap-4">
            <div>
              <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider text-start mb-2">
                {ar ? 'المكافآت' : 'Rewards'}
              </h3>
              <p className="text-white/60 text-sm font-arabic">
                {ar ? 'ما تحصل عليه من المشاركة في هذه الفعالية.' : 'What you earn from taking part in this event.'}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {(ar ? event.rewardsAr : event.rewards).map((r: string, i: number) => (
              <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
                <span className="text-amber-400 font-bold text-sm block mb-1">◆</span>
                <p className="text-white text-sm font-arabic">{r}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="glass-3d p-6 md:p-10 rounded-[24px] mb-10">
          <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider text-start mb-4">
            {ar ? 'الاستراتيجية الموصى بها' : 'Recommended strategy'}
          </h3>
          <div className="space-y-4 text-white/70 text-sm font-arabic leading-relaxed">
            {(ar ? event.strategyAr : event.strategy).split('\n\n').map((p: string, i: number) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </section>

        {event.tipsAr && event.tipsAr.length > 0 ? (
          <section className="glass-3d p-6 md:p-10 rounded-[24px] mb-10 relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="relative z-10">
              <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider text-start mb-4">
                {ar ? 'نصائح وحيل مجتمعية' : 'Community tips'}
              </h3>
              <ul className="space-y-3 text-white/70 text-sm font-arabic leading-relaxed list-disc list-inside">
                {event.tipsAr.map((tip, i) => (
                  <li key={i}>
                    <span className="text-emerald-400 font-bold me-2">►</span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        <div className="text-start mt-8 mb-4 text-[10px] text-white/30 font-arabic uppercase tracking-wider">
          {ar ? 'لا توجد تقييمات أو تشكيلات غير موثقة.' : 'No undocumented ratings or formations.'}
        </div>
      </Layout>
  );
}
