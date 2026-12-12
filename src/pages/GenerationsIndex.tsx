import { Link } from 'react-router-dom';
import { GENERATIONS } from '../data/generations';
import GenerationCard from '../components/generations/GenerationCard';

export default function GenerationsIndex() {
  const sorted = [...GENERATIONS].sort((a, b) => b.number - a.number);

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
          <span className="text-amber-500 font-medium">الأجيال</span>
        </nav>

        <div className="mb-8">
          <h1 className="font-heading font-bold text-3xl md:text-4xl gold-text mb-2 tracking-tight">
            الأجيال (19 جيل)
          </h1>
          <p className="text-white/50 text-sm font-arabic">
            يفتح كل جيل في يوم محدد من ولاية الحرب. من Generation 1 عند بدء الدولة حتى Generation 19 الأحدث.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8">
          {sorted.map((gen) => (
            <GenerationCard key={gen.number} gen={gen} />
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
