import { Link, useParams } from 'react-router-dom';
import { HERO_BY_SLUG } from '../data/heroes';
import { RARITIES, TROOP_CLASSES, BATTLE_TYPES } from '../constants';
import { RatingEntry } from '../types';
import Layout from '../components/layout/Layout';
import GameImage from '../components/ui/GameImage';
import { HERO_PORTRAITS } from '../data/imageMap';
import { useLang } from '../i18n';

const CLASS_ROLE: Record<string, { ar: string; en: string }> = {
  infantry: { ar: 'المشاة خط الدفاع الأول: صحة عالية تمتص الضرر وتحمي الرماح والرماة خلفها. ضع هذا البطل في مقدمة المسيرة.', en: 'Infantry is the front line: high health absorbs damage and protects lancers and marksmen behind it. Put this hero at the front of the march.' },
  lancer: { ar: 'الرماح سريع وهجومه مضاد للرماة: استخدمه للهجوم السريع ومعاقبة الرماة، ولا تضعه في المقدمة ضد المشاة الثقيلة.', en: 'Lancers are fast anti-marksman attackers: use them for quick strikes against marksmen, not as a front line against heavy infantry.' },
  marksman: { ar: 'الرماة ضرر بعيد من الخلف: أبقهم محميين خلف المشاة، وفعّل مهاراتهم القتالية قبل المعارك المهمة.', en: 'Marksmen deal ranged damage from behind: keep them protected behind infantry and activate their combat skills before key battles.' },
};

export default function HeroPage() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const { slug } = useParams();
  const hero = slug ? HERO_BY_SLUG.get(slug as string) : undefined;

  if (!hero) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center text-center px-4">
          <div className="glass-3d p-12 md:p-24 rounded-[30px] max-w-lg">
          <h1 className="font-heading font-bold text-6xl gold-text mb-4">404</h1>
          <p className="text-white/40 text-lg font-arabic mb-8">
            {ar ? 'البطل الذي تبحث عنه غير مسجل في قاعدة البيانات.' : 'The hero you are looking for is not in the database.'}
          </p>
          <Link
            to="/heroes"
            className="gold-bg text-black px-8 py-3 rounded-full font-bold hover:scale-105 transition-all"
          >
            {ar ? 'العودة لقائمة الأبطال' : 'Back to heroes'}
          </Link>
        </div>
        </div>
      </Layout>
    );
  }

  const rarity = RARITIES[hero.rarity]!;
  const troopClass = TROOP_CLASSES[hero.troopClass]!;
  const ratings: RatingEntry[] = hero.ratings;

  return (
    <Layout>
      <nav className="container mx-auto px-4 md:px-8 mb-6 flex items-center gap-1 text-white/40 text-xs sm:text-sm font-arabic">
          <Link to="/" className="hover:text-white transition-colors">{ar ? 'الرئيسية' : 'Home'}</Link>
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" />
          </svg>
          <Link to="/heroes" className="hover:text-white transition-colors">{ar ? 'الأبطال' : 'Heroes'}</Link>
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" />
          </svg>
          <span className="text-amber-500 font-medium">{ar ? hero.nameAr : hero.name}</span>
        </nav>

        <section className="glass-3d p-6 md:p-12 rounded-[30px] mb-12 relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="relative z-10 grid md:grid-cols-3 gap-8 items-start">
            <div className="col-span-1 md:col-span-1">
              <div className="aspect-square w-full rounded-2xl overflow-hidden mb-6 border border-white/10 shadow-2xl relative">
                <GameImage src={HERO_PORTRAITS[hero.slug]} alt={hero.name} eager className="absolute inset-0 w-full h-full object-cover object-top" />
              </div>
              <div className="flex justify-center gap-3">
                <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${rarity.color}`}>
                  {ar ? rarity.labelAr : rarity.label}
                </span>
                <span className="bg-white/10 px-3 py-1.5 rounded-full text-xs text-white font-bold">
                  {ar ? `الجيل ${hero.generation}` : `Gen ${hero.generation}`}
                </span>
                <span className="bg-white/5 px-3 py-1.5 rounded-full text-xs text-white/70">
                  {ar ? troopClass.labelAr : troopClass.label}
                </span>
              </div>
            </div>

            <div className="col-span-1 md:col-span-2 text-start space-y-4">
              <div>
                <h1 className="font-heading font-bold text-4xl md:text-5xl gold-text mb-2 tracking-tight">
                  {ar ? hero.nameAr : hero.name}
                </h1>
                <h2 className="text-2xl md:text-3xl text-amber-400 font-bold mb-1">{ar ? hero.name : hero.nameAr}</h2>
                <p className="text-white/50 text-sm font-arabic">
                  {ar ? `الجيل ${hero.generation}` : `Generation ${hero.generation}`} &middot; {ar ? troopClass.labelAr : troopClass.label} &middot; {ar ? rarity.labelAr : rarity.label}
                </p>
              </div>

              <div className="border-t border-white/10 pt-6">
                <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-4">
                  {ar ? 'طريقة الحصول' : 'How to obtain'}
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
                    <li className="italic">{ar ? 'لا تتوفر بيانات موثقة عن طريقة الحصول.' : 'No documented acquisition data available.'}</li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="glass-3d p-6 md:p-10 rounded-[24px] mb-10">
          <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider text-start mb-4">
            {ar ? 'كيف تستخدم هذا البطل عمليًا' : 'How to use this hero'}
          </h3>
          <p className="text-white/70 text-sm font-arabic leading-relaxed mb-4">
            {ar ? CLASS_ROLE[hero.troopClass].ar : CLASS_ROLE[hero.troopClass].en}
          </p>
          {(() => {
            const strong = ratings.filter((r) => r.score >= 85).sort((x, y) => y.score - x.score);
            if (!strong.length) return null;
            return (
              <div>
                <p className="text-[11px] font-bold text-white/50 uppercase tracking-wider mb-2">
                  {ar ? 'أقوى استخداماته (تقييم 85 فأعلى من بيانات الموقع)' : 'Strongest uses (score 85+ from site data)'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {strong.map((r) => (
                    <span key={r.battleType} className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-white/80">
                      {ar ? BATTLE_TYPES[r.battleType]?.labelAr : BATTLE_TYPES[r.battleType]?.label} · {r.score}
                    </span>
                  ))}
                </div>
              </div>
            );
          })()}
          <p className="text-[10px] text-white/30 font-arabic mt-4">
            {ar ? 'شرح الدور نصيحة لعب مجتمعية؛ التقييمات والمهارات أعلاه وأسفله من بيانات الموقع الموثقة.' : 'The role text is community gameplay advice; ratings and skills here are from documented site data.'}
          </p>
        </section>

        <section className="glass-3d p-6 md:p-10 rounded-[24px] mb-10">
          <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider text-start mb-6">
            {ar ? 'المهارات' : 'Skills'}
          </h3>
          {hero.skills.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {hero.skills.map((skill, i) => (
                <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/5">
                  <h4 className="font-bold text-white text-sm mb-1">{ar ? skill.nameAr : skill.name}</h4>
                  <p className="text-amber-400 text-xs font-bold mb-2">{ar ? skill.name : skill.nameAr}</p>
                  <p className="text-white/60 text-sm font-arabic leading-relaxed">{ar ? skill.descriptionAr : skill.description}</p>
                  <p className="text-white/40 text-[10px] mt-2 font-arabic">{ar ? skill.description : skill.descriptionAr}</p>
                  <span className="inline-block mt-3 px-2 py-0.5 rounded text-[10px] font-bold text-white/40 border border-white/10">
                    {skill.type === 'active' ? (ar ? 'نشطة' : 'Active') : skill.type === 'passive' ? (ar ? 'سلبية' : 'Passive') : (ar ? 'بعثة' : 'Expedition')}
                  </span>
                  {skill.levelValues && skill.levelValues.length > 0 && (
                    <div className="mt-3">
                      <p className="text-[10px] font-bold text-[#929EAD] mb-1">{ar ? 'قيم المستويات' : 'Level values'}</p>
                      <ul className="space-y-1 text-[11px] text-[#B9C4D1] font-arabic">
                        {skill.levelValues.map((lv, j) => (
                          <li key={j} dir="ltr">{lv}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {skill.category && (
                    <p className="mt-2 text-[10px] text-white/30 font-arabic">
                      {ar ? 'الفئة:' : 'Category:'} {skill.category}
                    </p>
                  )}
                  {skill.role && (
                    <p className="mt-1 text-[10px] text-white/30 font-arabic">
                      {ar ? 'الدور:' : 'Role:'} {skill.role}
                    </p>
                  )}
                  {skill.practicalImportance && (
                    <p className="mt-1 text-[10px] text-white/30 font-arabic">
                      {ar ? 'الأهمية العملية:' : 'Practical importance:'} {skill.practicalImportance}
                    </p>
                  )}
                  {skill.source && (
                    <p className="mt-1 text-[10px] text-white/30 font-arabic">
                      {ar ? 'المصدر:' : 'Source:'} {skill.source}
                    </p>
                  )}
                  {skill.verificationStatus && (
                    <p className="mt-1 text-[10px] text-white/30 font-arabic">
                      {ar ? 'حالة التحقق:' : 'Verification:'} {skill.verificationStatus}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 border border-dashed border-white/10 rounded-xl bg-white/5">
              <p className="text-white/50 text-sm font-arabic">
                {ar ? 'لا تتوفر بيانات مهارات موثقة لهذا البطل من المصدر المرجعي.' : 'No documented skill data for this hero from the reference source.'}
              </p>
            </div>
          )}
        </section>

        <section className="glass-3d p-6 md:p-10 rounded-[24px] mb-10">
          <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider text-start mb-6">
            {ar ? 'التقييمات (0-100)' : 'Ratings (0-100)'}
          </h3>
          {ratings.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {ratings.map((r) => {
                const bt = BATTLE_TYPES[r.battleType]!;
                return (
                  <div key={r.battleType} className="p-4 rounded-xl bg-white/5 border border-white/10">
                    <p className="text-[10px] font-bold text-white/50 uppercase tracking-wider mb-1 text-start">
                      {ar ? bt.labelAr : bt.label}
                    </p>
                    <div className="flex items-baseline gap-1 mb-1">
                      <span className="font-heading font-bold text-2xl text-amber-400">{r.score}</span>
                      <span className="text-white/40 text-xs">/ 100</span>
                    </div>
                    {r.luckLevel && (
                      <span className="text-[10px] text-white/40 font-arabic block">
                        {ar ? `مستوى الحظ: ${r.luckLevel === 'solid' ? 'ثابت' : 'مبني على الحظ'}` : `Luck: ${r.luckLevel === 'solid' ? 'solid' : 'luck-based'}`}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-10 border border-dashed border-white/10 rounded-xl bg-white/5">
              <p className="text-white/50 text-sm font-arabic">
                {ar ? 'لا تتوفر تقييمات رقمية موثقة لهذا البطل.' : 'No documented numeric ratings for this hero.'}
              </p>
            </div>
          )}
        </section>

        <section className="glass-3d p-6 md:p-10 rounded-[24px] mb-10">
          <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider text-start mb-4">
            {ar ? 'السلاح الحصري (Exclusive Gear)' : 'Exclusive Gear'}
          </h3>
          <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-start">
            <p className="text-white/70 text-sm font-arabic leading-relaxed">
              {(ar ? hero.exclusiveGear.descriptionAr : hero.exclusiveGear.description) || hero.exclusiveGear.description || hero.exclusiveGear.descriptionAr || (ar ? 'لا تتوفر بيانات موثقة عن السلاح الحصري.' : 'No documented exclusive-gear data.')}
            </p>
            <p className="mt-2 text-[10px] font-bold text-white/40">
              {ar ? 'تقييم الأهمية:' : 'Priority:'} {hero.exclusiveGear.worth || (ar ? 'غير موثق' : 'Not documented')}
            </p>
          </div>
        </section>

        <section className="glass-3d p-6 md:p-10 rounded-[24px] mb-10">
          <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider text-start mb-4">
            {ar ? 'أفضل المسيرات (Best Marches)' : 'Best Marches'}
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
                {ar ? 'لا تتوفر بيانات عن أفضل المسيرات لهذا البطل.' : 'No best-march data for this hero.'}
              </p>
            </div>
          )}
        </section>

        {hero.economicTips ? (
          <section className="glass-3d p-6 md:p-10 rounded-[24px] mb-10 relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="relative z-10 text-start">
              <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider text-start mb-4">
                {ar ? 'نصائح الاقتصاد والجمع' : 'Economy & gathering tips'}
              </h3>
              <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                <p className="text-white/70 text-sm font-arabic leading-relaxed mb-3">
                  <span className="text-emerald-400 font-bold me-2">►</span>
                  <strong>{ar ? 'أولوية التطوير:' : 'Upgrade priority:'}</strong> {hero.economicTips.priority}
                </p>
                <p className="text-white/70 text-sm font-arabic leading-relaxed">
                  <span className="text-emerald-400 font-bold me-2">►</span>
                  <strong>{ar ? 'قيادة المسيرة:' : 'March role:'}</strong> {hero.economicTips.march}
                </p>
              </div>
            </div>
          </section>
        ) : null}

        <div className="text-start mt-8 mb-4 text-[10px] text-white/30 font-arabic uppercase tracking-wider">
          {ar ? 'لا توجد تقييمات أو تشكيلات غير موثقة.' : 'No undocumented ratings or formations.'}
        </div>
      </Layout>
  );
}
