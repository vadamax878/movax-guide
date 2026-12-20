import { Link } from 'react-router-dom';
import { Calendar, ChevronLeft, ChevronRight, Crown, Users } from 'lucide-react';
import { Generation } from '../../types';
import { HERO_BY_SLUG, HEROES } from '../../data/heroes';
import { HERO_PORTRAITS } from '../../data/imageMap';
import GameImage from '../ui/GameImage';
import ActionBadge from '../ui/ActionBadge';
import { BATTLE_TYPES } from '../../constants';
import { useLang } from '../../i18n';

interface GenerationCardProps {
  gen: Generation;
  isLatest?: boolean;
}

export default function GenerationCard({ gen, isLatest = false }: GenerationCardProps) {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const Arrow = ar ? ChevronLeft : ChevronRight;
  const topHero = HEROES.find((h) => h.name === gen.topHeroName) ?? HERO_BY_SLUG.get(gen.strongestFirst[0] ?? '');

  return (
    <Link to={`/generations/gen-${gen.number}`} className="group block h-full">
      <article
        className={`relative h-full overflow-hidden rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-1 ${
          isLatest ? 'arctic-panel-gold' : 'arctic-panel arctic-panel-interactive'
        }`}
      >
        <div className="space-y-4">
          {/* Header Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className={`inline-flex items-center justify-center whitespace-nowrap rounded-xl px-2.5 py-1 font-heading font-extrabold text-base tabular-nums ${
                  isLatest
                    ? 'bg-gradient-to-l from-[#B8934A] to-[#EED9A3] text-[#080E18]'
                    : 'bg-[#55C8D9]/15 border border-[#55C8D9]/30 text-[#9AE6F2]'
                }`}
              >
                {ar ? `الجيل ${gen.number}` : `Gen ${gen.number}`}
              </span>
              {isLatest && (
                <ActionBadge tone="gold" className="text-[10px] px-2 py-0">
                  {ar ? 'الأحدث' : 'Latest'}
                </ActionBadge>
              )}
            </div>
            <ActionBadge tone="slate" className="tabular-nums text-[10.5px] shrink-0">
              <Users className="w-3 h-3 text-[#55C8D9]" />
              {ar ? `${gen.heroes.length} أبطال` : `${gen.heroes.length}`}
            </ActionBadge>
          </div>

          {/* Unlock Day */}
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#EED9A3] tabular-nums">
              <Calendar className="w-3.5 h-3.5 text-[#D6AE63]" />
              {ar ? `اليوم ${gen.unlockDay} من ولاية الحرب` : `State Day ${gen.unlockDay}`}
            </p>
            <p className="mt-1.5 text-xs leading-5 text-[#8195B0] line-clamp-2">{gen.description}</p>
          </div>

          {/* Top Hero */}
          <div className="flex items-center gap-3 rounded-xl bg-[#070C16]/75 border border-white/[0.06] p-2.5">
            <div className="w-11 h-11 rounded-lg overflow-hidden border border-white/10 bg-[#0D1626] shrink-0">
              {topHero && (
                <GameImage
                  src={HERO_PORTRAITS[topHero.slug]}
                  alt={topHero.name}
                  className="w-full h-full object-cover object-top"
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#D6AE63]">
                <Crown className="w-2.5 h-2.5" />
                {ar ? 'أبرز بطل' : 'Top Hero'}
              </p>
              <p className="text-sm font-bold text-[#F2F6FB] truncate">
                {ar ? gen.topHeroNameAr : gen.topHeroName}
              </p>
            </div>
          </div>

          {/* Battle type dominance badges */}
          {gen.topHeroBattleTypes.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {gen.topHeroBattleTypes.slice(0, 3).map((bt) => (
                <ActionBadge key={bt} tone="cyan" className="text-[10px] px-2 py-0">
                  {ar ? (BATTLE_TYPES[bt]?.labelAr ?? bt) : (BATTLE_TYPES[bt]?.label ?? bt)}
                </ActionBadge>
              ))}
            </div>
          )}
        </div>

        {/* Footer roster chips */}
        <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1 min-w-0">
            {gen.strongestFirst.slice(0, 3).map((id) => {
              const hero = HERO_BY_SLUG.get(id);
              return (
                <span key={id} className="text-[10.5px] font-medium text-[#93A5BD] bg-white/[0.04] rounded-md px-1.5 py-0.5 truncate max-w-[90px]">
                  {hero ? (ar ? hero.nameAr : hero.name) : id}
                </span>
              );
            })}
          </div>
          <Arrow className="w-4 h-4 text-[#55C8D9] shrink-0 transition-transform group-hover:translate-x-[-2px] ltr:group-hover:translate-x-[2px]" />
        </div>
      </article>
    </Link>
  );
}
