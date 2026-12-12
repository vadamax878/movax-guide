import { Link, useParams } from 'react-router-dom';
import { EVENT_BY_ID } from '../data/events';

export default function EventPage() {
  const { slug } = useParams();
  const event = slug ? EVENT_BY_ID.get(slug as string) : undefined;

  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center text-center px-4" dir="rtl">
        <div className="glass-3d p-12 md:p-24 rounded-[30px] max-w-lg">
          <h1 className="font-heading font-bold text-6xl gold-text mb-4">الفعالية غير موجودة</h1>
          <p className="text-white/40 text-lg font-arabic mb-8">
            الفعالية التي تبحث عنها غير مسجلة في قاعدة البيانات.
          </p>
          <Link
            to="/events"
            className="gold-bg text-black px-8 py-3 rounded-full font-bold hover:scale-105 transition-all"
          >
            العودة لقائمة الفعاليات
          </Link>
        </div>
      </div>
    );
  }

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
              to="/events"
              className="text-sm md:text-base font-medium text-white/60 hover:text-white transition-colors"
            >
              الفعاليات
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
          <Link to="/events" className="hover:text-white transition-colors">الفعاليات</Link>
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" />
          </svg>
          <span className="text-amber-500 font-medium">{event.name}</span>
        </nav>

        <section className="glass-3d p-6 md:p-12 rounded-[30px] mb-12 relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="relative z-10 text-right">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-3 block">
              فعالية
            </span>
            <h1 className="font-heading font-bold text-5xl md:text-6xl gold-text mb-4 tracking-tight">
              {event.name}
            </h1>
            <h2 className="text-2xl md:text-3xl text-amber-400 font-bold mb-6">{event.nameAr}</h2>
            <div className="flex flex-wrap gap-2 mb-6 text-xs sm:text-sm">
              {event.relatedGenerations.map((g: number) => (
                <span key={g} className="px-3 py-1 rounded bg-white/5 text-white/70 border border-white/10">
                  Gen {g}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="glass-3d p-6 md:p-10 rounded-[24px] mb-10">
          <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider text-right mb-4">
            شرح الفعالية
          </h3>
          <div className="space-y-4 text-white/70 text-sm font-arabic leading-relaxed">
            {event.descriptionAr.split('\n\n').map((p: string, i: number) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </section>

        <section className="glass-3d p-6 md:p-10 rounded-[24px] mb-10">
          <div className="flex flex-col md:flex-row justify-between items-end mb-6 gap-4">
            <div>
              <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider text-right mb-2">
                المكافآت
              </h3>
              <p className="text-white/60 text-sm font-arabic">
                ما تحصل عليه من المشاركة في هذه الفعالية.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {event.rewardsAr.map((r: string, i: number) => (
              <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
                <span className="text-amber-400 font-bold text-sm block mb-1">◆</span>
                <p className="text-white text-sm font-arabic">{r}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="glass-3d p-6 md:p-10 rounded-[24px] mb-10">
          <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider text-right mb-4">
            الاستراتيجية الموصى بها
          </h3>
          <div className="space-y-4 text-white/70 text-sm font-arabic leading-relaxed">
            {event.strategyAr.split('\n\n').map((p: string, i: number) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </section>

        <div className="text-right mt-8 mb-4 text-[10px] text-white/30 font-arabic uppercase tracking-wider">
          مصدر البيانات: wosunraveled.com و مصادر المجتمع العربي. لا توجد تقييمات أو تشكيلات غير موثقة.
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
