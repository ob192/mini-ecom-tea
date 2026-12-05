'use client';

import * as React from 'react';
import { Check } from 'lucide-react';

import { cn } from '@/lib/utils';

/*
  WeightChip — one weight tier of a product.

  The set is a radio group, not a row of toggles: exactly one tier is always
  chosen. The parent owns the selection and this renders a button with
  `aria-pressed` (S9); the chosen chip shows a fill, a check and a heavier
  label, so the choice is never carried by colour alone (C11).

  `compact` is the same control at catalogue-card scale: one line, no price.
  It exists because the card used to draw its own look-alike chips as list
  items, so people tried to pick a weight on the card and nothing happened.
  Two chip shapes with one behaviour is the fix; two shapes with two
  behaviours was the bug.
*/
export interface WeightChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  weight: string;
  price?: string;
  selected?: boolean;
  compact?: boolean;
}

export const WeightChip = React.forwardRef<HTMLButtonElement, WeightChipProps>(
  ({ weight, price, selected = false, compact = false, className, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      aria-pressed={selected}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-control border transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        'disabled:pointer-events-none disabled:opacity-50',
        /* The compact chip is still the tier selector, so it is still pressed with
           a thumb: it grows to the 44px floor on a coarse pointer (M1). */
        compact ? 'h-8 px-2 text-xs pointer-coarse:h-11 pointer-coarse:px-3' : 'h-11 min-w-16 flex-col gap-0 px-3.5',
        selected
          ? 'border-foreground bg-primary text-primary-foreground active:bg-primary-strong'
          : 'border-input bg-background text-foreground hover:border-border-strong hover:bg-foreground/5 active:bg-foreground/10',
        className,
      )}
      {...props}
    >
      {selected && compact ? <Check className="size-3" /> : null}
      <span className={cn('tabular-nums', compact ? 'font-medium' : 'text-sm font-semibold')}>
        {weight}
      </span>
      {price && !compact ? (
        <span
          className={cn(
            'text-xs tabular-nums',
            selected ? 'text-primary-foreground/80' : 'text-muted-foreground',
          )}
        >
          {price}
        </span>
      ) : null}
    </button>
  ),
);
WeightChip.displayName = 'WeightChip';
