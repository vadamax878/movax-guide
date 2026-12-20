import type { ReactNode } from 'react';

export type ArcticCardVariant = 'default' | 'gold' | 'cyan' | 'subtle';

interface ArcticCardProps {
  children: ReactNode;
  variant?: ArcticCardVariant;
  interactive?: boolean;
  hudCorners?: boolean;
  className?: string;
}

const VARIANT_CLASSES: Record<ArcticCardVariant, string> = {
  default: 'arctic-panel',
  gold: 'arctic-panel-gold',
  cyan: 'arctic-panel-cyan',
  subtle: 'bg-[#0B1322]/75 border border-white/[0.06]',
};

export default function ArcticCard({
  children,
  variant = 'default',
  interactive = false,
  hudCorners = false,
  className = '',
}: ArcticCardProps) {
  return (
    <div
      className={`rounded-2xl ${VARIANT_CLASSES[variant]} ${interactive ? 'arctic-panel-interactive' : ''} ${hudCorners ? 'arctic-hud-corner' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
