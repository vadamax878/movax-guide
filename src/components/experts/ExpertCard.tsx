import { Link } from 'react-router-dom';
import { Expert, SPECIALTY_LABELS } from '../../data/experts';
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
      className="glass-3d p-6 md:p-8 rounded-[24px] border border-white/5 hover:border-amber-500/30 transition-all hover:-translate-y-1 cursor-pointer group"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-heading font-bold text-xl md:text-2xl text-white group-hover:text-amber-400 transition-colors">
            {ar ? expert.nameAr : expert.name}
          </h3>
          <p className="text-amber-400 text-xs md:text-sm font-medium mb-1">{ar ? expert.titleAr : expert.title}</p>
        </div>
        <span className="text-xs font-bold text-white/60 bg-white/5 border border-white/10 px-2 py-1 rounded">
          {ar ? expert.generationFocus.length + ' أجيال' : expert.generationFocus.length + ' Gens'}
        </span>
      </div>
      <p className="text-white/60 text-sm font-arabic leading-relaxed mb-4 line-clamp-3">
        {ar ? expert.descriptionAr : expert.description}
      </p>
      <div className="flex flex-wrap gap-1.5 mb-4">
        {expert.specialties.map((s) => {
          const label = SPECIALTY_LABELS[s];
          return (
            <span key={s} className={`px-2.5 py-1 rounded text-[10px] font-bold border ${label.color ? label.color : 'border-white/10'}`}>
              {ar ? label.labelAr : label.label}
            </span>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-1.5 mb-4">
        {expert.recommendedHeroes.slice(0, 3).map((h) => (
          <span key={h} className="px-2 py-1 rounded bg-white/5 text-white/70 border border-white/10 text-[10px] font-medium capitalize">
            {h}
          </span>
        ))}
      </div>
      <div className="text-xs text-white/40 border-t border-white/5 pt-3 font-arabic">
        {ar ? 'نصائح: ' + expert.tipsAr.slice(0, 2).join(' • ') : 'Tips: ' + expert.tips.slice(0, 2).join(' • ')}
      </div>
    </Link>
  );
}
