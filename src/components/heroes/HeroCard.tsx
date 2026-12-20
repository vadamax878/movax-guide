import { Link } from 'react-router-dom';
import { Crosshair, Shield, Zap } from 'lucide-react';
import { Hero, Rarity, TroopClass } from '../../types';
import { RARITIES, TROOP_CLASSES } from '../../constants';
import GameImage from '../ui/GameImage';
import ActionBadge, { type BadgeTone } from '../ui/ActionBadge';
import { HERO_PORTRAITS } from '../../data/imageMap';
import { useLang } from '../../i18n';

interface HeroCardProps {
  hero: Hero;
}

const RARITY_STYLES: Record<Rarity, { border: string; glow: string; tone: BadgeTone; strip: string }> = {
  mythic: {
    border: 'hover:border-[#D6AE63]/55',
    glow: 'hover:shadow-[0_20px_42px_-20px_rgba(214,174,99,0.4)]',
    tone: 'gold',
    strip: 'from-[#EED9A3] via-[#D6AE63] to-[#B8934A]',
  },
  epic: {
    border: 'hover:border-violet-400/50',
    glow: 'hover:shadow-[0_20px_42px_-20px_rgba(167,139,250,0.35)]',
    tone: 'violet',
    strip: 'from-violet-300 to-violet-600',
  },
  rare: {
    border: 'hover:border-sky-400/45',
    glow: 'hover:shadow-[0_20px_42px_-20px_rgba(56,189,248,0.3)]',
    tone: 'sky',
    strip: 'from-sky-300 to-sky-600',
  },
};

const CLASS_META: Record<TroopClass, { Icon: typeof Shield; tone: BadgeTone }> = {
  infantry: { Icon: Shield, tone: 'sky' },
  lancer: { Icon: Zap, tone: 'emerald' },
  marksman: { Icon: Crosshair, tone: 'amber' },
};

export default function HeroCard({ hero }: HeroCardProps) {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const rarity = RARITIES[hero.rarity]!;
  const troopClass = TROOP_CLASSES[hero.troopClass]!;
  const rStyle = RARITY_STYLES[hero.rarity];
  const { Icon: ClassIcon, tone: classTone } = CLASS_META[hero.troopClass];

  const topRating = hero.ratings.length
    ? hero.ratings.reduce((best, r) => (r.score > best.score ? r : best), hero.ratings[0]!)
    : null;

  return (
    <Link
      to={`/heroes/${hero.slug}`}
      className="group block h-full"
    >
      <article
        className={`arctic-panel relative h-full overflow-hidden rounded-2xl p-3.5 md:p-4 flex flex-col gap-3 transition-all duration-200 hover:-translate-y-1 ${rStyle.border} ${rStyle.glow}`}
      >
        {/* Portrait frame (clean image, no overlapping text/badges obscuring faces) */}
        <div className="aspect-square w-full rounded-xl overflow-hidden bg-[#080E18] border border-white/[0.08] relative">
          <GameImage
            src={HERO_PORTRAITS[hero.slug]}
            alt={hero.name}
            className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
          />
        </div>

        {/* Metadata */}
        <div className="flex-1 flex flex-col justify-between gap-2.5 text-start">
          <div>
            <div className="flex items-center justify-between gap-2 mb-0.5">
              <h3 className="font-heading font-bold text-[15px] md:text-base text-[#F2F6FB] group-hover:text-[#EED9A3] transition-colors truncate">
                {ar ? hero.nameAr : hero.name}
              </h3>
              <span className="text-[10.5px] font-bold text-[#55C8D9] bg-[#55C8D9]/10 border border-[#55C8D9]/25 rounded-md px-1.5 py-0.5 tabular-nums shrink-0">
                {ar ? `ج${hero.generation}` : `G${hero.generation}`}
              </span>
            </div>
            <p className="text-[11px] text-[#7A8FA9] truncate" dir="ltr">
              {ar ? hero.name : hero.nameAr}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex flex-wrap items-center gap-1">
              <ActionBadge tone={classTone} className="px-2 py-0 text-[10px]">
                <ClassIcon className="w-2.5 h-2.5" />
                {ar ? troopClass.labelAr : troopClass.label}
              </ActionBadge>
              <ActionBadge tone={rStyle.tone} className="px-2 py-0 text-[10px]">
                {ar ? rarity.labelAr : rarity.label}
              </ActionBadge>
            </div>
            {topRating && (
              <span
                className="text-[10.5px] font-bold text-[#EED9A3] tabular-nums"
                title={ar ? 'أعلى تقييم مسجّل' : 'Highest recorded rating'}
              >
                {topRating.score}
              </span>
            )}
          </div>
        </div>

        {/* Subtle bottom rarity accent line */}
        <span
          className={`absolute bottom-0 inset-x-0 h-[2px] bg-gradient-to-l ${rStyle.strip} opacity-70`}
          aria-hidden
        />
      </article>
    </Link>
  );
}
