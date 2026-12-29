import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLang } from '../../i18n';

interface SectionHeadingProps {
  kicker?: string;
  title: string;
  subtitle?: string;
  actionTo?: string;
  actionLabel?: string;
  trailing?: ReactNode;
  className?: string;
}

export default function SectionHeading({
  kicker,
  title,
  subtitle,
  actionTo,
  actionLabel,
  trailing,
  className = '',
}: SectionHeadingProps) {
  const { lang } = useLang();
  const Arrow = lang === 'ar' ? ChevronLeft : ChevronRight;

  return (
    <div className={`flex flex-wrap items-end justify-between gap-4 mb-8 ${className}`}>
      <div className="min-w-0">
        {kicker && (
          <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#9898A2] mb-3">
            {kicker}
          </p>
        )}
        <h2 className="font-heading font-extrabold text-lg md:text-2xl text-[#F2F1ED] tracking-tight">
          {title}
        </h2>
        {subtitle && <p className="mt-2 text-xs md:text-sm text-[#7A8FA9]">{subtitle}</p>}
      </div>
      {trailing ? (
        trailing
      ) : actionTo && actionLabel ? (
        <Link
          to={actionTo}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9898A2] hover:text-[#C8D5E6] hover:underline transition-colors shrink-0"
        >
          <span>{actionLabel}</span>
          <Arrow className="w-3.5 h-3.5" />
        </Link>
      ) : null}
    </div>
  );
}