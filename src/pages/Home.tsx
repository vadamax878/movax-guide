import { Link } from 'react-router-dom';
import { useState } from 'react';
import { HEROES } from '../data/heroes';
import { GENERATIONS } from '../data/generations';
import { EVENTS } from '../data/events';
import { RARITIES, TROOP_CLASSES } from '../constants';
import { Hero } from '../types';
import HeroBadge from '../components/heroes/HeroBadge';
import Layout from '../components/layout/Layout';

const QUICK_ACCESS = [
  { to: '/heroes', label: 'الأبطال', labelEn: 'Heroes', icon: '⚔️', color: 'text-gold', border: 'border-gold/30', hover: 'hover:border-gold/60' },
  { to: '/generations', label: 'الأجيال', labelEn: 'Generations', icon: '🏛️', color: 'text-cyan', border: 'border-cyan/30', hover: 'hover:border-cyan/60' },
  { to: '/events', label: 'الفعاليات', labelEn: 'Events', icon: '🎯', color: 'text-amber-400', border: 'border-amber-500/30', hover: 'hover:border-amber-500/60' },
  { to: '/heroes', label: 'الدليل', labelEn: 'Guides', icon: '📘', color: 'text-emerald-400', border: 'border-emerald-500/30', hover: 'hover:border-emerald-500/60' },
  { to: '/development', label: 'المباني', labelEn: 'Buildings', icon: '🏗️', color: 'text-violet-400', border: 'border-violet-500/30', hover: 'hover:border-violet-500/60' },
  { to: '/pets', label: 'الحيوانات الأليفة', labelEn: 'Pets', icon: '🐾', color: 'text-rose-400', border: 'border-rose-500/30', hover: 'hover:border-rose-500/60' },
  { to: '/development', label: 'العتاد', labelEn: 'Equipment', icon: '🛡️', color: 'text-orange-400', border: 'border-orange-500/30', hover: 'hover:border-orange-500/60' },
];

const FEATURED_GENS = [1, 2, 3];

const LATEST_EVENTS = EVENTS.slice(0, 4);

export default function Home() {
  const [search, setSearch] = useState('');

  const filteredHeroes = HEROES.filter((h: Hero) => {
    if (!search) return true;
    const q = search.trim().toLocaleLowerCase('ar');
    return (
      h.name.toLocaleLowerCase('ar').includes(q) ||
      h.nameAr.toLocaleLowerCase('ar').includes(q)
    );
  });

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative overflow-hidden mb-16 md:mb-24 pt-20 md:pt-32">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_right,_var(--bg-secondary)_0%_,_transparent_60%)]"></div>
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_bottom_left,_rgba(214,174,99,0.06)_0%_,_transparent_50%)]"></div>
        <div className="container mx-auto px-4 md:px-8 text-right">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 mb-8 text-[10px] font-bold text-gold uppercase tracking-widest">
            <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></span>
            متاح الآن — الموسوعة الشاملة
          </div>
          <h1 className="font-heading font-bold text-5xl md:text-7xl mb-6 leading-tight">
            <span className="text-primary">إتقان</span><br />
            <span className="gold-text">Whiteout Survival</span>
          </h1>
          <p className="text-secondary text-lg md:text-xl max-w-2xl mb-10 leading-relaxed">
            دليلك النهائي للعبة Whiteout Survival. أبطال من الجيل 1 إلى الجيل 19، مع المهارات، التقييمات، العتاد الحصرى، وأفضل التشكيلات لكل نوع معركة.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4 md:gap-6">
            <Link
              to="/heroes"
              className="gold-bg text-black px-8 md:px-12 py-5 md:py-6 rounded-full font-bold text-lg hover:scale-105 active:scale-95 transition-all shadow-[0_0_30px_rgba(214,174,99,0.35)] flex items-center justify-center gap-2"
            >
              <span>استعرض الأبطال</span>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" />
              </svg>
            </Link>
            <Link
              to="/events"
              className="border border-white/10 bg-white/5 px-8 md:px-12 py-5 md:py-6 rounded-full font-bold text-lg hover:bg-white/10 hover:border-white/20 transition-all flex items-center justify-center gap-2"
            >
              <span>استعرض الفعاليات</span>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Access */}
      <section className="mb-16 md:mb-24">
        <div className="container mx-auto px-4 md:px-8">
          <div className="flex items-center justify-between mb-8 md:mb-12 text-right">
            <div>
              <h2 className="font-heading font-bold text-3xl md:text-4xl text-primary mb-2">الوصول السريع</h2>
              <p className="text-secondary text-sm">انقل إلى أي قسم من الموسوعة بضغطة واحدة</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4 md:gap-6">
            {QUICK_ACCESS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="group relative p-6 md:p-8 rounded-2xl bg-card border border-white/5 flex flex-col items-center justify-center text-center transition-all hover:border-white/20 hover:-translate-y-1 cursor-pointer"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-4 ${item.border} group-hover:${item.hover} transition-all`}>
                  <span className="text-2xl">{item.icon}</span>
                </div>
                <h3 className={`font-bold text-base md:text-lg ${item.color} mb-1`}>{item.label}</h3>
                <p className="text-[10px] text-secondary/70">{item.labelEn}</p>
                <div className="absolute inset-0 bg-gradient-to-t from-white/0 to-black/20 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Search */}
      <section className="mb-16 md:mb-24">
        <div className="container mx-auto px-4 md:px-8 text-right">
          <div className="glass-3d p-1 md:p-1.5 rounded-[24px] border border-white/10 inline-block">
            <input
              type="text"
              placeholder="ابحث عن بطل، جيل، فعالية، دليل، مبنى..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-4 md:px-6 py-3 md:py-4 bg-transparent border-none text-primary text-sm md:text-base font-arabic focus:outline-none placeholder:text-secondary/50"
            />
            <div className="text-[10px] text-secondary/50 mt-2 font-arabic">
              {filteredHeroes.length} نتيجة للأبطال
            </div>
          </div>
        </div>
      </section>

      {/* Featured Heroes */}
      <section className="mb-16 md:mb-24">
        <div className="container mx-auto px-4 md:px-8">
          <div className="flex items-center justify-between mb-8 md:mb-12 text-right">
            <div>
              <h2 className="font-heading font-bold text-3xl md:text-4xl text-primary mb-2">الأبطال المميزون</h2>
              <p className="text-secondary text-sm">أبرز أبطال اللعبة من جميع الأجيال</p>
            </div>
            <Link
              to="/heroes"
              className="text-[11px] font-bold text-gold hover:text-cyan-400 transition-colors flex items-center gap-1"
            >
            عرض الكل <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" /></svg>
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5 md:gap-7">
            {filteredHeroes.map((hero: Hero) => {
              const rarity = RARITIES[hero.rarity]!;
              const troopClass = TROOP_CLASSES[hero.troopClass]!;
              return (
                <Link
                  key={hero.id}
                  to={`/heroes/${hero.slug}`}
                  className="group block"
                >
                  <div className="glass-3d p-4 md:p-6 rounded-[24px] border border-white/5 hover:border-white/20 transition-all hover:-translate-y-1 cursor-pointer">
                    <div className="aspect-square w-full rounded-xl overflow-hidden mb-3 relative">
                      <HeroBadge hero={hero} />
                      <div className="absolute top-2 left-2 flex gap-1">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold ${rarity.color}`}>{rarity.labelAr}</span>
                        <span className="bg-white/10 px-2 py-1 rounded text-[10px] text-white/80 font-bold">Gen {hero.generation}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <h3 className="font-bold text-base md:text-lg text-primary mb-1 group-hover:text-gold transition-colors">
                        {hero.name}
                      </h3>
                      <p className="text-amber-400 text-xs md:text-sm font-medium mb-2">{hero.nameAr}</p>
                      <div className="flex flex-wrap justify-end gap-1.5 text-[10px] md:text-xs">
                        <span className="bg-white/5 px-2 py-1 rounded text-white/60">{troopClass.labelAr}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Generations */}
      <section className="mb-16 md:mb-24">
        <div className="container mx-auto px-4 md:px-8">
          <div className="flex items-center justify-between mb-8 md:mb-12 text-right">
            <div>
              <h2 className="font-heading font-bold text-3xl md:text-4xl text-primary mb-2">الأجيال</h2>
              <p className="text-secondary text-sm">19 جيل من التطور، من البداية إلى المستقبل</p>
            </div>
            <Link
              to="/generations"
              className="text-[11px] font-bold text-gold hover:text-cyan-400 transition-colors flex items-center gap-1"
            >
            عرض الكل <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" /></svg>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURED_GENS.map((genNum) => {
              const gen = GENERATIONS.find((g) => g.number === genNum);
              if (!gen) return null;
              return (
                <Link
                  key={gen.number}
                  to={`/generations/${gen.slug}`}
                  className="group block"
                >
                  <div className="glass-3d p-8 rounded-[24px] border border-white/5 hover:border-gold/50 transition-all hover:-translate-y-1 cursor-pointer relative overflow-hidden">
                    <div className="absolute -top-3 -right-3 w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <span className="text-xs font-bold text-gold">Gen {gen.number}</span>
                    </div>
                    <h3 className="font-heading font-bold text-2xl md:text-3xl text-primary mb-2">{gen.topHeroName}</h3>
                    <p className="text-secondary text-sm md:text-base mb-6 font-arabic leading-relaxed">
                      {gen.description}
                    </p>
                    <div className="flex flex-wrap gap-2 text-[10px] md:text-xs">
                      {gen.topHeroBattleTypes.map((bt: string) => (
                        <span key={bt} className="px-2.5 py-1 rounded bg-white/5 border border-white/10 text-white/60">
                          {bt}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Events */}
      <section className="mb-16 md:mb-24">
        <div className="container mx-auto px-4 md:px-8">
          <div className="flex items-center justify-between mb-8 md:mb-12 text-right">
            <div>
              <h2 className="font-heading font-bold text-3xl md:text-4xl text-primary mb-2">الفعاليات والأنشطة</h2>
              <p className="text-secondary text-sm">جميع فعاليات اللعبة مع الاستراتيجيات والمكافآت</p>
            </div>
            <Link
              to="/events"
              className="text-[11px] font-bold text-gold hover:text-cyan-400 transition-colors flex items-center gap-1"
            >
            عرض الكل <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" /></svg>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {LATEST_EVENTS.map((event) => (
              <div
                key={event.id}
                className="glass-3d p-6 md:p-8 rounded-[24px] border border-white/5 group hover:border-cyan-500/40 transition-all cursor-pointer"
                onClick={() => (window.location.href = `/events/${event.slug}`)}
              >
                <div className="flex items-start justify-between mb-4">
                  <h3 className="font-heading font-bold text-xl md:text-lg text-primary group-hover:text-cyan-400 transition-colors">
                    {event.nameAr}
                  </h3>
                  <span className="text-[10px] font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded">
                    فعالية
                  </span>
                </div>
                <p className="text-secondary/80 text-sm md:text-base font-arabic leading-relaxed mb-6 line-clamp-3">
                  {event.descriptionAr}
                </p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {event.rewardsAr.map((r: string, i: number) => (
                    <span key={i} className="px-2.5 py-1 rounded bg-white/5 text-white/70 border border-white/10 text-[10px] md:text-xs">
                      {r}
                    </span>
                  ))}
                </div>
                <div className="text-[10px] md:text-xs text-secondary/60 font-arabic">
                  مرتبطة بأجيال: {event.relatedGenerations.map((g: number) => `Gen ${g}`).join('، ')}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Updates */}
      <section className="mb-16 md:mb-24">
        <div className="container mx-auto px-4 md:px-8 text-right">
          <h2 className="font-heading font-bold text-3xl md:text-4xl text-primary mb-10">آخر التحديثات</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="glass-3d p-6 md:p-8 rounded-[24px] border border-white/5">
              <div className="text-cyan-400 text-xs font-bold mb-3">بطل جديد</div>
              <h3 className="font-bold text-xl md:text-2xl text-primary mb-2">أورورا (Aurora)</h3>
              <p className="text-secondary text-sm font-arabic mb-4">الجيل 19 — strongest in exploration, field march, rally lead, garrison lead.</p>
              <Link to="/generations/gen-19" className="text-[11px] font-bold text-gold hover:text-white transition-colors">اقرأ المزيد →</Link>
            </div>
            <div className="glass-3d p-6 md:p-8 rounded-[24px] border border-white/5">
              <div className="text-amber-400 text-xs font-bold mb-3">فعالية جارية</div>
              <h3 className="font-bold text-xl md:text-2xl text-primary mb-2">صيد الدب (Bear Trap)</h3>
              <p className="text-secondary text-sm font-arabic mb-4">حدث تحالفي يستمر 30 دقيقة مع مكافآت العتاد ونقاط التحالف.</p>
              <Link to="/events/bear-trap" className="text-[11px] font-bold text-gold hover:text-white transition-colors">اقرأ المزيد →</Link>
            </div>
            <div className="glass-3d p-6 md:p-8 rounded-[24px] border border-white/5">
              <div className="text-emerald-400 text-xs font-bold mb-3">دليل جديد</div>
              <h3 className="font-bold text-xl md:text-2xl text-primary mb-2">أفضل تشكيلات الميدان</h3>
              <p className="text-secondary text-sm font-arabic mb-4">تشكيلة جيرونيمو + مولي + زينمان للمسيرة الميدانية (تقييم 97).</p>
              <Link to="/heroes" className="text-[11px] font-bold text-gold hover:text-white transition-colors">اقرأ المزيد →</Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
