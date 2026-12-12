import { Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';

export default function Home() {
  return (
    <Layout>
      <section className="glass-3d p-8 md:p-16 rounded-[30px] mb-16 md:mb-24 text-center">
          <h1 className="font-heading font-bold text-4xl md:text-6xl gold-text mb-6 tracking-tight">
            موسوعة Whiteout Survival
          </h1>
          <p className="text-white/60 text-lg md:text-xl font-arabic max-w-2xl mx-auto mb-10 leading-relaxed">
            دليل شامل لأبطال اللعبة من الجيل 1 إلى الجيل 19، مع بيانات كل بطل، مهاراته، تقييماته، سلاحه الحصري، وأفضل التشكيلات لكل نوع معركة.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4 md:gap-8">
            <Link
              to="/heroes"
              className="gold-bg text-black px-8 md:px-12 py-4 md:py-6 rounded-full font-bold text-lg hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(212,175,55,0.4)]"
            >
              استعرض الأبطال
            </Link>
            <Link
              to="/generations"
              className="border border-white/10 bg-white/5 px-8 md:px-12 py-4 md:py-6 rounded-full font-bold text-lg text-white hover:bg-white/10 hover:border-white/20 transition-all"
            >
              استعرض الأجيال
            </Link>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-10">
          <div className="glass-3d p-6 md:p-10 rounded-[24px]">
            <div className="text-amber-500 text-xs font-bold uppercase tracking-wider mb-3">71 بطل</div>
            <h3 className="font-bold text-xl md:text-2xl text-white mb-4">كل الأبطال الموثقة</h3>
            <p className="text-white/40 text-sm font-arabic leading-relaxed">
              من Generation 1 حتى Generation 19، مع الاسم الأصلي والعربي، الفئة، الندرة، وطريقة الحصول.
            </p>
          </div>
          <div className="glass-3d p-6 md:p-10 rounded-[24px]">
            <div className="text-amber-500 text-xs font-bold uppercase tracking-wider mb-3">19 جيل</div>
            <h3 className="font-bold text-xl md:text-2xl text-white mb-4">صفحة لكل جيل</h3>
            <p className="text-white/40 text-sm font-arabic leading-relaxed">
              تاريخ فتح كل جيل، أقوى الأبطال newcomers، وأفضل المسيرات لكل جيل على حدة.
            </p>
          </div>
          <div className="glass-3d p-6 md:p-10 rounded-[24px]">
            <div className="text-amber-500 text-xs font-bold uppercase tracking-wider mb-3">نظام تفاعلي</div>
            <h3 className="font-bold text-xl md:text-2xl text-white mb-4">تقييمات المعارك</h3>
            <p className="text-white/40 text-sm font-arabic leading-relaxed">
              تقييم 0-100 لكل نوع معركة (ميدان، هجوم جماعي، حامية، استكشاف، ساحة، دب熊) مع أفضل 3 أبطال وتشكيلة القوات.
            </p>
          </div>
        </section>
      </Layout>
  );
}
