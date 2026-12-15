import Layout from '../components/layout/Layout';
import { useLang } from '../i18n';

const COPY = {
  ar: {
    kicker: 'قسم التطوير',
    title: 'تطوير الحاكم والتمائم وعتاد الأبطال',
    intro: 'دليل شامل لتطوير عتاد الحاكم، التمائم، وعتاد الأبطال بكفاءة، مع أولويات التطوير ونصائح التخصيص لكل فئة قوات. المحتوى التالي نصائح لعب مجتمعية من دليل الموقع، وليس بيانات لعبة موثقة.',
    cards: [
      { h: 'عتاد الحاكم', s: 'تطوير القطع الستة للحاكم', items: [
        'ركّز على تطوير المشاة الأول، ثم الرماة، ثم الرماح',
        'اهتم بإحصائيات الصحة والفتك، وليس رقم القوة الظاهر فقط',
        'حافظ على توازن التطوير بين القطع',
        'املأ الـ18 خانة تمائم، ولا تترك أي خانة فاضية',
        'في القتال: اهتم بتمائم المشاة والرماة والرماح، ووازن بينهم',
        'لزيادة ضرر الدب: أعط أولوية لتمائم الرماة',
        'وفّر خامات التمائم واستغل أحداث التطوير',
      ]},
      { h: 'عتاد الأبطال', s: 'العتاد الذهبي لكل فئة قوات', items: [
        'ركّز على 3 أبطال أساسيين بالعتاد الذهبي: مشاة، رماة، رماح',
        'المشاة: القفازات والحزام لزيادة الصحة',
        'الرماة: النظارة والحذاء لزيادة الفتك',
        'الرماح: النظارة والحذاء لزيادة الفتك',
        'ركّز على تطوير القطع المهمة بدل توزيع أحجار الجوهر على كل الأبطال',
        'قوّي 3 أبطال بالعتاد الذهبي، واهتم بصحة المشاة وفتك الرماة والرماح',
        'اشتري صناديق العتاد الأسطوري من متجر الساحة',
        'اشتري الميثريل من متجر المتاهة كل أسبوع',
      ]},
      { h: 'التمائم', s: '18 خانة تمائم وتوازن الإحصائيات', items: [
        'املأ الـ18 خانة تمائم، ولا تترك أي خانة فاضية',
        'في القتال، اهتم بتمائم المشاة والرماة والرماح، ووازن بينهم حسب احتياجك',
        'لو هدفك زيادة ضرر الدب، أعط أولوية لتمائم الرماة',
        'وفّر خامات التمائم واستغل أحداث التطوير لتحصل على مكافآت إضافية',
        'القوة في جودة التطوير، ليس في عدد الأبطال',
      ]},
    ],
    summaryH: 'الخلاصة',
    summary: 'قوّي 3 أبطال بالعتاد الذهبي، واهتم بصحة المشاة وفتك الرماة والرماح، ووزّع مواردك بحساب. القوة ليست في عدد الأبطال الذين لديهم عتاد، بل في جودة تطويرهم!',
    links: 'روابط مفيدة: المباني والأبحاث في الأقسام الجانبية (قائمة «التطوير»)، وقائمة العتاد والتمائم بفتحاتها في قسم «الحاكم والعتاد».',
  },
  en: {
    kicker: 'Development',
    title: 'Chief, Charms and Hero Gear Development',
    intro: 'A complete guide to upgrading chief gear, charms and hero gear efficiently, with priorities and per-troop-class tips. The content below is community gameplay guidance from the site guide, not documented game data.',
    cards: [
      { h: 'Chief Gear', s: 'Upgrading the six chief pieces', items: [
        'Prioritize infantry first, then marksmen, then lancers',
        'Mind health and lethality stats, not just the displayed power number',
        'Keep upgrade levels balanced across pieces',
        'Fill all 18 charm slots — never leave a slot empty',
        'In combat: balance infantry, marksman and lancer charms',
        'For more bear damage: prioritize marksman charms',
        'Save charm materials and spend them during development events',
      ]},
      { h: 'Hero Gear', s: 'Gold gear for every troop class', items: [
        'Focus gold gear on 3 core heroes: infantry, marksman, lancer',
        'Infantry: gloves and belt for health',
        'Marksmen: goggles and boots for lethality',
        'Lancers: goggles and boots for lethality',
        'Upgrade key pieces instead of spreading essence stones over everyone',
        'Strengthen 3 heroes with gold gear; mind infantry health and marksman/lancer lethality',
        'Buy legendary gear chests from the arena shop',
        'Buy mithril from the labyrinth shop every week',
      ]},
      { h: 'Charms', s: '18 charm slots and stat balance', items: [
        'Fill all 18 charm slots — never leave a slot empty',
        'In combat, balance infantry, marksman and lancer charms to your needs',
        'If your goal is bear damage, prioritize marksman charms',
        'Save charm materials and use development events for bonus rewards',
        'Strength lives in upgrade quality, not hero count',
      ]},
    ],
    summaryH: 'Summary',
    summary: 'Strengthen 3 heroes with gold gear, mind infantry health and marksman/lancer lethality, and spend resources deliberately. Strength is not how many heroes have gear — it is how well they are upgraded!',
    links: 'Useful links: Buildings and Research under the "Development" sidebar group, and the full gear/charm slot list under "Chief & Gear".',
  },
} as const;

export default function Development() {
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-10">
          {c.cards.map((card, ci) => (
            <div key={ci} className="glass-3d p-8 rounded-[24px] border border-white/5">
              <h3 className="font-bold text-xl text-white mb-1">{card.h}</h3>
              <p className="text-white/50 text-sm font-arabic mb-6">{card.s}</p>
              <ul className="space-y-3 text-white/60 text-sm font-arabic leading-relaxed">
                {card.items.map((item, i) => (
                  <li key={i} className="flex items-start gap-2"><span aria-hidden>▹</span><span>{item}</span></li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="glass-3d p-8 rounded-[24px] border border-white/5 mt-10 md:mt-16">
          <h3 className="font-bold text-xl text-white mb-6">{c.summaryH}</h3>
          <div className="bg-white/5 p-6 rounded-xl border border-white/10">
            <p className="text-white/70 text-sm font-arabic leading-relaxed mb-4">{c.summary}</p>
            <p className="text-white/50 text-[12px] font-arabic leading-relaxed">{c.links}</p>
          </div>
        </div>
      </section>
    </Layout>
  );
}
