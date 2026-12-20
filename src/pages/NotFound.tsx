import { Link } from 'react-router-dom';
import { BookOpen, Calculator, Compass, Home, Shield, Users } from 'lucide-react';
import ArcticCard from '../components/ui/ArcticCard';
import ActionBadge from '../components/ui/ActionBadge';
import { useLang } from '../i18n';

export default function NotFound() {
  const { lang, dir } = useLang();
  const ar = lang === 'ar';
  return (
    <div
      className="min-h-screen arctic-backdrop flex flex-col items-center justify-center text-center px-4 py-12"
      dir={dir}
    >
      <Link
        to="/"
        dir="ltr"
        className="mb-8 inline-flex items-center gap-2.5 text-[#F2F6FB] hover:opacity-90 transition-opacity"
      >
        <span className="w-9 h-9 rounded-xl bg-[#55C8D9]/12 border border-[#55C8D9]/30 flex items-center justify-center text-[#55C8D9]">
          <Shield className="w-5 h-5" strokeWidth={1.9} />
        </span>
        <span className="font-heading font-extrabold tracking-[0.12em] text-sm">MOVAX GUIDE</span>
      </Link>

      <ArcticCard variant="gold" hudCorners className="w-full max-w-xl p-8 md:p-12 arctic-rise">
        <div className="flex justify-center mb-5">
          <ActionBadge tone="amber">
            <Compass className="w-3.5 h-3.5" />
            <span dir="ltr">STATUS 404</span>
          </ActionBadge>
        </div>

        <h1 className="font-heading font-extrabold text-6xl md:text-7xl tracking-tight tabular-nums gold-text mb-3">
          404
        </h1>
        <h2 className="font-heading font-bold text-xl md:text-2xl text-[#F2F6FB] mb-3">
          {ar ? 'الصفحة غير موجودة' : 'Page not found'}
        </h2>
        <p className="text-[#93A5BD] text-sm md:text-base leading-relaxed mb-8 max-w-md mx-auto">
          {ar
            ? 'الصفحة التي تبحث عنها غير موجودة أو تم نقلها.'
            : 'The page you are looking for does not exist or was moved.'}
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 gold-bg text-[#080E18] px-6 py-3 rounded-xl font-bold text-sm hover:brightness-105 transition-all"
          >
            <Home className="w-4 h-4" />
            <span>{ar ? 'العودة للرئيسية' : 'Back home'}</span>
          </Link>
          <Link
            to="/sections/guides"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm border border-[#55C8D9]/30 bg-[#55C8D9]/10 text-[#9AE6F2] hover:bg-[#55C8D9]/20 transition-all"
          >
            <BookOpen className="w-4 h-4" />
            <span>{ar ? 'تصفح الموسوعة' : 'Browse the encyclopedia'}</span>
          </Link>
        </div>

        <div className="mt-8 pt-6 border-t border-white/[0.08] flex flex-wrap justify-center gap-4 text-xs font-semibold text-[#7A8FA9]">
          <Link to="/heroes" className="inline-flex items-center gap-1.5 hover:text-[#9AE6F2] transition-colors">
            <Users className="w-3.5 h-3.5" />
            <span>{ar ? 'الأبطال' : 'Heroes'}</span>
          </Link>
          <Link to="/calculator" className="inline-flex items-center gap-1.5 hover:text-[#EED9A3] transition-colors">
            <Calculator className="w-3.5 h-3.5" />
            <span>{ar ? 'حاسبة التطوير' : 'Upgrade Calculator'}</span>
          </Link>
        </div>
      </ArcticCard>
    </div>
  );
}
