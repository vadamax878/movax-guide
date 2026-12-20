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
    <div className={`flex flex-wrap items-end justify-between gap-3 mb-4 ${className}`}>
      <div className="min-w-0">
        {kicker && (
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#55C8D9] mb-1">
            {kicker}
          </p>
        )}
        <h2 className="font-heading font-bold text-lg md:text-xl text-[#F2F6FB] tracking-tight">
          {title}
        </h2>
        {subtitle && <p className="mt-0.5 text-xs text-[#7A8FA9]">{subtitle}</p>}
      </div>
      {trailing ? (
        trailing
      ) : actionTo && actionLabel ? (
        <Link
          to={actionTo}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#55C8D9] hover:text-[#9AE6F2] transition-colors shrink-0"
        >
          <span>{actionLabel}</span>
          <Arrow className="w-3.5 h-3.5" />
        </Link>
      ) : null}
    </div>
  );
}
