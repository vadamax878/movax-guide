import Layout from '../components/layout/Layout';

export default function Pets() {
  return (
    <Layout>
      <section className="glass-3d p-8 md:p-16 rounded-[30px] mb-16 md:mb-24">
        <div className="flex items-start justify-between md:items-center md:flex-row mb-10 md:mb-0">
          <div>
            <span className="text-amber-500 text-xs font-bold uppercase tracking-wider mb-2 block">
              دليل الحيوانات الأليفة
            </span>
            <h1 className="font-heading font-bold text-4xl md:text-5xl gold-text mb-4 tracking-tight">
              الحيوانات الأليفة – وايت أوت سيرفايفل
            </h1>
            <p className="text-white/60 text-sm md:text-base font-arabic leading-relaxed">
              دليل شامل للحيوانات الأليفة، مهاراتها، ومتى يستخدم كل حيوان للاستفادة القصوى.
            </p>
          </div>
        </div>

        {/* Resource & Development Pets */}
        <div className="glass-3d p-8 rounded-[24px] border border-white/5 mb-10 md:mb-16">
          <h3 className="font-bold text-xl text-white mb-6">🏗️ حيوانات التطوير والموارد</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
            {[
              {
                name: 'ضبع الكهف',
                skill: 'يقلل وقت البناء',
                usage: 'استخدمه قبل تطوير المباني الكبيرة',
              },
              {
                name: 'ذئب القطب الشمالي',
                skill: 'يرجع جزء من طاقة الحاكم',
                usage: 'استخدمه قبل صيد الوحوش أو تنفيذ المهام المستهلكة للطاقة',
              },
              {
                name: 'ثور المسك',
                skill: 'يجمع موارد المنجم البري فورًا',
                usage: 'اختر منجم بمستوى عالٍ للاستفادة بأكبر كمية موارد',
              },
              {
                name: 'التابير العملاق',
                skill: 'يعطيك طعام للحيوانات الأليفة',
                usage: 'استخدمه باستمرار لتطوير باقي الحيوانات',
              },
              {
                name: 'الأيل العملاق',
                skill: 'يعطيك مكافآت من خلال البحث عن الأغراض المفقودة',
                usage: 'استخدمه باستمرار لجمع موارد ومكافآت إضافية',
              },
            ].map((pet, i) => (
              <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/10">
                <h4 className="font-bold text-white mb-1">{pet.name}</h4>
                <p className="text-amber-400 text-xs font-bold mb-2">{pet.skill}</p>
                <p className="text-white/60 text-sm font-arabic">{pet.usage}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Combat Pets */}
        <div className="glass-3d p-8 rounded-[24px] border border-white/5 mb-10 md:mb-16">
          <h3 className="font-bold text-xl text-white mb-6">⚔️ حيوانات القتال والحروب</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
            {[
              {
                name: 'الرخ الضخم',
                skill: 'يقلل صحة قوات العدو',
                usage: 'استخدمه في الحروب والمعارك الكبيرة',
              },
              {
                name: 'نمر الثلج',
                skill: 'يزيد سرعة المسيرة ويقلل فتك قوات العدو',
                usage: 'مفيد جدًا في حرب القلعة والمسبك والتنقل بين المنشآت',
              },
              {
                name: 'أسد الكهف',
                skill: 'يزيد هجوم القوات',
                usage: 'استخدمه قبل الهجمات والحشود ومعارك القلعة',
              },
              {
                name: 'قرد الثلج',
                skill: 'يزيد سعة المسيرة',
                usage: 'فعّله قبل الهجوم أو الانضمام للحشود',
              },
              {
                name: 'وحيد القرن الحديدي',
                skill: 'يزيد سعة الحشد',
                usage: 'مهم جدًا لقائد الحشد، فعّله قبل فتح الحشد',
              },
              {
                name: 'نمر شاحذ الأسنان',
                skill: 'يزيد فتك القوات (الضرر للعدو)',
                usage: 'استخدمه في المعارك المهمة لزيادة قوة هجومك',
              },
              {
                name: 'الماموث',
                skill: 'يزيد دفاع القوات',
                usage: 'استخدمه في الدفاع عن المدن والمنشآت والمعارك الكبيرة',
              },
            ].map((pet, i) => (
              <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/10">
                <h4 className="font-bold text-white mb-1">{pet.name}</h4>
                <p className="text-emerald-400 text-xs font-bold mb-2">{pet.skill}</p>
                <p className="text-white/60 text-sm font-arabic">{pet.usage}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Pets by Event */}
        <div className="glass-3d p-8 rounded-[24px] border border-white/5 mb-10 md:mb-16">
          <h3 className="font-bold text-xl text-white mb-6">🎯 الحيوانات المناسبة لكل حدث</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
            {[
              { event: 'دب الصيد', pets: 'الأسد + النمر شاحذ الأسنان + الرخ' },
              { event: 'حرب القلعة', pets: 'الأسد + النمر شاحذ الأسنان + قرد الثلج' },
              { event: 'المسبك', pets: 'الأسد + النمر شاحذ الأسنان + نمر الثلج' },
              { event: 'قيادة الحشد', pets: 'وحيد القرن + حيوانات زيادة القوة' },
              { event: 'الدفاع عن المنشآت', pets: 'الماموث + الرخ + الأسد' },
            ].map((item, i) => (
              <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/10">
                <h4 className="font-bold text-amber-400 mb-2">{item.event}</h4>
                <p className="text-white text-sm font-arabic">{item.pets}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Important Tips */}
        <div className="glass-3d p-8 rounded-[24px] border border-white/5">
          <h3 className="font-bold text-xl text-white mb-6">💡 نصائح مهمة</h3>
          <ul className="space-y-3 text-white/60 text-sm font-arabic leading-relaxed">
            <li className="flex items-start gap-2">▹ لا تستخدم مهارات الحيوانات بشكل عشوائي، وفّرها للأحداث والمعارك المهمة</li>
            <li className="flex items-start gap-2">▹طوّر التابير باستمرار لأنه يساعدك على جمع طعام أكثر</li>
            <li className="flex items-start gap-2">▹ اهتم بتطوير الحيوانات القتالية لأنها تفرق في قوة جيشك</li>
            <li className="flex items-start gap-2">▹ لو أنت قائد حشد، اهتم بوحيد القرن الحديدي</li>
            <li className="flex items-start gap-2">▹ لو تشارك في حروب كثيرة، اهتم بالأسد والنمر شاحذ الأسنان</li>
            <li className="flex items-start gap-2">▹ فعّل مهارات القتال قبل المعركة مباشرة لتستفيد من مدتها بالكامل</li>
          </ul>
        </div>
      </section>
    </Layout>
  );
}
