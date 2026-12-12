import { Link } from 'react-router-dom';
import { Generation } from '../../types';

interface GenerationCardProps {
  gen: Generation;
}

export default function GenerationCard({ gen }: GenerationCardProps) {
  return (
    <Link
      to={`/generations/gen-${gen.number}`}
      className="group block"
    >
      <div className="glass-3d p-6 md:p-10 rounded-[24px] border border-white/5 hover:border-amber-500/30 transition-all hover:-translate-y-1 cursor-pointer">
        <div className="flex items-start justify-between mb-4">
          <div className="gold-bg text-black px-3 py-1 rounded-xl font-heading font-bold text-xl md:text-2xl">
            Gen {gen.number}
          </div>
          <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-2 py-1 rounded">
            {gen.heroes.length} أبطال
          </span>
        </div>
        <h3 className="font-bold text-xl md:text-2xl text-white mb-2 group-hover:text-amber-400 transition-colors">
          اليوم {gen.unlockDay} من ولاية الحرب
        </h3>
        <p className="text-white/50 text-sm font-arabic leading-relaxed mb-4 line-clamp-2">
          {gen.description}
        </p>
        <div className="flex flex-wrap gap-2 text-[10px] md:text-xs">
          {gen.strongestFirst.slice(0, 3).map((id) => {
            // אין להם import של הירו כאן, נציג רק מזהה מקוצר
            return (
              <span key={id} className="bg-white/5 px-2 py-1 rounded text-white/60 border border-white/10">
                {id}
              </span>
            );
          })}
        </div>
      </div>
    </Link>
  );
}
