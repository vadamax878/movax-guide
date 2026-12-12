import { useState, useMemo } from 'react';
import { HEROES } from '../data/heroes';
import { GENERATIONS } from '../data/generations';
import { RARITIES, TROOP_CLASSES } from '../constants';
import { TroopClass, Rarity, GenerationNumber, Hero } from '../types';
import HeroCard from '../components/heroes/HeroCard';
import Layout from '../components/layout/Layout';

const ALL_GENS: GenerationNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
const ALL_CLASSES: TroopClass[] = ['infantry', 'lancer', 'marksman'];
const ALL_RARITIES: Rarity[] = ['rare', 'epic', 'mythic'];

export default function HeroesIndex() {
  const [genFilter, setGenFilter] = useState<GenerationNumber | 'all'>('all');
  const [classFilter, setClassFilter] = useState<TroopClass | 'all'>('all');
  const [rarityFilter, setRarityFilter] = useState<Rarity | 'all'>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo((): Hero[] => {
    return HEROES.filter((h: Hero) => {
      if (genFilter !== 'all' && h.generation !== genFilter) return false;
      if (classFilter !== 'all' && h.troopClass !== classFilter) return false;
      if (rarityFilter !== 'all' && h.rarity !== rarityFilter) return false;
      if (search) {
        const q = search.trim().toLocaleLowerCase('ar');
        return (
          h.name.toLocaleLowerCase('ar').includes(q) ||
          h.nameAr.toLocaleLowerCase('ar').includes(q)
        );
      }
      return true;
    });
  }, [genFilter, classFilter, rarityFilter, search]);

  return (
    <Layout>
      <div className="mb-8">
          <h1 className="font-heading font-bold text-3xl md:text-4xl gold-text mb-2 tracking-tight">
            الأبطال ({filtered.length} من {HEROES.length})
          </h1>
          <p className="text-white/50 text-sm font-arabic">
            استعرض جميع {HEROES.length} بطلاً من Generation 1 إلى Generation 19. استخدم الفلاتر أدناه لتضييق النتائج.
          </p>
        </div>

        <div className="glass-3d p-6 md:p-10 rounded-[24px] mb-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">تصفية حسب الجيل</label>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setGenFilter('all')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                    genFilter === 'all'
                      ? 'gold-bg text-black'
                      : 'border border-white/10 bg-white/5 text-white/60 hover:text-white hover:border-white/30'
                  }`}
                >
                  الجميع
                </button>
                {ALL_GENS.map((g: GenerationNumber) => {
                  const gData = GENERATIONS.find((x) => x.number === g);
                  return (
                    <button
                      key={g}
                      onClick={() => setGenFilter(g)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                        genFilter === g
                          ? 'gold-bg text-black'
                          : 'border border-white/10 bg-white/5 text-white/60 hover:text-white hover:border-white/30'
                      }`}
                    >
                      Gen {g}{gData ? ` (${gData.heroes.length})` : ''}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">الفئة</label>
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => setClassFilter('all')}
                  className={`text-left px-3 py-1.5 rounded text-xs font-bold transition-all ${
                    classFilter === 'all'
                      ? 'gold-bg text-black'
                      : 'bg-white/5 text-white/60 hover:text-white'
                  }`}
                >
                  جميع الفئات
                </button>
                {ALL_CLASSES.map((c: TroopClass) => (
                  <button
                    key={c}
                    onClick={() => setClassFilter(c)}
                    className={`text-left px-3 py-1.5 rounded text-xs font-bold transition-all ${
                      classFilter === c
                        ? 'gold-bg text-black'
                        : 'bg-white/5 text-white/60 hover:text-white'
                    }`}
                  >
                    {TROOP_CLASSES[c].labelAr}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">الندرة</label>
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => setRarityFilter('all')}
                  className={`text-left px-3 py-1.5 rounded text-xs font-bold transition-all ${
                    rarityFilter === 'all'
                      ? 'gold-bg text-black'
                      : 'bg-white/5 text-white/60 hover:text-white'
                  }`}
                >
                  جميع النُدَر
                </button>
                {ALL_RARITIES.map((r: Rarity) => (
                  <button
                    key={r}
                    onClick={() => setRarityFilter(r)}
                    className={`text-left px-3 py-1.5 rounded text-xs font-bold transition-all ${
                      rarityFilter === r
                        ? 'gold-bg text-black'
                        : 'bg-white/5 text-white/60 hover:text-white'
                    }`}
                  >
                    <span className={`mr-2 ${RARITIES[r].color}`}>{RARITIES[r].labelAr}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2 flex flex-col justify-end">
              <label className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">بحث</label>
              <input
                type="text"
                placeholder="ابحث باسم البطل (إنجليزي أو عربي)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full px-3 py-2 rounded bg-black/40 border border-white/5 text-white focus:outline-none focus:border-amber-500 text-sm font-arabic"
              />
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="glass-3d p-16 rounded-[24px] text-center border border-white/5">
            <p className="text-white/50 text-lg font-arabic">لا توجد نتائج تطابق معايير التصفية المختارة.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5 md:gap-7">
            {filtered.map((hero: Hero) => (
              <HeroCard key={hero.id} hero={hero} />
            ))}
          </div>
        )}
      </Layout>
  );
}
