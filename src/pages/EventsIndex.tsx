import { Link } from 'react-router-dom';
import { EVENTS } from '../data/events';

export default function EventsIndex() {
  return (
    <div className="min-h-screen flex flex-col" dir="rtl">
      <header className="border-b border-white/5 bg-[#050505]/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 md:px-8 h-16 md:h-20 flex items-center justify-between">
          <Link
            to="/"
            className="font-heading font-bold text-2xl md:text-3xl text-white tracking-tight flex items-center gap-2"
          >
            <span className="text-amber-500">MOVAX</span> GUIDE
          </Link>
          <nav className="hidden md:flex items-center gap-1 md:gap-6 text-right">
            <Link to="/" className="text-sm md:text-base font-medium text-white/60 hover:text-white transition-colors">
              الرئيسية
            </Link>
            <Link
              to="/heroes"
              className="text-sm md:text-base font-medium text-white/60 hover:text-white transition-colors"
            >
              الأبطال
            </Link>
            <Link
              to="/generations"
              className="text-sm md:text-base font-medium text-white/60 hover:text-white transition-colors"
            >
              الأجيال
            </Link>
            <Link
              to="/about-ratings"
              className="text-sm md:text-base font-medium text-white/60 hover:text-white transition-colors"
            >
              حول التقييم
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 md:px-8 py-10 md:py-16">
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
      </main>

      <footer className="border-t border-white/5 bg-[#050505] py-8 mt-auto">
        <div className="container mx-auto px-4 md:px-8 text-center">
          <p className="text-white/40 text-sm font-arabic">MOVAX GUIDE — موسوعة غير رسمية لألعاب Whiteout Survival.</p>
        </div>
      </footer>
    </div>
  );
}
