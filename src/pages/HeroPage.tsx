import { Link, useParams } from 'react-router-dom';
import { HERO_BY_SLUG } from '../data/heroes';
import { RARITIES, TROOP_CLASSES, BATTLE_TYPES } from '../constants';
import { RatingEntry } from '../types';

export default function HeroPage() {
  const { slug } = useParams();
  const hero = slug ? HERO_BY_SLUG.get(slug as string) : undefined;

  if (!hero) {
    return (
      <div className="min-h-screen flex items-center justify-center text-center px-4" dir="rtl">
        <div className="glass-3d p-12 md:p-24 rounded-[30px] max-w-lg">
          <h1 className="font-heading font-bold text-6xl gold-text mb-4">البطل غير موجود</h1>
          <p className="text-white/40 text-lg font-arabic mb-8">
            البطل الذي تبحث عنه غير مسجل في قاعدة البيانات.
          </p>
          <Link
            to="/heroes"
            className="gold-bg text-black px-8 py-3 rounded-full font-bold hover:scale-105 transition-all"
          >
            العودة لقائمة الأبطال
          </Link>
        </div>
      </div>
    );
  }

  const rarity = RARITIES[hero.rarity]!;
  const troopClass = TROOP_CLASSES[hero.troopClass]!;
  const ratings: RatingEntry[] = hero.ratings;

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
            <Link to="/" className="text-sm md:text-base font-medium text-white/60 hover:text-white transition-colors">
              الرئيسية
            </Link>
            <Link
              to="/heroes"
              className="text-sm md:text-base font-medium text-white/60 hover:text-white transition-colors"
            >
              الأبطال
            </Link>
            <Link
              to="/generations"
              className="text-sm md:text-base font-medium text-white/60 hover:text-white transition-colors"
            >
              الأجيال
            </Link>
            <Link
              to="/events"
              className="text-sm md:text-base font-medium text-white/60 hover:text-white transition-colors"
            >
              الفعاليات
            </Link>
            <Link
              to="/about-ratings"
              className="text-sm md:text-base font-medium text-white/60 hover:text-white transition-colors"
            >
              حول التقييم
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 md:px-8 py-10 md:py-16">
        <nav className="container mx-auto px-4 md:px-8 mb-6 flex items-center gap-1 text-white/40 text-xs sm:text-sm font-arabic">
          <Link to="/" className="hover:text-white transition-colors">الرئيسية</Link>
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" />
          </svg>
          <Link to="/heroes" className="hover:text-white transition-colors">الأبطال</Link>
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" />
          </svg>
          <span className="text-amber-500 font-medium">{hero.name}</span>
        </nav>

        <section className="glass-3d p-6 md:p-12 rounded-[30px] mb-12 relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="relative z-10 grid md:grid-cols-3 gap-8 items-start">
            <div className="col-span-1 md:col-span-1">
              <div className="aspect-square w-full rounded-2xl overflow-hidden mb-6 border border-white/10 shadow-2xl">
                <img
                  src={hero.image ?? '/images/heroes/placeholder.png'}
                  alt={hero.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="flex justify-center gap-3">
                <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${rarity.color}`}>
                  {rarity.labelAr}
                </span>
                <span className="bg-white/10 px-3 py-1.5 rounded-full text-xs text-white font-bold">
                  Gen {hero.generation}
                </span>
                <span className="bg-white/5 px-3 py-1.5 rounded-full text-xs text-white/70">
                  {troopClass.labelAr}
                </span>
              </div>
            </div>

            <div className="col-span-1 md:col-span-2 text-right space-y-4">
              <div>
                <h1 className="font-heading font-bold text-4xl md:text-5xl gold-text mb-2 tracking-tight">
                  {hero.name}
                </h1>
                <h2 className="text-2xl md:text-3xl text-amber-400 font-bold mb-1">{hero.nameAr}</h2>
                <p className="text-white/50 text-sm font-arabic">
                  Generation {hero.generation} &middot; {troopClass.labelAr} &middot; {rarity.labelAr}
                </p>
              </div>

              <div className="border-t border-white/10 pt-6">
                <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-4">
                  طريقة الحصول
                </h3>
                <ul className="space-y-2 text-white/70 text-sm font-arabic">
                  {hero.howToGet.length > 0 ? (
                    hero.howToGet.map((source, i) => (
                      <li key={i} className="flex items-end gap-2">
                        <span className="text-amber-500">•</span>
                        {source}
                      </li>
                    ))
                  ) : (
                    <li className="italic">لا تتوفر بيانات موثقة عن طريقة الحصول.</li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="glass-3d p-6 md:p-10 rounded-[24px] mb-10">
          <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider text-right mb-6">
            المهارات
          </h3>
          {hero.skills.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {hero.skills.map((skill, i) => (
                <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/5">
                  <h4 className="font-bold text-white text-sm mb-1">{skill.name}</h4>
                  <p className="text-amber-400 text-xs font-bold mb-2">{skill.nameAr}</p>
                  <p className="text-white/60 text-sm font-arabic leading-relaxed">{skill.description}</p>
                  <p className="text-white/40 text-[10px] mt-2 font-arabic">{skill.descriptionAr}</p>
                  <span className="inline-block mt-3 px-2 py-0.5 rounded text-[10px] font-bold text-white/40 border border-white/10">
                    {skill.type === 'active' ? 'نشط' : skill.type === 'passive' ? 'سلبي' : 'استكشافي'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 border border-dashed border-white/10 rounded-xl bg-white/5">
              <p className="text-white/50 text-sm font-arabic">
                لا تتوفر بيانات مهارات موثقة لهذا البطل من المصدر المرجعي.
              </p>
            </div>
          )}
        </section>

        <section className="glass-3d p-6 md:p-10 rounded-[24px] mb-10">
          <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider text-right mb-6">
            التقييمات (0-100)
          </h3>
          {ratings.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {ratings.map((r) => {
                const bt = BATTLE_TYPES[r.battleType]!;
                return (
                  <div key={r.battleType} className="p-4 rounded-xl bg-white/5 border border-white/10">
                    <p className="text-[10px] font-bold text-white/50 uppercase tracking-wider mb-1 text-right">
                      {bt.labelAr}
                    </p>
                    <div className="flex items-baseline gap-1 mb-1">
                      <span className="font-heading font-bold text-2xl text-amber-400">{r.score}</span>
                      <span className="text-white/40 text-xs">/ 100</span>
                    </div>
                    {r.luckLevel && (
                      <span className="text-[10px] text-white/40 font-arabic block">
                        مستوى الحظ: {r.luckLevel === 'solid' ? 'ثابت' : 'مبني على الحظ'}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-10 border border-dashed border-white/10 rounded-xl bg-white/5">
              <p className="text-white/50 text-sm font-arabic">
                لا تتوفر تقييمات رقمية موثقة لهذا البطل من المصدر المرجعي (wosunraveled.com).
              </p>
            </div>
          )}
        </section>

        <section className="glass-3d p-6 md:p-10 rounded-[24px] mb-10">
          <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider text-right mb-4">
            السلاح الحصري (Exclusive Gear)
          </h3>
          <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-right">
            <p className="text-white/70 text-sm font-arabic leading-relaxed">
              {hero.exclusiveGear.descriptionAr || hero.exclusiveGear.description || 'لا تتوفر بيانات موثقة عن السلاح الحصري.'}
            </p>
            <p className="mt-2 text-[10px] font-bold text-white/40">
              تقييم الأهمية: {hero.exclusiveGear.worth || 'غير موثق'}
            </p>
          </div>
        </section>

        <section className="glass-3d p-6 md:p-10 rounded-[24px] mb-10">
          <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider text-right mb-4">
            أفضل المسيرات (Best Marches)
          </h3>
          {(hero.bestMarches ?? []).length > 0 ? (
            <ul className="space-y-2 text-white/70 text-sm font-arabic list-disc list-inside">
              {(hero.bestMarches ?? []).map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          ) : (
            <div className="text-center py-8 border border-dashed border-white/10 rounded-xl bg-white/5">
              <p className="text-white/50 text-sm font-arabic">
                لا تتوفر بيانات عن أفضل المسيرات لهذا البطل من المصدر المرجعي.
              </p>
            </div>
          )}
        </section>

        <div className="text-right mt-8 mb-4 text-[10px] text-white/30 font-arabic uppercase tracking-wider">
          مصدر البيانات: wosunraveled.com — يتم تحديث البيانات عند إصدار أجيال جديدة أو تعديلات توازن اللعبة.
        </div>
      </main>

      <footer className="border-t border-white/5 bg-[#050505] py-8 mt-auto">
        <div className="container mx-auto px-4 md:px-8 text-center">
          <p className="text-white/40 text-sm font-arabic">MOVAX GUIDE — موسوعة غير رسمية لألعاب Whiteout Survival.</p>
        </div>
      </footer>
    </div>
  );
}
