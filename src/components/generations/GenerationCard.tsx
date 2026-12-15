import { Link } from 'react-router-dom';
import { Generation } from '../../types';
import { HERO_BY_SLUG, HEROES } from '../../data/heroes';
import { HERO_PORTRAITS } from '../../data/imageMap';
import GameImage from '../ui/GameImage';
import { BATTLE_TYPES } from '../../constants';
import { useLang } from '../../i18n';

interface GenerationCardProps {
  gen: Generation;
}

export default function GenerationCard({ gen }: GenerationCardProps) {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const topHero = HEROES.find((h) => h.name === gen.topHeroName) ?? HERO_BY_SLUG.get(gen.strongestFirst[0] ?? '');
  return (
    <Link
      to={`/generations/gen-${gen.number}`}
      className="group block"
    >
      <div className="glass-3d p-6 md:p-10 rounded-[24px] border border-white/5 hover:border-amber-500/30 transition-all hover:-translate-y-1 cursor-pointer">
        <div className="flex items-start justify-between mb-4">
          <div className="gold-bg text-black px-3 py-1 rounded-xl font-heading font-bold text-xl md:text-2xl">
            {ar ? `الجيل ${gen.number}` : `Gen ${gen.number}`}
          </div>
          <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-2 py-1 rounded">
            {ar ? `${gen.heroes.length} أبطال` : `${gen.heroes.length} heroes`}
          </span>
        </div>
        <h3 className="font-bold text-xl md:text-2xl text-white mb-2 group-hover:text-amber-400 transition-colors">
          {ar ? `اليوم ${gen.unlockDay} من ولاية الحرب` : `Day ${gen.unlockDay} of the state timeline`}
        </h3>
        <p className="text-white/50 text-sm font-arabic leading-relaxed mb-4 line-clamp-2">
          {gen.description}
        </p>
        <div className="mb-3">
          <p className="text-[10px] font-bold text-white/40 uppercase tracking-wider mb-1.5">
            {ar ? 'أقوى بطل' : 'Top hero'}:{' '}
            {topHero && <GameImage src={HERO_PORTRAITS[topHero.slug]} alt={topHero.name} className="inline-block w-8 h-8 rounded-md object-cover object-top align-middle me-2 bg-white/5" />}
            <span className="text-amber-400 normal-case">{ar ? gen.topHeroNameAr : gen.topHeroName}</span>
          </p>
          <div className="flex flex-wrap gap-1.5 text-[10px] md:text-xs">
            {gen.topHeroBattleTypes.slice(0, 4).map((bt) => (
              <span key={bt} className="bg-white/5 px-2 py-1 rounded text-white/60 border border-white/10">
                {ar ? (BATTLE_TYPES[bt]?.labelAr ?? bt) : (BATTLE_TYPES[bt]?.label ?? bt)}
              </span>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-[10px] md:text-xs">
          {gen.strongestFirst.slice(0, 3).map((id) => {
            const hero = HERO_BY_SLUG.get(id);
            return (
              <span key={id} className="bg-white/5 px-2 py-1 rounded text-white/60 border border-white/10">
                {hero ? (ar ? hero.nameAr : hero.name) : id}
              </span>
            );
          })}
        </div>
      </div>
    </Link>
  );
}
