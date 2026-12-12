import { Link } from 'react-router-dom';

export default function AboutRatings() {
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
            <a href="/" className="text-sm md:text-base font-medium text-white/60 hover:text-white transition-colors">الرئيسية</a>
            <a href="/heroes" className="text-sm md:text-base font-medium text-white/60 hover:text-white transition-colors">الأبطال</a>
            <a href="/generations" className="text-sm md:text-base font-medium text-white/60 hover:text-white transition-colors">الأجيال</a>
            <a href="/events" className="text-sm md:text-base font-medium text-white/60 hover:text-white transition-colors">الفعاليات</a>
          </nav>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 md:px-8 py-10 md:py-16">
        <nav className="container mx-auto px-4 md:px-8 mb-6 flex items-center gap-1 text-white/40 text-xs sm:text-sm font-arabic">
          <a href="/" className="hover:text-white transition-colors">الرئيسية</a>
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" />
          </svg>
          <span className="text-amber-500 font-medium">حول التقييم</span>
        </nav>

        <section className="glass-3d p-6 md:p-12 rounded-[30px] mb-12">
          <h1 className="font-heading font-bold text-4xl md:text-5xl gold-text mb-6 tracking-tight text-right">
            كيف تُحسب التقييمات؟
          </h1>
          <p className="text-white/60 text-lg font-arabic leading-relaxed mb-8 max-w-3xl">
            توضح هذه الصفحة منهجية التقييم المتبعة في موقع المرجع (wosunraveled.com). جميع الأرقام تُستمد من اللعبة نفسها وتُختبر ضد المعارك reales، ولا تُختَرع من قبلنا.
          </p>

          <div className="space-y-10">
            <div className="border-l-4 border-amber-500 pl-6 py-4 bg-white/5 rounded-r-xl">
              <h2 className="font-bold text-xl text-white mb-3">١. البناء الموحد لكل الأبطال</h2>
              <p className="text-white/60 text-sm font-arabic leading-relaxed">
                يُقارن كل الأبطال بنفس البناء: المستوى ٨٠، ٥ نجوم، أعلى مستويات المهارات، العتاد الحصري مستوى ١٠، والعتاد نفسه لكل الأبطال. الهدف هو مقارنة الأبطال، وليس الحسابات.
              </p>
            </div>

            <div className="border-l-4 border-emerald-500 pl-6 py-4 bg-white/5 rounded-r-xl">
              <h2 className="font-bold text-xl text-white mb-3">٢. الجيش نفسه لكل مقارنة</h2>
              <p className="text-white/60 text-sm font-arabic leading-relaxed">
                ١٠٠,٠٠٠ جندي من الدرجة T10 لكل مسيرة (٥٠% مشاة، ٢٠% رماح، ٣٠% رماة)، نفس الأبحاث والمزايا. كل بطل يواجه كل بطل آخر من جيله في كل نوع معركة.
              </p>
            </div>

            <div className="border-l-4 border-blue-500 pl-6 py-4 bg-white/5 rounded-r-xl">
              <h2 className="font-bold text-xl text-white mb-3">٣. مقياس التقييم ٠-١٠٠</h2>
              <p className="text-white/60 text-sm font-arabic leading-relaxed">
                ١٠٠ تعني أفضل بطل من ذلك الجيل لهذا النوع من المعارك، والباقي يُقاس بالنسبة إليه. التقييمات تتبع الجيل الذي تختاره؛ الأبطال الأحدث من جيل مستقبلي لا تُحسب.
              </p>
            </div>

            <div className="border-l-4 border-rose-500 pl-6 py-4 bg-white/5 rounded-r-xl">
              <h2 className="font-bold text-xl text-white mb-3">٤. أنواع المعاملة المدعومة</h2>
              <p className="text-white/60 text-sm font-arabic leading-relaxed">
                مسيرة الميدان، قائد الهجوم الجماعي، منضم للهجوم الجماعي، قائد الحامية، منضم للحامية، الاستكشاف، هجوم الساحة، دفاع الساحة، قائد الدب، ومنضم للدب. قادة ومستقبلي الهجوم الجماعي والحامية والدب يُصنفون بشكل منفصل.
              </p>
            </div>

            <div className="border-l-4 border-purple-500 pl-6 py-4 bg-white/5 rounded-r-xl">
              <h2 className="font-bold text-xl text-white mb-3">٥. الحظ والموثوقية</h2>
              <p className="text-white/60 text-sm font-arabic leading-relaxed">
                الأبطال الذين تعتمد مهاراتهم على الحظ يُصنفون לפי أسوأ معركة من ١٠ (ثابت)، مع إظهار مدى ارتفاع التقييم مع الحظ (باهت). قرار "هل يستحق البناء" يُبنى على الحظ المتوسط.
              </p>
            </div>
          </div>

          <div className="mt-12 p-8 rounded-[24px] bg-white/5 border border-white/10">
            <h2 className="font-bold text-xl text-white mb-4">٦. مصادر البيانات</h2>
            <ul className="space-y-3 text-white/60 text-sm font-arabic list-disc list-inside">
              <li>wosunraveled.com — التقييمات، منهجية الأرقام، قوائم الأجيال.</li>
              <li>whiteout-survival-wiki.com — تاريخ فتح الأجيال، الفئة، الندرة، طريقة الحصول.</li>
              <li>مصادر المجتمع العربي الموثقة.</li>
            </ul>
            <p className="mt-4 text-[10px] text-white/40 italic">
              جميع البيانات موثقة من المصدر. لا توجد تقييمات أو تشكيلات غير موثقة في هذا الموقع. يتم التحديث عند إصدار أجيال جديدة أو تعديلات توازن اللعبة.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/5 bg-[#050505] py-8 mt-auto">
        <div className="container mx-auto px-4 md:px-8 text-center">
          <p className="text-white/40 text-sm font-arabic">MOVAX GUIDE — موسوعة غير رسمية لألعاب Whiteout Survival.</p>
        </div>
      </footer>
    </div>
  );
}
