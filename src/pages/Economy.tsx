import Layout from '../components/layout/Layout';
import GameImage from '../components/ui/GameImage';
import { HERO_PORTRAITS } from '../data/imageMap';
import { HEROES } from '../data/heroes';
import { useLang } from '../i18n';

const ECONOMIC_HEROES = HEROES.filter((h) => h.economicTips);

const COPY = {
  ar: {
    kicker: 'قسم الاقتصاد والجمع',
    title: 'أبطال الاقتصاد والجمع',
    intro: 'دليل أبطال جمع الموارد وتطوير المباني، مع أولويات المهارات وأفضل استخدام لكل بطل في مسيراته.',
    priorityNote: 'ترتيب تطوير أبطال الجمع: الأولوية للمهارة الثانية عند الأربعة؛ لأنها تزود سرعة الجمع من الخريطة، وبعدها طوّر المهارة الأولى لزيادة الإنتاج داخل المدينة.',
    gen: (g: number) => `الجيل ${g}`,
    marchRole: 'قيادة المسيرة:',
    notesH: 'ملاحظات هامة للتحالف',
    notes: [
      'لا تبعث مسيرة جمع من غير بطل الجمع المختص بالمورد',
      'لا تستخدم أبطال القتال الأساسيين في الجمع طالما عندك أبطال متخصصين',
      'حاول أن تستفيد من كل مسيراتك في جمع الموارد بدل ما تسيبها فاضية',
      'مهارات الجمع والإنتاج موجودة في قسم الإرسال، وليس قسم الاستكشاف',
      'الهدف: نطوّر اقتصاد المدينة بأقل تكلفة، ونوفّر أبطال القتال وموارد تطويرهم للحروب والأحداث',
    ],
    spendH: 'مصادر الموارد وإنفاقها بحكمة',
    spend: [
      'اجمع مواردك الأساسية (لحم، خشب، فحم، حديد) باستمرار من الخريطة بأبطال الجمع المتخصصين لكل مورد.',
      'ادّخر التسريعات والصناديق الكبيرة لأحداث التطوير والفعاليات المجمعة بدل إنفاقها في الأيام العادية.',
      'لا تفتح صناديق الاختيار إلا عندما تحتاج العنصر فعلًا، ولا تنفق الجواهر في الأيام العادية.',
      'قائمة كل العناصر والعملات بفئاتها و(عند توفرها) أسمائها العربية الموثقة في قسم «الموارد والعملات والعناصر».',
    ],
  },
  en: {
    kicker: 'Economy & Gathering',
    title: 'Economy and Gathering Heroes',
    intro: 'A guide to resource-gathering and building heroes, with skill priorities and each hero\'s best march role.',
    priorityNote: 'Gathering-hero upgrade order: prioritize the second skill at four stars — it boosts map gathering speed — then the first skill for in-city production.',
    gen: (g: number) => `Gen ${g}`,
    marchRole: 'March role:',
    notesH: 'Important alliance notes',
    notes: [
      'Never send a gathering march without the hero specialized in that resource',
      'Don\'t use your core combat heroes for gathering while specialists are available',
      'Use every march slot for gathering instead of leaving marches idle',
      'Gathering and production skills sit in the Expedition/March group, not Exploration',
      'Goal: grow the city economy at the lowest cost, and save combat heroes and their upgrade resources for wars and events',
    ],
    spendH: 'Resource sources and wise spending',
    spend: [
      'Keep gathering your four base resources (meat, wood, coal, iron) from the map with the specialist gathering hero for each.',
      'Save speedups and big chests for development and accumulation events instead of spending them on ordinary days.',
      'Open choice chests only when you actually need the item, and don\'t spend gems on ordinary days.',
      'The full item and currency list, grouped by category with verified Arabic names where available, is under "Resources, Currencies & Items".',
    ],
  },
} as const;

export default function Economy() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const c = COPY[lang];
  return (
    <Layout>
      <section className="glass-3d p-8 md:p-16 rounded-[30px] mb-16 md:mb-24">
        <div className="mb-10">
          <span className="text-amber-500 text-xs font-bold uppercase tracking-wider mb-2 block">{c.kicker}</span>
          <h1 className="font-heading font-bold text-4xl md:text-5xl gold-text mb-4 tracking-tight">{c.title}</h1>
          <p className="text-white/60 text-sm md:text-base font-arabic leading-relaxed">{c.intro}</p>
        </div>

        <p className="text-white/50 text-sm font-arabic mb-10 md:mb-16 leading-relaxed max-w-2xl">{c.priorityNote}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-10">
          {ECONOMIC_HEROES.map((hero) => (
            <div
              key={hero.id}
              className="glass-3d p-6 md:p-8 rounded-[24px] border border-white/5 hover:border-amber-500/30 transition-all group"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="relative overflow-hidden w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500/20 to-amber-900/20 flex items-center justify-center border border-amber-500/20 group-hover:border-amber-400/50 transition-colors">
                  <span className="text-amber-400 font-bold text-lg">{ar ? hero.nameAr : hero.name}</span>
                  <GameImage src={HERO_PORTRAITS[hero.slug]} alt={hero.name} className="absolute inset-0 w-full h-full object-cover object-top" />
                </div>
                <span className="px-2 py-1 rounded bg-amber-500/10 text-amber-400 text-[10px] font-bold uppercase tracking-wider">
                  {c.gen(hero.generation)}
                </span>
              </div>
              <h3 className="font-bold text-white text-lg mb-3">{ar ? hero.name : hero.nameAr}</h3>
              <p className="text-white/60 text-sm font-arabic mb-5 leading-relaxed">
                {hero.economicTips?.priority}
              </p>
              <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                <p className="text-white text-sm font-arabic mb-3"><span className="text-amber-400 font-bold me-1">►</span> {c.marchRole} {hero.economicTips?.march}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="glass-3d p-8 rounded-[24px] border border-white/5 mt-10 md:mt-16">
          <h3 className="font-bold text-xl text-white mb-6">{c.spendH}</h3>
          <ul className="space-y-3 text-white/60 text-sm font-arabic leading-relaxed">
            {c.spend.map((tip, i) => (
              <li key={i} className="flex items-start gap-2"><span aria-hidden>▹</span><span>{tip}</span></li>
            ))}
          </ul>
        </div>

        <div className="glass-3d p-8 rounded-[24px] border border-white/5 mt-10 md:mt-16">
          <h3 className="font-bold text-xl text-white mb-6">{c.notesH}</h3>
          <ul className="space-y-3 text-white/60 text-sm font-arabic leading-relaxed">
            {c.notes.map((tip, i) => (
              <li key={i} className="flex items-start gap-2"><span aria-hidden>▹</span><span>{tip}</span></li>
            ))}
          </ul>
        </div>
      </section>
    </Layout>
  );
}
