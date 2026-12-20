import { Link } from 'react-router-dom';
import { Calendar, GraduationCap, Sparkles } from 'lucide-react';
import { Expert } from '../../types';
import GameImage from '../ui/GameImage';
import ActionBadge, { type BadgeTone } from '../ui/ActionBadge';
import { useLang } from '../../i18n';

interface ExpertCardProps {
  expert: Expert;
}

function priorityMeta(rank: number, ar: boolean): { label: string; tone: BadgeTone } {
  if (rank <= 3) return { label: ar ? 'أولوية عالية' : 'High Priority', tone: 'gold' };
  if (rank <= 6) return { label: ar ? 'أولوية متوسطة' : 'Medium Priority', tone: 'cyan' };
  return { label: ar ? 'أولوية منخفضة' : 'Low Priority', tone: 'slate' };
}

export default function ExpertCard({ expert }: ExpertCardProps) {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const prio = priorityMeta(expert.f2pRank, ar);

  return (
    <Link to={`/experts/${expert.slug}`} className="group block h-full">
      <article className="arctic-panel arctic-panel-interactive relative h-full overflow-hidden rounded-2xl p-4 flex flex-col gap-3 hover:border-[#55C8D9]/45 transition-all duration-200 hover:-translate-y-1">
        {/* Clean Specialist Portrait (no overlaid badges covering artwork) */}
        <div className="aspect-square w-full rounded-xl overflow-hidden bg-[#080E18] border border-white/[0.08] p-1.5 flex items-center justify-center relative">
          <GameImage
            src={expert.image}
            alt={expert.name}
            className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </div>

        <div className="flex-1 flex flex-col justify-between gap-2.5 text-start">
          <div>
            <div className="flex items-center justify-between gap-2 mb-0.5">
              <h3 className="font-heading font-bold text-base text-[#F2F6FB] group-hover:text-[#9AE6F2] transition-colors truncate">
                {ar ? expert.nameAr : expert.name}
              </h3>
              <span className="text-[10.5px] font-bold text-[#EED9A3] bg-[#D6AE63]/12 border border-[#D6AE63]/30 rounded-md px-1.5 py-0.5 tabular-nums shrink-0">
                {ar ? `ج${expert.generation}` : `G${expert.generation}`}
              </span>
            </div>
            <p className="text-[11px] text-[#7A8FA9] truncate" dir="ltr">
              {ar ? expert.title : expert.titleAr}
            </p>
            <p className="mt-1 inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#55C8D9]">
              <GraduationCap className="w-3 h-3 shrink-0" />
              <span className="truncate">{ar ? expert.specialtyAr : expert.specialty}</span>
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t border-white/[0.06]">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <ActionBadge tone={prio.tone} className="text-[10px] px-2 py-0">
                {prio.label}
              </ActionBadge>
              <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#93A5BD] tabular-nums">
                <Calendar className="w-3 h-3 text-[#55C8D9]" />
                {ar ? `اليوم ${expert.unlockDay}` : `Day ${expert.unlockDay}`}
              </span>
            </div>
            <p className="inline-flex items-center gap-1 text-[10.5px] text-[#8195B0] tabular-nums">
              <Sparkles className="w-3 h-3 text-[#D6AE63]" />
              {ar
                ? `${expert.totalSigilsTo100.toLocaleString()} سيغيل إلى 100`
                : `${expert.totalSigilsTo100.toLocaleString()} sigils to 100`}
            </p>
          </div>
        </div>
      </article>
    </Link>
  );
}
