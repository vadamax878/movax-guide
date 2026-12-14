export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-[#080B12] py-12 md:py-20 mt-auto" dir="rtl">
      <div className="container mx-auto px-4 md:px-8 text-center">
        <div className="flex items-center justify-center gap-2 font-heading font-bold text-2xl text-white tracking-tight mb-6">
          <span className="text-[#D6AE63]">MOVAX</span> GUIDE
        </div>
        <p className="text-[#929EAD] text-sm md:text-base font-arabic mb-8">
          موسوعة شاملة لأبطال لعبة Whiteout Survival من الجيل 1 إلى الجيل 19، مع التقييمات والعتاد والفعاليات.
        </p>
        <div className="flex justify-center gap-6 md:gap-10 text-[#929EAD]/60 text-sm md:text-base font-arabic">
          <span>جميع الحقوق محفوظة © ٢٠٢٦</span>
          <span>MOVAX GUIDE</span>
        </div>
        <p className="text-[#929EAD]/30 text-[10px] md:text-xs mt-6 tracking-widest uppercase font-arabic">
          مشروع معجب غير رسمي — غير تابع لـ Century Games ومؤيد منها أو برعايتها. Whiteout Survival علامة تجارية لمالكها.
        </p>
      </div>
    </footer>
  );
}
