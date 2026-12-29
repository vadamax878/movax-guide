import { useLang } from '../../i18n';

export default function Footer() {
  const { lang, dir } = useLang();
  const ar = lang === 'ar';
  return (
    <footer className="border-t border-white/[0.06] bg-[#080808]/95 pt-14 pb-28 lg:py-16 mt-auto" dir={dir}>
      <div className="container mx-auto px-4 md:px-8 text-center">
        <div
          dir="ltr"
          className="inline-flex items-center justify-center gap-1.5 font-heading font-extrabold text-xl md:text-2xl text-white tracking-tight mb-6"
        >
          <span className="lux-gold-text">MOVAX</span>
          <span>GUIDE</span>
        </div>
        <p className="text-[#9898A2] text-xs md:text-sm max-w-2xl mx-auto leading-7 mb-6">
          {ar
            ? 'موسوعة شاملة لأبطال لعبة Whiteout Survival من الجيل 1 إلى الجيل 19، مع التقييمات والعتاد والفعاليات.'
            : 'A complete Whiteout Survival encyclopedia covering heroes from Generation 1 to 19, with ratings, gear and events.'}
        </p>
        <div className="flex flex-wrap justify-center gap-4 md:gap-8 text-[#7A8FA9] text-xs md:text-sm">
          <span>{ar ? 'جميع الحقوق محفوظة © 2026' : 'All rights reserved © 2026'}</span>
          <span dir="ltr">MOVAX GUIDE</span>
        </div>
        <p className="text-[#5E5E66]/80 text-[10.5px] md:text-xs mt-6 max-w-2xl mx-auto leading-6">
          {ar
            ? 'مشروع معجب غير رسمي — غير تابع لـ Century Games أو مؤيد منها أو برعايتها. Whiteout Survival علامة تجارية لمالكها.'
            : 'Unofficial fan project — not affiliated with, endorsed or sponsored by Century Games. Whiteout Survival is a trademark of its owner.'}
        </p>
      </div>
    </footer>
  );
}