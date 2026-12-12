import { Link } from 'react-router-dom';
import { EVENTS } from '../data/events';
import Layout from '../components/layout/Layout';

export default function EventsIndex() {
  return (
    <Layout>
      <nav className="container mx-auto px-4 md:px-8 mb-6 flex items-center gap-1 text-white/40 text-xs sm:text-sm font-arabic">
          <Link to="/" className="hover:text-white transition-colors">الرئيسية</Link>
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" />
          </svg>
          <span className="text-amber-500 font-medium">الفعاليات</span>
        </nav>

        <div className="mb-8">
          <h1 className="font-heading font-bold text-3xl md:text-4xl gold-text mb-2 tracking-tight">
            الفعاليات والأحداث
          </h1>
          <p className="text-white/50 text-sm font-arabic">
            شرح كل فعالية في لعبة Whiteout Survival، مع مكافآتها واستراتيجيات اللعب المثلى.
          </p>
        </div>

        <div className="space-y-5 md:space-y-8">
          {EVENTS.map((event) => (
            <div
              key={event.id}
              className="glass-3d p-6 md:p-10 rounded-[24px] border border-white/5 group hover:border-amber-500/30 transition-all cursor-pointer"
              onClick={() => (window.location.href = `/events/${event.slug}`)}
            >
              <div className="flex items-start justify-between mb-3">
                <h2 className="font-heading font-bold text-xl md:text-2xl text-white group-hover:text-amber-400 transition-colors">
                  {event.name}
                </h2>
                <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-2 py-1 rounded">
                  فعالية
                </span>
              </div>
              <p className="text-white/60 text-sm font-arabic leading-relaxed mb-4 line-clamp-3">
                {event.descriptionAr}
              </p>
              <div className="flex flex-wrap gap-2 mb-4">
                {event.rewardsAr.map((r: string, i: number) => (
                  <span key={i} className="px-3 py-1 rounded bg-white/5 text-white/70 border border-white/10 text-xs sm:text-sm">
                    {r}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm text-white/50 font-arabic">
                <span className="text-amber-500">•</span>
                مرتبطة بأجيال: {event.relatedGenerations.map((g: number) => `Gen ${g}`).join('، ')}
              </div>
            </div>
          ))}
        </div>
      </Layout>
  );
}
