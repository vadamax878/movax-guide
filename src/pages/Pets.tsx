import Layout from '../components/layout/Layout';
import { useLang } from '../i18n';

const COPY = {
  ar: {
    kicker: 'دليل الحيوانات الأليفة',
    title: 'الحيوانات الأليفة – وايت أوت سيرفايفل',
    intro: 'دليل شامل للحيوانات الأليفة، مهاراتها، ومتى يستخدم كل حيوان للاستفادة القصوى. النصائح التالية إرشاد لعب مجتمعي؛ أرقام الحيوانات ومهاراتها الموثقة في قسم «الحيوانات الأليفة — المهارات والتطوير».',
    supportH: '🏗️ حيوانات التطوير والموارد',
    support: [
      { name: 'ضبع الكهف', skill: 'يقلل وقت البناء', usage: 'استخدمه قبل تطوير المباني الكبيرة' },
      { name: 'ذئب القطب الشمالي', skill: 'يرجع جزء من طاقة الحاكم', usage: 'استخدمه قبل صيد الوحوش أو تنفيذ المهام المستهلكة للطاقة' },
      { name: 'ثور المسك', skill: 'يجمع موارد المنجم البري فورًا', usage: 'اختر منجم بمستوى عالٍ للاستفادة بأكبر كمية موارد' },
      { name: 'التابير العملاق', skill: 'يعطيك طعام للحيوانات الأليفة', usage: 'استخدمه باستمرار لتطوير باقي الحيوانات' },
      { name: 'الأيل العملاق', skill: 'يعطيك مكافآت من خلال البحث عن الأغراض المفقودة', usage: 'استخدمه باستمرار لجمع موارد ومكافآت إضافية' },
    ],
    combatH: '⚔️ حيوانات القتال والحروب',
    combat: [
      { name: 'الرخ الضخم', skill: 'يقلل صحة قوات العدو', usage: 'استخدمه في الحروب والمعارك الكبيرة' },
      { name: 'نمر الثلج', skill: 'يزيد سرعة المسيرة ويقلل فتك قوات العدو', usage: 'مفيد جدًا في حرب القلعة والمسبك والتنقل بين المنشآت' },
      { name: 'أسد الكهف', skill: 'يزيد هجوم القوات', usage: 'استخدمه قبل الهجمات والحشود ومعارك القلعة' },
      { name: 'قرد الثلج', skill: 'يزيد سعة المسيرة', usage: 'فعّله قبل الهجوم أو الانضمام للحشود' },
      { name: 'وحيد القرن الحديدي', skill: 'يزيد سعة الحشد', usage: 'مهم جدًا لقائد الحشد، فعّله قبل فتح الحشد' },
      { name: 'نمر شاحذ الأسنان', skill: 'يزيد فتك القوات (الضرر للعدو)', usage: 'استخدمه في المعارك المهمة لزيادة قوة هجومك' },
      { name: 'الماموث', skill: 'يزيد دفاع القوات', usage: 'استخدمه في الدفاع عن المدن والمنشآت والمعارك الكبيرة' },
    ],
    eventsH: '🎯 الحيوانات المناسبة لكل حدث',
    events: [
      { event: 'دب الصيد', pets: 'الأسد + النمر شاحذ الأسنان + الرخ' },
      { event: 'حرب القلعة', pets: 'الأسد + النمر شاحذ الأسنان + قرد الثلج' },
      { event: 'المسبك', pets: 'الأسد + النمر شاحذ الأسنان + نمر الثلج' },
      { event: 'قيادة الحشد', pets: 'وحيد القرن + حيوانات زيادة القوة' },
      { event: 'الدفاع عن المنشآت', pets: 'الماموث + الرخ + الأسد' },
    ],
    tipsH: '💡 نصائح مهمة',
    tips: [
      'لا تستخدم مهارات الحيوانات بشكل عشوائي، وفّرها للأحداث والمعارك المهمة',
      'طوّر التابير باستمرار لأنه يساعدك على جمع طعام أكثر',
      'اهتم بتطوير الحيوانات القتالية لأنها تفرق في قوة جيشك',
      'لو أنت قائد حشد، اهتم بوحيد القرن الحديدي',
      'لو تشارك في حروب كثيرة، اهتم بالأسد والنمر شاحذ الأسنان',
      'فعّل مهارات القتال قبل المعركة مباشرة لتستفيد من مدتها بالكامل',
    ],
  },
  en: {
    kicker: 'Pets Guide',
    title: 'Pets – Whiteout Survival',
    intro: 'A complete pets guide: their skills and when to use each one. The tips below are community gameplay guidance; documented pet stats and skills are under "Pets — Skills & Growth".',
    supportH: '🏗️ Development & Resource Pets',
    support: [
      { name: 'Cave Hyena', skill: 'Reduces construction time', usage: 'Use it before upgrading large buildings' },
      { name: 'Arctic Wolf', skill: 'Refunds part of chief energy', usage: 'Use it before beast hunts or energy-costing tasks' },
      { name: 'Musk Ox', skill: 'Instantly gathers a wild mine\'s resources', usage: 'Pick a high-level mine for the biggest haul' },
      { name: 'Giant Tapir', skill: 'Grants pet food', usage: 'Use it constantly to raise your other pets' },
      { name: 'Giant Elk', skill: 'Rewards from searching for lost items', usage: 'Use it constantly for extra resources and rewards' },
    ],
    combatH: '⚔️ Combat & War Pets',
    combat: [
      { name: 'Titan Roc', skill: 'Reduces enemy troop health', usage: 'Use it in wars and large battles' },
      { name: 'Snow Leopard', skill: 'Raises march speed, reduces enemy lethality', usage: 'Very useful in castle/foundry wars and moving between facilities' },
      { name: 'Cave Lion', skill: 'Raises troop attack', usage: 'Use it before attacks, rallies and castle battles' },
      { name: 'Snow Ape', skill: 'Raises march capacity', usage: 'Activate it before attacking or joining rallies' },
      { name: 'Iron Rhino', skill: 'Raises rally capacity', usage: 'Essential for rally leaders — activate before opening a rally' },
      { name: 'Saber-tooth Tiger', skill: 'Raises troop lethality (damage to enemies)', usage: 'Use it in key battles to boost your attack power' },
      { name: 'Mammoth', skill: 'Raises troop defense', usage: 'Use it defending cities and facilities and in large battles' },
    ],
    eventsH: '🎯 Best Pets per Event',
    events: [
      { event: 'Bear Hunt', pets: 'Lion + Saber-tooth Tiger + Roc' },
      { event: 'Castle War', pets: 'Lion + Saber-tooth Tiger + Snow Ape' },
      { event: 'Foundry', pets: 'Lion + Saber-tooth Tiger + Snow Leopard' },
      { event: 'Rally Leader', pets: 'Iron Rhino + power pets' },
      { event: 'Facility Defense', pets: 'Mammoth + Roc + Lion' },
    ],
    tipsH: '💡 Important Tips',
    tips: [
      'Don\'t burn pet skills randomly — save them for important events and battles',
      'Keep raising the Tapir: it helps you gather more pet food',
      'Invest in combat pets — they make a real difference to army strength',
      'Rally leaders: prioritize the Iron Rhino',
      'Frequent war players: prioritize the Cave Lion and Saber-tooth Tiger',
      'Activate combat skills right before battle to use their full duration',
    ],
  },
} as const;

function PetGrid({ items, accent }: { items: ReadonlyArray<{ name: string; skill: string; usage: string }>; accent: string }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
      {items.map((pet, i) => (
        <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/10">
          <h4 className="font-bold text-white mb-1">{pet.name}</h4>
          <p className={`${accent} text-xs font-bold mb-2`}>{pet.skill}</p>
          <p className="text-white/60 text-sm font-arabic">{pet.usage}</p>
        </div>
      ))}
    </div>
  );
}

export default function Pets() {
  const { lang } = useLang();
  const c = COPY[lang];
  return (
    <Layout>
      <section className="glass-3d p-8 md:p-16 rounded-[30px] mb-16 md:mb-24">
        <div className="mb-10">
          <span className="text-amber-500 text-xs font-bold uppercase tracking-wider mb-2 block">{c.kicker}</span>
          <h1 className="font-heading font-bold text-4xl md:text-5xl gold-text mb-4 tracking-tight">{c.title}</h1>
          <p className="text-white/60 text-sm md:text-base font-arabic leading-relaxed">{c.intro}</p>
        </div>

        <div className="glass-3d p-8 rounded-[24px] border border-white/5 mb-10 md:mb-16">
          <h3 className="font-bold text-xl text-white mb-6">{c.supportH}</h3>
          <PetGrid items={c.support} accent="text-amber-400" />
        </div>

        <div className="glass-3d p-8 rounded-[24px] border border-white/5 mb-10 md:mb-16">
          <h3 className="font-bold text-xl text-white mb-6">{c.combatH}</h3>
          <PetGrid items={c.combat} accent="text-emerald-400" />
        </div>

        <div className="glass-3d p-8 rounded-[24px] border border-white/5 mb-10 md:mb-16">
          <h3 className="font-bold text-xl text-white mb-6">{c.eventsH}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
            {c.events.map((item, i) => (
              <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/10">
                <h4 className="font-bold text-amber-400 mb-2">{item.event}</h4>
                <p className="text-white text-sm font-arabic">{item.pets}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-3d p-8 rounded-[24px] border border-white/5">
          <h3 className="font-bold text-xl text-white mb-6">{c.tipsH}</h3>
          <ul className="space-y-3 text-white/60 text-sm font-arabic leading-relaxed">
            {c.tips.map((tip, i) => (
              <li key={i} className="flex items-start gap-2"><span aria-hidden>▹</span><span>{tip}</span></li>
            ))}
          </ul>
        </div>
      </section>
    </Layout>
  );
}
