import Layout from '../components/layout/Layout';
import { HEROES } from '../data/heroes';

const ECONOMIC_HEROES = HEROES.filter((h) => h.economicTips);

export default function Economy() {
  return (
    <Layout>
      <section className="glass-3d p-8 md:p-16 rounded-[30px] mb-16 md:mb-24">
        <div className="flex items-start justify-between md:items-center md:flex-row mb-10 md:mb-0">
          <div>
            <span className="text-amber-500 text-xs font-bold uppercase tracking-wider mb-2 block">
              قسم الاقتصاد والجمع
            </span>
            <h1 className="font-heading font-bold text-4xl md:text-5xl gold-text mb-4 tracking-tight">
              أبطال الاقتصاد والجمع
            </h1>
            <p className="text-white/60 text-sm md:text-base font-arabic leading-relaxed">
              دليل أبطال جمع الموارد وتطوير المباني، مع أولويات المهارات وأفضل استخدام لكل بطل في مسيراته.
            </p>
          </div>
        </div>

        <p className="text-white/50 text-sm font-arabic mb-10 md:mb-16 leading-relaxed max-w-2xl">
          ترتيب تطوير أبطال الجمع: الأولوية للمهارة الثانية عند الأربعة؛ لأنها تزود سرعة الجمع من الخريطة، وبعدها طوّر المهارة الأولى لزيادة الإنتاج داخل المدينة.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-10">
          {ECONOMIC_HEROES.map((hero) => (
            <div
              key={hero.id}
              className="glass-3d p-6 md:p-8 rounded-[24px] border border-white/5 hover:border-amber-500/30 transition-all group"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500/20 to-amber-900/20 flex items-center justify-center border border-amber-500/20 group-hover:border-amber-400/50 transition-colors">
                  <span className="text-amber-400 font-bold text-lg">{hero.nameAr}</span>
                </div>
                <span className="px-2 py-1 rounded bg-amber-500/10 text-amber-400 text-[10px] font-bold uppercase tracking-wider">
                  الجيل {hero.generation}
                </span>
              </div>
              <h3 className="font-bold text-white text-lg mb-3">{hero.name}</h3>
              <p className="text-white/60 text-sm font-arabic mb-5 leading-relaxed">
                {hero.economicTips?.priority}
              </p>
              <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                <p className="text-white text-sm font-arabic mb-3"><span className="text-amber-400 font-bold mr-1">►</span> قيادة المسيرة: {hero.economicTips?.march}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="glass-3d p-8 rounded-[24px] border border-white/5 mt-10 md:mt-16">
          <h3 className="font-bold text-xl text-white mb-6">ملاحظات هامة للتحالف</h3>
          <ul className="space-y-3 text-white/60 text-sm font-arabic leading-relaxed">
            <li className="flex items-start gap-2">▹ لا تبعث مسيرة جمع من غير بطل الجمع المختص بالمورد</li>
            <li className="flex items-start gap-2">▹ لا تستخدم أبطال القتال الأساسيين في الجمع طالما عندك أبطال متخصصين</li>
            <li className="flex items-start gap-2">▹ حاول أن تستفيد من كل مسيراتك في جمع الموارد بدل ما تسيبها فاضية</li>
            <li className="flex items-start gap-2">▹ مهارات الجمع والإنتاج موجودة في قسم الإرسال، وليس قسم الاستكشاف</li>
            <li className="flex items-start gap-2">▹ الهدف: نطوّر اقتصاد المدينة بأقل تكلفة، ونوفّر أبطال القتال وموارد تطويرهم للحروب والأحداث</li>
          </ul>
        </div>
      </section>
    </Layout>
  );
}
