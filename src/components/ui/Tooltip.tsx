import { useState, type ReactNode } from 'react';

interface TooltipProps {
  content: string;
  children: ReactNode;
  side?: 'top' | 'bottom' | 'inline-end';
}

export default function Tooltip({ content, children, side = 'top' }: TooltipProps) {
  const [open, setOpen] = useState(false);

  const posClasses =
    side === 'bottom'
      ? 'top-full mt-2 left-1/2 -translate-x-1/2'
      : side === 'inline-end'
        ? 'top-1/2 -translate-y-1/2 start-full ms-2.5'
        : 'bottom-full mb-2 left-1/2 -translate-x-1/2';

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      {open && (
        <span
          role="tooltip"
          className={`pointer-events-none absolute z-50 ${posClasses} max-w-[220px] w-max rounded-lg bg-[#0B1220] border border-[#55C8D9]/30 px-2.5 py-1.5 text-[11px] font-medium leading-4 text-[#DCE8F5] shadow-xl`}
        >
          {content}
        </span>
      )}
    </span>
  );
}
