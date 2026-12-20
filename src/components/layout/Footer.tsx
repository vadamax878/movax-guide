import { useLang } from '../../i18n';

export default function Footer() {
  const { lang, dir } = useLang();
  const ar = lang === 'ar';
  return (
    <footer className="border-t border-white/[0.06] bg-[#060A13]/90 pt-10 pb-24 lg:py-14 mt-auto" dir={dir}>
      <div className="container mx-auto px-4 md:px-8 text-center">
        <div
          dir="ltr"
          className="inline-flex items-center justify-center gap-1.5 font-heading font-extrabold text-xl md:text-2xl text-white tracking-tight mb-4"
        >
          <span className="gold-premium-text">MOVAX</span>
          <span>GUIDE</span>
        </div>
        <p className="text-[#93A5BD] text-xs md:text-sm max-w-2xl mx-auto leading-6 mb-5">
          {ar
            ? 'موسوعة شاملة لأبطال لعبة Whiteout Survival من الجيل 1 إلى الجيل 19، مع التقييمات والعتاد والفعاليات.'
            : 'A complete Whiteout Survival encyclopedia covering heroes from Generation 1 to 19, with ratings, gear and events.'}
        </p>
        <div className="flex flex-wrap justify-center gap-4 md:gap-8 text-[#8195B0] text-xs md:text-sm">
          <span>{ar ? 'جميع الحقوق محفوظة © 2026' : 'All rights reserved © 2026'}</span>
          <span dir="ltr">MOVAX GUIDE</span>
        </div>
        <p className="text-[#7A8FA9]/80 text-[10.5px] md:text-xs mt-4 max-w-2xl mx-auto leading-5">
          {ar
            ? 'مشروع معجب غير رسمي — غير تابع لـ Century Games أو مؤيد منها أو برعايتها. Whiteout Survival علامة تجارية لمالكها.'
            : 'Unofficial fan project — not affiliated with, endorsed or sponsored by Century Games. Whiteout Survival is a trademark of its owner.'}
        </p>
      </div>
    </footer>
  );
}
