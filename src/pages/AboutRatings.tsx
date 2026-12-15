import { Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { useLang } from '../i18n';

const COPY = {
  ar: {
    nav: 'حول التقييم',
    title: 'كيف تُحسب التقييمات؟',
    intro: 'توضح هذه الصفحة منهجية التقييم المتبعة في الدليل. الأرقام المعروضة تأتي من بيانات اللعبة ومقارنات موحدة بين الأبطال، ولا تُخترع من قبلنا. حيث لا تتوفر بيانات موثقة، تظهر الصفحة ذلك صراحة بدل رقم مخترع.',
    blocks: [
      { h: '١. البناء الموحد لكل الأبطال', b: 'يُقارن كل الأبطال بنفس البناء: المستوى ٨٠، ٥ نجوم، أعلى مستويات المهارات، العتاد الحصري مستوى ١٠، والعتاد نفسه لكل الأبطال. الهدف هو مقارنة الأبطال ببعضهم، وليس حسابات مطلقة.' },
      { h: '٢. الجيش نفسه لكل مقارنة', b: '١٠٠,٠٠٠ جندي من الدرجة T10 لكل مسيرة (٥٠% مشاة، ٢٠% رماح، ٣٠% رماة)، نفس الأبحاث والمزايا. كل بطل يواجه أبطال جيله في كل نوع معركة.' },
      { h: '٣. مقياس التقييم ٠-١٠٠', b: '١٠٠ تعني أفضل بطل من ذلك الجيل لهذا النوع من المعارك، والباقي يُقاس بالنسبة إليه. التقييمات تتبع جيل كل بطل؛ لا يُقارن بطل بجيل لاحق لم يفتح بعد.' },
      { h: '٤. أنواع المعاملة المدعومة', b: 'مسيرة الميدان، قائد الهجوم الجماعي، منضم للهجوم الجماعي، قائد الحامية، منضم للحامية، الاستكشاف، هجوم الساحة، دفاع الساحة، قائد صيد الدببة، ومنضم لصيد الدببة. تُصنَّف أدوار القيادة والانضمام بشكل منفصل.' },
      { h: '٥. الحظ والموثوقية', b: 'الأبطال الذين تعتمد مهاراتهم على الحظ يُصنَّفون حسب أسوأ نتيجة من ١٠ محاولات (ثابت)، مع إظهار مدى ارتفاع التقييم مع الحظ. قرار «هل يستحق البناء» يُبنى على النتيجة المتوسطة.' },
    ],
    sourcesH: '٦. مصادر البيانات',
    sources: [
      'منهجية التقييم وقوائم الأجيال: بيانات الموقع الحالية.',
      'تاريخ فتح الأجيال وفئة القوات والندرة وطريقة الحصول: مدققة مع مجموعة بيانات المجتمع المثبتة.',
      'الأسماء العربية: بنك أسماء مركزي — الأسماء الرسمية والموثقة من الويكي الرسمي فقط تُعرض كعربية معتمدة؛ غير الموثق يبقى ملحوظًا بحالته.',
    ],
    footer: 'لا تُعرض تقييمات أو تشكيلات غير موثقة كحقائق. يتم التحديث عند صدور أجيال جديدة أو تعديلات توازن في اللعبة.',
    home: 'الرئيسية',
  },
  en: {
    nav: 'About Ratings',
    title: 'How are ratings calculated?',
    intro: 'This page explains the rating method used in the guide. Displayed numbers come from game data and standardized hero comparisons — never invented. Where no documented data exists, the page says so instead of showing a made-up number.',
    blocks: [
      { h: '1. One standard build for every hero', b: 'Every hero is compared with the same build: level 80, 5 stars, top skill levels, exclusive gear level 10 and the same gear for all. The goal is comparing heroes against each other, not absolute calculations.' },
      { h: '2. The same army for every comparison', b: '100,000 T10 troops per march (50% infantry, 20% lancer, 30% marksman), the same research and boosts. Each hero faces the heroes of its own generation in every battle type.' },
      { h: '3. The 0–100 scale', b: '100 means the best hero of that generation for that battle type; everyone else is scaled relative to it. Ratings follow each hero\'s generation — a hero is never compared against a later, not-yet-unlocked generation.' },
      { h: '4. Supported battle types', b: 'Field march, rally leader, rally joiner, garrison leader, garrison joiner, exploration, arena attack, arena defend, bear-hunt leader and bear-hunt joiner. Leader and joiner roles are ranked separately.' },
      { h: '5. Luck and reliability', b: 'Luck-dependent heroes are classified by their worst result out of 10 attempts (solid), while showing how high the rating can climb with luck. The "worth building" call rests on the average outcome.' },
    ],
    sourcesH: '6. Data sources',
    sources: [
      'Rating method and generation lists: current site data.',
      'Generation unlock days, troop classes, rarities and acquisition: cross-checked with the pinned community dataset.',
      'Arabic names: a central names bank — only official or wiki-verified Arabic names are shown as approved; unapproved names keep their status visible in the registry.',
    ],
    footer: 'Undocumented ratings or formations are never presented as facts. Content updates when new generations release or balance patches land.',
    home: 'Home',
  },
} as const;

const BAR = ['border-amber-500', 'border-emerald-500', 'border-blue-500', 'border-rose-500', 'border-purple-500'];

export default function AboutRatings() {
  const { lang } = useLang();
  const c = COPY[lang];
  return (
    <Layout>
      <nav className="container mx-auto px-4 md:px-8 mb-6 flex items-center gap-1 text-white/40 text-xs sm:text-sm font-arabic">
          <Link to="/" className="hover:text-white transition-colors">{c.home}</Link>
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" />
          </svg>
          <span className="text-amber-500 font-medium">{c.nav}</span>
        </nav>

        <section className="glass-3d p-6 md:p-12 rounded-[30px] mb-12">
          <h1 className="font-heading font-bold text-4xl md:text-5xl gold-text mb-6 tracking-tight text-start">
            {c.title}
          </h1>
          <p className="text-white/60 text-lg font-arabic leading-relaxed mb-8 max-w-3xl">{c.intro}</p>

          <div className="space-y-10">
            {c.blocks.map((block, i) => (
              <div key={i} className={`border-s-4 ${BAR[i] ?? 'border-amber-500'} ps-6 py-4 bg-white/5 rounded-e-xl`}>
                <h2 className="font-bold text-xl text-white mb-3">{block.h}</h2>
                <p className="text-white/60 text-sm font-arabic leading-relaxed">{block.b}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 p-8 rounded-[24px] bg-white/5 border border-white/10">
            <h2 className="font-bold text-xl text-white mb-4">{c.sourcesH}</h2>
            <ul className="space-y-3 text-white/60 text-sm font-arabic list-disc list-inside">
              {c.sources.map((s, i) => <li key={i}>{s}</li>)}
            </ul>
            <p className="mt-4 text-[10px] text-white/40 italic">{c.footer}</p>
          </div>
        </section>
      </Layout>
  );
}
