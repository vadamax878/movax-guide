import { Link } from 'react-router-dom';
import { useLang } from '../i18n';

export default function NotFound() {
  const { lang, dir } = useLang();
  const ar = lang === 'ar';
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4" dir={dir}>
      <div className="glass-3d p-12 md:p-24 rounded-[30px] max-w-lg">
        <h1 className="font-heading font-bold text-6xl gold-text mb-4">404</h1>
        <h2 className="font-bold text-2xl md:text-3xl text-white mb-4">{ar ? 'الصفحة غير موجودة' : 'Page not found'}</h2>
        <p className="text-white/40 text-lg font-arabic mb-8">
          {ar ? 'الصفحة التي تبحث عنها غير موجودة أو تم نقلها.' : 'The page you are looking for does not exist or was moved.'}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="gold-bg text-black px-8 py-3 rounded-full font-bold hover:scale-105 transition-all"
          >
            {ar ? 'العودة للرئيسية' : 'Back home'}
          </Link>
          <Link
            to="/sections/guides"
            className="px-8 py-3 rounded-full font-bold border border-white/15 text-white/80 hover:text-white hover:border-[#7FB0BE] transition-all"
          >
            {ar ? 'تصفح الموسوعة' : 'Browse the encyclopedia'}
          </Link>
        </div>
      </div>
    </div>
  );
}
