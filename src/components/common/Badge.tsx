import React from 'react';
import { cn } from '../../utils/format';

type BadgeVariant = 'default' | 'terracotta' | 'sage' | 'plum' | 'marigold' | 'outline';

const VARIANTS: Record<BadgeVariant, string> = {
  default: 'bg-sand text-ink',
  terracotta: 'bg-terracotta-light text-terracotta-dark',
  sage: 'bg-sage-light text-sage-dark',
  plum: 'bg-plum-light text-plum',
  marigold: 'bg-marigold-light text-ink',
  outline: 'border border-border-strong bg-surface text-ink-muted',
};

export function Badge({
  children,
  variant = 'default',
  className,
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide',
        VARIANTS[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
