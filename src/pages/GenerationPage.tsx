import { Link, useParams } from 'react-router-dom';
import { HEROES_BY_GEN } from '../data/heroes';
import { GENERATION_BY_ID } from '../data/generations';
import { Hero, BattleType } from '../types';
import HeroCard from '../components/heroes/HeroCard';
import Layout from '../components/layout/Layout';
import { useLang } from '../i18n';

const GEN_HERO_NOTES: Record<number, Record<string, { role: string; bestUse: string; tip: string }>> = {
  1: {
    jeronimo: {
      role: 'أقوى بطل شامل',
      bestUse: 'المعارك الميدانية، هجوم الساحة، قيادة صيد الدب',
      tip: 'بنيّه أولاً، فهو يتصدر معظم أنواع المعارك في الجيل الأول.',
    },
    zinman: {
      role: 'دعم واقتصاد',
      bestUse: 'قيادة الحامية، دعم الهجوم الجماعي، تقليل تكلفة البناء',
      tip: 'مهاراته تقلل استهلاك الموارد في البناء وتزيد سرعة الجمع.',
    },
    molly: {
      role: 'دعم وصيد الدب',
      bestUse: 'انضمام للهجمات الجماعية، قيادة صيد الدب',
      tip: 'مجانية من هدايا تسجيل الدخول لمدة 7 أيام.',
    },
    natalia: {
      role: 'مشاة أسطورية',
      bestUse: 'المعارك الميدانية، استكشاف',
      tip: 'تفتح عبر الشراء الأول أو حزم VIP.',
    },
    jasser: {
      role: 'رماة أسطوري',
      bestUse: 'انضمام للهجمات الجماعية والحصون',
      tip: 'يُحصل عليه من التجنيد.',
    },
    'seo-yoon': {
      role: 'رماة أسطوري',
      bestUse: 'انضمام للهجمات الجماعية والحصون',
      tip: 'يزيد سرعة الشفاء للمدينة.',
    },
    bahiti: {
      role: 'رماة أسطوري',
      bestUse: 'قيادة هجوم جماعي',
      tip: 'من مصدر منارة الضوء أو التجنيد.',
    },
    eugene: {
      role: 'اقتصاد - خشب',
      bestUse: 'مسيرات جمع الخشب',
      tip: 'طوّر المهارة الثانية أولاً لزيادة سرعة الجمع.',
    },
    gina: {
      role: 'اقتصاد - طاقة',
      bestUse: 'مسيرات صيد الوحوش',
      tip: 'تقليل استهلاك الطاقة عند مهاجمة الوحوش.',
    },
    jessie: {
      role: 'رماح أسطوري',
      bestUse: 'انضمام للهجمات الجماعية والحصون وصيد الدب',
      tip: 'جميع مهارات الانضمام عند 100.',
    },
    patrick: {
      role: 'رماح أسطوري',
      bestUse: 'انضمام للهجمات الجماعية والحصون',
      tip: 'داعم شفاء للحشود.',
    },
    sergey: {
      role: 'مشاة أسطوري',
      bestUse: 'انضمام للهجمات الجماعية والحصون',
      tip: 'داعم دفاعي للحشود.',
    },
    smith: {
      role: 'اقتصاد - حديد',
      bestUse: 'مسيرات جمع الحديد',
      tip: 'طوّر المهارة الثانية أولاً لزيادة سرعة الجمع.',
    },
    cloris: {
      role: 'اقتصاد - لحم',
      bestUse: 'مسيرات جمع اللحوم',
      tip: 'طوّر المهارة الثانية أولاً لزيادة سرعة الجمع.',
    },
    'ling-xue': {
      role: 'رماح أسطوري',
      bestUse: 'المعارك الميدانية، قيادة الحامية',
      tip: 'تقليل هجوم القوات المعادية.',
    },
    'lumak-bokan': {
      role: 'رماح أسطوري',
      bestUse: 'المعارك الميدانية، صيد الوحوش',
      tip: 'يزيد سرعة مسير الصيد.',
    },
    charlie: {
      role: 'اقتصاد - فحم',
      bestUse: 'مسيرات جمع الفحم',
      tip: 'طوّر المهارة الثانية أولاً لزيادة سرعة الجمع.',
    },
  },
  2: {
    flint: {
      role: 'أقوى بطل في الجيل الثاني',
      bestUse: 'المعارك الميدانية، قيادة الهجوم الجماعي، قيادة الحامية',
      tip: 'الأول أو بالتعادل في المركز الأول في مسيرة الميدان وقيادة الهجوم الجماعي وقيادة الحامية.',
    },
    alonso: {
      role: 'رماة أسطوري',
      bestUse: 'المعارك الميدانية، قيادة الهجوم الجماعي',
      tip: 'دعم قوي لرماة الجيل الثاني.',
    },
    philly: {
      role: 'داعم طبي',
      bestUse: 'دعم الهجمات الجماعية والحصون',
      tip: 'يعيد صحة الأبطال والمسيرات.',
    },
  },
  3: {
    logan: {
      role: 'أقوى بطل في الجيل الثالث',
      bestUse: 'الاستكشاف، المعارك الميدانية، قيادة الهجوم الجماعي، قيادة الحامية',
      tip: 'الأول أو بالتعادل في المركز الأول في الاستكشاف ومسيرة الميدان وقيادة الهجوم الجماعي وقيادة الحامية.',
    },
    mia: {
      role: 'رماة',
      bestUse: 'دعم المعارك',
      tip: 'بطل من الجيل الثالث.',
    },
    greg: {
      role: 'رماح',
      bestUse: 'دعم المعارك',
      tip: 'بطل من الجيل الثالث.',
    },
  },
};

export default function GenerationPage() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const { gen } = useParams();
  const num = gen ? parseInt(gen.replace('gen-', ''), 10) : NaN;
  const generation = GENERATION_BY_ID.get(num as never);

  if (!generation) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center text-center px-4">
          <div className="glass-3d p-12 md:p-24 rounded-[30px] max-w-lg">
          <h1 className="font-heading font-bold text-6xl gold-text mb-4">404</h1>
          <p className="text-white/40 text-lg font-arabic mb-8">
            {ar ? 'الجيل الذي تبحث عنه غير مسجل في قاعدة البيانات.' : 'The generation you are looking for is not in the database.'}
          </p>
          <Link
            to="/generations"
            className="gold-bg text-black px-8 py-3 rounded-full font-bold hover:scale-105 transition-all"
          >
            {ar ? 'العودة لقائمة الأجيال' : 'Back to generations'}
          </Link>
        </div>
        </div>
      </Layout>
    );
  }

  const heroes: Hero[] = HEROES_BY_GEN.get(num as never) ?? [];
  const heroNotes = GEN_HERO_NOTES[num] ?? {};

  return (
    <Layout>
      <nav className="container mx-auto px-4 md:px-8 mb-6 flex items-center gap-1 text-white/40 text-xs sm:text-sm font-arabic">
          <Link to="/" className="hover:text-white transition-colors">{ar ? 'الرئيسية' : 'Home'}</Link>
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" />
          </svg>
          <Link to="/generations" className="hover:text-white transition-colors">{ar ? 'الأجيال' : 'Generations'}</Link>
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" />
          </svg>
          <span className="text-amber-500 font-medium">Gen {generation.number}</span>
        </nav>

        <section className="glass-3d p-6 md:p-12 rounded-[30px] mb-12 relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="relative z-10 text-start">
            <div className="gold-bg text-black px-4 py-2 rounded-full font-heading font-bold text-xl inline-block mb-4">
              {ar ? `الجيل ${generation.number}` : `Generation ${generation.number}`}
            </div>
            <h1 className="font-heading font-bold text-5xl md:text-6xl gold-text mb-3 tracking-tight">
              {ar ? `اليوم ${generation.unlockDay} من ولاية الحرب` : `Day ${generation.unlockDay} of the state timeline`}
            </h1>
            <p className="text-white/50 text-lg font-arabic leading-relaxed max-w-2xl">
              {generation.description}
            </p>
            <div className="mt-6 flex flex-wrap gap-2 text-xs sm:text-sm">
              {generation.topHeroBattleTypes.map((bt: string) => (
                <span key={bt} className="px-3 py-1 rounded bg-white/5 text-white/60 border border-white/10">
                  {bt}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xs font-bold text-amber-400 uppercase tracking-wider">
              {ar ? `أبطال هذا الجيل (${heroes.length})` : `Heroes in this generation (${heroes.length})`}
            </h2>
            <span className="text-xs font-bold text-white/40">{ar ? 'أقوى أولاً' : 'Strongest first'}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5 md:gap-7">
            {heroes.length > 0 ? (
              heroes.map((hero) => {
                const note = heroNotes[hero.id];
                return (
                  <Link key={hero.id} to={`/heroes/${hero.slug}`} className="group block">
                    <HeroCard hero={hero} />
                    {ar && note && (
                      <div className="mt-3 p-3 rounded-xl bg-white/5 border border-white/10 text-start">
                        <p className="text-white/70 text-xs font-arabic leading-relaxed">
                          <span className="text-amber-400 font-bold block mb-1">{note.role}</span>
                          {note.bestUse}
                        </p>
                        <p className="text-white/50 text-[10px] mt-2 font-arabic">{note.tip}</p>
                      </div>
                    )}
                  </Link>
                );
              })
            ) : (
              <div className="col-span-full text-center py-10 border border-dashed border-white/10 rounded-xl bg-white/5">
                <p className="text-white/50 text-sm font-arabic">{ar ? 'لا توجد أبطال مسجلة لهذا الجيل.' : 'No heroes recorded for this generation.'}</p>
              </div>
            )}
          </div>
        </section>

        <section className="glass-3d p-6 md:p-10 rounded-[24px]">
          <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider text-start mb-4">
            {ar ? 'من تبني أولاً؟' : 'Who to build first?'}
          </h3>
          <div className="bg-white/5 p-6 rounded-xl border border-white/10">
            <ul className="space-y-3 text-white/70 text-sm font-arabic leading-relaxed">
              {generation.strongestFirst.map((heroId, i) => {
                const hero = heroes.find((h) => h.id === heroId);
                const note = heroNotes[heroId];
                return (
                  <li key={heroId} className="flex items-start gap-3">
                    <span className="text-amber-500 font-bold">#{i + 1}</span>
                    <div>
                      <p className="text-white font-bold">{ar ? (hero?.nameAr || heroId) : (hero?.name || heroId)}</p>
                      {ar && note && (
                        <p className="text-white/60 text-xs">{note.bestUse}</p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <div className="text-start mt-8 mb-4 text-[10px] text-white/30 font-arabic uppercase tracking-wider">
          {ar ? 'لا توجد تقييمات أو تشكيلات غير موثقة.' : 'No undocumented ratings or formations.'}
        </div>

        {num === 1 && !ar && (
          <section className="glass-3d p-6 md:p-10 rounded-[24px] mb-12">
            <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider text-start mb-4">
              Generation 1 detailed guide
            </h3>
            <p className="text-white/60 text-sm leading-relaxed">
              The detailed Gen 1 handbook (ratings table, formations, economy heroes, exploration timing and FAQ) is currently written in Arabic. Switch the language to العربية at the top of the page to read it in full; hero names and ratings above are available in both languages.
            </p>
          </section>
        )}

        {num === 1 && ar && (
          <section className="glass-3d p-6 md:p-10 rounded-[24px] mb-12">
            <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider text-start mb-6">
              دليل الجيل الأول المفصل
            </h3>

            <div className="mb-8">
              <h4 className="text-white font-bold text-lg mb-4 text-start">الأبطال حسب الندرة</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                  <h5 className="text-amber-400 text-sm font-bold mb-3">أسطورية مطلقة</h5>
                  <ul className="space-y-2 text-white/70 text-xs font-arabic">
                    <li>جيرونيمو (مشاة) — الأقوى شاملاً: 100 ميدان، 100 قائد رالي، 100 قائد دب، 100 استكشاف</li>
                    <li>ناتاليا (مشاة) — استكشاف وميدان: 99 استكشاف، 98 ميدان، 98 حامية</li>
                    <li>مولي (رماح) — دب وانضمام: 100 قائد دب، 100 استكشاف، 97 حامية</li>
                    <li>زينمان (رماة) — اقتصاد وحامية: 100 قائد حامية، 100 قائد دب، 98 استكشاف</li>
                  </ul>
                </div>
                <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                  <h5 className="text-purple-400 text-sm font-bold mb-3">أسطورية</h5>
                  <ul className="space-y-2 text-white/70 text-xs font-arabic">
                    <li>جاسر (رماة) — انضمام: 100 منضم دب، 97 منضم حامية، 96 منضم رالي</li>
                    <li>سيو يون (رماة) — انضمام: 100 منضم دب، 97 منضم حامية، 96 منضم رالي</li>
                    <li>باهيتي (رماة) — قائد رالي من مصدر المنارة أو التجنيد</li>
                    <li>جيسي (رمح) — انضمام: 100 منضم رالي، 100 منضم حامية، 100 منضم دب</li>
                    <li>باتريك (رمح) — دعم انضمام: 100 منضم رالي، 100 منضم حامية</li>
                    <li>سيرغي (مشاة) — دفاع انضمام: 97 منضم رالي، 97 منضم حامية</li>
                    <li>لينغ شو (رمح) — استكشاف وميدان: 94 استكشاف، 38 ميدان، 77 قائد دب</li>
                    <li>لوماك بوكان (رمح) — صيد وميدان: 94 استكشاف، 38 ميدان، 77 قائد دب</li>
                    <li>جينا (رماة) — اقتصاد طاقة: صيد الوحوش، تقليل استهلاك الطاقة</li>
                  </ul>
                </div>
                <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                  <h5 className="text-blue-400 text-sm font-bold mb-3">نادرة</h5>
                  <ul className="space-y-2 text-white/70 text-xs font-arabic">
                    <li>يوجين (مشاة) — اقتصاد خشب: إنتاج وتجميع الخشب</li>
                    <li>الحداد (مشاة) — اقتصاد حديد: إنتاج وتجميع الحديد</li>
                    <li>كلوريس (رماة) — اقتصاد لحوم: إنتاج وتجميع اللحوم، 94 استكشاف</li>
                    <li>تشارلي (رمح) — اقتصاد فحم: إنتاج وتجميع الفحم، 93 استكشاف</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="mb-8">
              <h4 className="text-white font-bold text-lg mb-4 text-start">تقييمات الأبطال (0-100)</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-start border-collapse">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="pb-3 text-xs font-bold text-white/60 uppercase">البطل</th>
                      {GEN1_RATINGS_COLUMNS.map((col) => (
                        <th key={col.key} className="pb-3 px-2 text-[10px] font-bold text-white/50 uppercase">
                          {col.labelAr}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="text-white/70 text-xs font-arabic">
                    {heroes.map((hero) => {
                      const ratingMap: Record<string, number | undefined> = {};
                      hero.ratings.forEach((r) => {
                        ratingMap[r.battleType] = r.score;
                      });
                      return (
                        <tr key={hero.id} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                          <td className="pb-3 font-bold">{hero.name}</td>
                          {GEN1_RATINGS_COLUMNS.map((col) => {
                            const score = ratingMap[col.key];
                            return (
                              <td key={col.key} className="px-2 text-[10px]">
                                {score !== undefined ? score.toString() : '—'}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mb-8">
              <h4 className="text-white font-bold text-lg mb-4 text-start">أفضل التشكيلات</h4>
              <ul className="space-y-3 text-white/70 text-sm font-arabic leading-relaxed">
                <li>جيرونيمو + مولي + زينمان — مسيرة الميدان (97)، قائد الرالي (76)، قائد الحامية (100)، قائد الدب (100)</li>
                <li>ناتاليا + مولي + زينمان — مسيرة الميدان (97)، قائد الرالي (75)، قائد الحامية (100)، قائد الدب (95)</li>
                <li>جيرونيمو + لوماك بوكان + زينمان — مسيرة الميدان (47)، قائد الحامية (78)</li>
                <li>ناتاليا + لينغ شيو + زينمان — قائد الرالي (25)، قائد الحامية (80)</li>
                <li>جيرونيمو + مولي + زينمان — استكشاف (100)</li>
              </ul>
            </div>

            <div className="mb-8">
              <h4 className="text-white font-bold text-lg mb-4 text-start">أبطال الاقتصاد ومستويات الإنفاق</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {GEN1_ECONOMIC_HEROES.map((e) => (
                  <div key={e.id} className="bg-white/5 p-4 rounded-xl border border-white/10 text-start">
                    <p className="text-white font-bold mb-1">{e.name}</p>
                    <p className="text-amber-400 text-xs mb-2">{e.resource}</p>
                    <p className="text-white/60 text-[11px] leading-relaxed">{e.tip}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-8">
              <h4 className="text-white font-bold text-lg mb-4 text-start">الاستكشاف والتوقيت</h4>
              <ul className="space-y-3 text-white/70 text-sm font-arabic leading-relaxed">
                <li>الجيل الأول يفتح في اليوم 0 (بداية الدولة). لا توجد متطلبات فتح.</li>
                <li>أفضل أبطال الاستكشاف: جيرونيمو (100)، ناتاليا (99)، مولي (100)، زينمان (98)، كلوريس (94)، لينغ شيو (94)، لوماك بوكان (94)، تشارلي (93).</li>
                <li>الجيل الثاني يفتح في اليوم 40. أنجز بناء جيرونيمو ومولي وزينمان قبل اليوم 40.</li>
                <li>تشكيلة الدب المثالية: 10% مشاة، 10% رمح، 80% رماة (أجيال 1، 8، 16، 19).</li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold text-lg mb-4 text-start">الأسئلة الشائعة</h4>
              <div className="space-y-4">
                {GEN1_FAQ.map((faq, i) => (
                  <div key={i} className="bg-white/5 p-4 rounded-xl border border-white/10 text-start">
                    <p className="text-amber-400 text-xs font-bold mb-1">{faq.q}</p>
                    <p className="text-white/70 text-sm font-arabic leading-relaxed">{faq.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </Layout>
  );
}

const GEN1_RATINGS_COLUMNS: { key: BattleType; labelAr: string }[] = [
  { key: 'field_march', labelAr: 'مسيرة الميدان' },
  { key: 'rally_lead', labelAr: 'قائد الرالي' },
  { key: 'garrison_lead', labelAr: 'قائد الحامية' },
  { key: 'bear_leader', labelAr: 'قائد الدب' },
  { key: 'rally_join', labelAr: 'منضم للرالي' },
  { key: 'garrison_join', labelAr: 'منضم للحامية' },
  { key: 'bear_join', labelAr: 'منضم للدب' },
  { key: 'exploration', labelAr: 'الاستكشاف' },
  { key: 'arena_attack', labelAr: 'هجوم الساحة' },
];

const GEN1_ECONOMIC_HEROES = [
  { id: 'eugene', name: 'يوجين', resource: 'الخشب', tip: 'طوّر المهارة الثانية أولاً لزيادة سرعة الجمع من الخريطة، ثم المهارة الأولى لزيادة الإنتاج داخل المدينة.' },
  { id: 'smith', name: 'الحداد', resource: 'الحديد', tip: 'طوّر المهارة الثانية أولاً لزيادة سرعة الجمع من الخريطة، ثم المهارة الأولى لزيادة الإنتاج داخل المدينة.' },
  { id: 'cloris', name: 'كلوريس', resource: 'اللحوم', tip: 'طوّر المهارة الثانية أولاً لزيادة سرعة الجمع من الخريطة، ثم المهارة الأولى لزيادة الإنتاج داخل المدينة.' },
  { id: 'charlie', name: 'تشارلي', resource: 'الفحم', tip: 'طوّر المهارة الثانية أولاً لزيادة سرعة الجمع من الخريطة، ثم المهارة الأولى لزيادة الإنتاج داخل المدينة.' },
  { id: 'gina', name: 'جينا', resource: 'الطاقة', tip: 'طوّر مهارة تقليل استهلاك الطاقة عند مهاجمة الوحوش لأقصى مستوى، ثم مهارة زيادة سرعة المسير في البرية.' },
  { id: 'zinman', name: 'زينمان', resource: 'تقليل تكلفة البناء', tip: 'ركّز على مهارات تقليل استهلاك الموارد في البناء. مش بطل جمع، ومش محتاج تبعته في مسيرة موارد مخصوصة.' },
];

const GEN1_FAQ: { q: string; a: string }[] = [
  {
    q: 'من هو أقوى بطل في الجيل الأول؟',
    a: 'جيرونيمو هو الأقوى بشكل عام: 100 في مسيرة الميدان، قائد الرالي، وقائد الدب، و100 في الاستكشاف.',
  },
  {
    q: 'أي الأبطال مجانيون؟',
    a: 'مولي من هدايا تسجيل الدخول لمدة 7 أيام، ويمكن الحصول عليها أيضًا من بركة مولي، مخابرات المنارة، التجنيد، وقاعة الأبطال.',
  },
  {
    q: 'أي الأبطال اقتصاديون (لجمع الموارد)?',
    a: 'يوجين (خشب)، الحداد (حديد)، كلوريس (لحوم)، تشارلي (فحم)، جينا (طاقة)، وزينمان (تقليل تكلفة البناء).',
  },
  {
    q: 'ما هي أفضل تشكيلة للميدان؟',
    a: 'جيرونيمو + مولي + زينمان (تقييم 97 في مسيرة الميدان).',
  },
  {
    q: 'ما هي أفضل تشكيلة للدب؟',
    a: 'جيرونيمو + مولي + زينمان (تقييم 100 لقائد الدب ومنضم للدب).',
  },
  {
    q: 'متى يجب الترقية لجيل أعلى؟',
    a: 'الجيل الأول يفتح في اليوم 0 (بداية الدولة). الجيل الثاني يفتح في اليوم 40. ركز على بناء جيرونيمو ومولي وزينمان قبل الانتقال.',
  },
];
