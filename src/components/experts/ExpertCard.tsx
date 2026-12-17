import { Link } from 'react-router-dom';
import { Expert } from '../../types';
import GameImage from '../ui/GameImage';
import { useLang } from '../../i18n';

interface ExpertCardProps {
  expert: Expert;
}

export default function ExpertCard({ expert }: ExpertCardProps) {
  const { lang } = useLang();
  const ar = lang === 'ar';

  return (
    <Link
      to={`/experts/${expert.slug}`}
      className="group block"
    >
      <div className="glass-3d p-4 md:p-6 rounded-[24px] border border-white/5 hover:border-amber-500/30 transition-all hover:-translate-y-1 cursor-pointer">
        <div className="aspect-square w-full rounded-xl overflow-hidden mb-3 relative">
          <GameImage src={expert.image} alt={expert.name} className="absolute inset-0 w-full h-full object-cover object-top" />
          <div className="absolute top-2 end-2 flex gap-1 z-10">
            <span className="px-2 py-1 rounded text-[10px] font-bold text-amber-400 border border-amber-400/20">
              Gen {expert.generation}
            </span>
          </div>
        </div>
        <div className="text-start">
          <h3 className="font-bold text-base md:text-lg text-white mb-1 group-hover:text-amber-400 transition-colors">
            {ar ? expert.nameAr : expert.name}
          </h3>
          <p className="text-[#7FB0BE] text-xs md:text-sm font-medium mb-2" dir="ltr">{ar ? expert.specialtyAr : expert.specialty}</p>
          <div className="flex flex-wrap gap-1.5 text-[10px] md:text-xs">
            <span className="bg-white/5 px-2 py-1 rounded text-white/60">
              {ar ? `اليوم ${expert.unlockDay}` : `Day ${expert.unlockDay}`}
            </span>
            <span className="bg-white/5 px-2 py-1 rounded text-white/60">
              {ar ? expert.f2pRank <= 3 ? 'أولوية عالية' : expert.f2pRank <= 6 ? 'أولوية متوسطة' : 'أولوية منخفضة' : expert.f2pRank <= 3 ? 'High Priority' : expert.f2pRank <= 6 ? 'Medium Priority' : 'Low Priority'}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
