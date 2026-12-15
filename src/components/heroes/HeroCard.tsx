import { Link } from 'react-router-dom';
import { Hero } from '../../types';
import { RARITIES, TROOP_CLASSES } from '../../constants';
import HeroBadge from './HeroBadge';
import GameImage from '../ui/GameImage';
import { HERO_PORTRAITS } from '../../data/imageMap';
import { useLang } from '../../i18n';

interface HeroCardProps {
  hero: Hero;
}

export default function HeroCard({ hero }: HeroCardProps) {
  const { lang } = useLang();
  const ar = lang === 'ar';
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
          <HeroBadge hero={hero} />
          <GameImage src={HERO_PORTRAITS[hero.slug]} alt={hero.name} className="absolute inset-0 w-full h-full object-cover object-top" />
          <div className="absolute top-2 end-2 flex gap-1 z-10">
            <span className={`px-2 py-1 rounded text-[10px] font-bold ${rarity.color}`}>{ar ? rarity.labelAr : rarity.label}</span>
            <span className="bg-white/10 px-2 py-1 rounded text-[10px] text-white/80 font-bold">{ar ? `جيل ${gen}` : `Gen ${gen}`}</span>
          </div>
        </div>
        <div className="text-start">
          <h3 className="font-bold text-base md:text-lg text-white mb-1 group-hover:text-amber-400 transition-colors">
            {ar ? hero.nameAr : hero.name}
          </h3>
          <p className="text-amber-400 text-xs md:text-sm font-medium mb-2" dir="ltr">{ar ? hero.name : hero.nameAr}</p>
          <div className="flex flex-wrap gap-1.5 text-[10px] md:text-xs">
            <span className="bg-white/5 px-2 py-1 rounded text-white/60">{ar ? troopClass.labelAr : troopClass.label}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
