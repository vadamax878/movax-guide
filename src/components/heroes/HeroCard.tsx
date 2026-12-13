import { Link } from 'react-router-dom';
import { Hero } from '../../types';
import { RARITIES, TROOP_CLASSES } from '../../constants';

interface HeroCardProps {
  hero: Hero;
}

export default function HeroCard({ hero }: HeroCardProps) {
  const rarity = RARITIES[hero.rarity]!;
  const troopClass = TROOP_CLASSES[hero.troopClass]!;
  const gen = hero.generation;

  return (
    <Link
      to={`/heroes/${hero.slug}`}
      className="group block"
    >
      <div className="glass-3d p-4 md:p-6 rounded-[24px] border border-white/5 hover:border-amber-500/30 transition-all hover:-translate-y-1 cursor-pointer">
        <div className="aspect-square w-full rounded-xl overflow-hidden mb-3 relative">
          <img
            src={hero.image ?? '/images/heroes/placeholder.svg'}
            alt={hero.name}
            className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
            loading="lazy"
          />
          <div className="absolute top-2 left-2 flex gap-1">
            <span className={`px-2 py-1 rounded text-[10px] font-bold ${rarity.color}`}>{rarity.labelAr}</span>
            <span className="bg-white/10 px-2 py-1 rounded text-[10px] text-white/80 font-bold">Gen {gen}</span>
          </div>
        </div>
        <div className="text-right">
          <h3 className="font-bold text-base md:text-lg text-white mb-1 group-hover:text-amber-400 transition-colors">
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
}
