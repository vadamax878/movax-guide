import Layout from '../components/layout/Layout';

export default function Development() {
  return (
    <Layout>
      <section className="glass-3d p-8 md:p-16 rounded-[30px] mb-16 md:mb-24">
        <div className="flex items-start justify-between md:items-center md:flex-row mb-10 md:mb-0">
          <div>
            <span className="text-amber-500 text-xs font-bold uppercase tracking-wider mb-2 block">
              قسم التطوير
            </span>
            <h1 className="font-heading font-bold text-4xl md:text-5xl gold-text mb-4 tracking-tight">
              تطوير الحاكم والتمائم وعتاد الأبطال
            </h1>
            <p className="text-white/60 text-sm md:text-base font-arabic leading-relaxed">
              دليل شامل لتطوير عتاد الحاكم، التمائم، وعتاد الأبطال بكفاءة، مع أولويات التطوير ونصائح التخصيص لكل فئة قوات.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-10">
          {/* Chief Gear */}
          <div className="glass-3d p-8 rounded-[24px] border border-white/5">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-xl text-white mb-1">عتاد الحاكم</h3>
                <p className="text-white/50 text-sm font-arabic">تطوير القطع الستة للحاكم</p>
              </div>
            </div>
            <ul className="space-y-3 text-white/60 text-sm font-arabic leading-relaxed">
              <li className="flex items-start gap-2">▹ ركّز على تطوير المشاة الأول، ثم الرماة، ثم الرماح</li>
              <li className="flex items-start gap-2">▹ اهتم بإحصائيات الصحة والفتك، وليس رقم القوة الظاهر فقط</li>
              <li className="flex items-start gap-2">▹ حافظ على توازن التطوير بين القطع</li>
              <li className="flex items-start gap-2">▹ املأ الـ18 خانة تمائم، ولا تترك أي خانة فاضية</li>
              <li className="flex items-start gap-2">▹ في القتال: اهتم بتمائم المشاة والرماة والرماح، ووازن بينهم</li>
              <li className="flex items-start gap-2">▹ لزيادة ضرر الدب: أعط أولوية لتمائم الرماة</li>
              <li className="flex items-start gap-2">▹ وفّر خامات التمائم واستغل أحداث التطوير</li>
            </ul>
          </div>

          {/* Hero Gear */}
          <div className="glass-3d p-8 rounded-[24px] border border-white/5">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-xl text-white mb-1">عتاد الأبطال</h3>
                <p className="text-white/50 text-sm font-arabic">العتاد الذهبي لكل فئة قوات</p>
              </div>
            </div>
            <ul className="space-y-3 text-white/60 text-sm font-arabic leading-relaxed">
              <li className="flex items-start gap-2">▹ ركّز على 3 أبطال أساسيين بالعتاد الذهبي: مشاة، رماة، رماح</li>
              <li className="flex items-start gap-2">▹ المشاة: القفازات والحزام لزيادة الصحة</li>
              <li className="flex items-start gap-2">▹ الرماة: النظارة والحذاء لزيادة الفتك</li>
              <li className="flex items-start gap-2">▹ الرماح: النظارة والحذاء لزيادة الفتك</li>
              <li className="flex items-start gap-2">▹ ركّز على تطوير القطع المهمة بدل توزيع أحجار الجوهر على كل الأبطال</li>
              <li className="flex items-start gap-2">▹ قوّّي 3 أبطال بالعتاد الذهبي، واهتم بصحة المشاة وفتك الرماة والرماح</li>
              <li className="flex items-start gap-2">▹ اشتري صناديق العتاد الأسطوري من متجر الساحة</li>
              <li className="flex items-start gap-2">▹ اشتري الميثريل من متجر المتاهة كل أسبوع</li>
            </ul>
          </div>

          {/* Charms */}
          <div className="glass-3d p-8 rounded-[24px] border border-white/5">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 8.988 5.591 5.31 1 6.253c7.884 1.842 15.317 2.203 22.123.573M1 6.253L12 18m0 0l9-11.747M12 18L1 12.753m22.747-2.747C17.372 14.23 11.268 14 9.069 12.399c-1.798-1.297-1.527-3.527-.344-4.929l.554-.652a2.707 2.707 0 013.832 0l.554.652c1.183 1.402 1.454 3.632-.344 4.929-2.198 1.602-8.303 1.832-11.961.144M12 18l.004-.002-.002-.004L12 18z" />
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-xl text-white mb-1">التمائم</h3>
                <p className="text-white/50 text-sm font-arabic">18 خانة تمائم وتوازن الإحصائيات</p>
              </div>
            </div>
            <ul className="space-y-3 text-white/60 text-sm font-arabic leading-relaxed">
              <li className="flex items-start gap-2">▹ املأ الـ18 خانة تمائم، ولا تترك أي خانة فاضية</li>
              <li className="flex items-start gap-2">▹ في القتال، اهتم بتمائم المشاة والرماة والرماح، ووازن بينهم حسب احتياجك</li>
              <li className="flex items-start gap-2">▹ لو هدفك زيادة ضرر الدب، أعط أولوية لتمائم الرماة</li>
              <li className="flex items-start gap-2">▹ وفّر خامات التمائم واستغل أحداث التطوير لتحصل على مكافآت إضافية</li>
              <li className="flex items-start gap-2">▹ القوة في جودة التطوير، ليس في عدد الأبطال</li>
            </ul>
          </div>
        </div>

        <div className="glass-3d p-8 rounded-[24px] border border-white/5 mt-10 md:mt-16">
          <h3 className="font-bold text-xl text-white mb-6">الخلاصة</h3>
          <div className="bg-white/5 p-6 rounded-xl border border-white/10">
            <p className="text-white/70 text-sm font-arabic leading-relaxed mb-4">
              قوّي 3 أبطال بالعتاد الذهبي، واهتم بصحة المشاة وفتك الرماة والرماح، ووزّع مواردك بحساب. القوة ليست في عدد الأبطال الذين لديهم عتاد، بل في جودة تطويرهم!
            </p>
          </div>
        </div>
      </section>
    </Layout>
  );
}
