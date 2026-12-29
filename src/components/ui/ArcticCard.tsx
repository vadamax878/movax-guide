import type { ReactNode } from 'react';

export type ArcticCardVariant = 'default' | 'gold' | 'muted' | 'subtle' | 'cyan' | 'lux-gold' | 'lux-dark';

const VARIANT_CLASSES: Record<ArcticCardVariant, string> = {
  default: 'lux-panel',
  gold: 'lux-panel-gold',
  muted: 'lux-panel-muted',
  subtle: 'bg-[#0B1322]/75 border border-white/[0.06]',
  cyan: 'lux-panel-gold',
  'lux-gold': 'lux-panel-gold',
  'lux-dark': 'lux-panel',
};

export default function ArcticCard({
  children,
  variant = 'default',
  interactive = false,
  hudCorners: _hudCorners = false,
  className = '',
}: ArcticCardProps) {
  return (
    <div
      className={`rounded-2xl ${VARIANT_CLASSES[variant]} ${interactive ? 'arctic-panel-interactive lux-panel-interactive' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

interface ArcticCardProps {
  children: ReactNode;
  variant?: ArcticCardVariant;
  interactive?: boolean;
  hudCorners?: boolean;
  className?: string;
}