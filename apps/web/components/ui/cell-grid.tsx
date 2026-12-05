import * as React from 'react';

import { cn } from '@/lib/utils';

/*
  CellGrid — the «Лінійка» layout primitive (2026-12-05). A grid of cells
  divided by 1px hairlines, like a printed price list: the grid draws the top
  and left edges, every cell its own right and bottom. So the lines are always
  exactly one pixel wherever cells meet, and a short last row simply ends,
  rather than leaving a block of line colour where the missing cells would be
  (which is what the `gap-px` + `bg-border` trick does).

  The column count is the caller's (`grid-cols-*`). Cells are square-cornered
  and sit on the page colour; nothing in a cell is a card surface.
*/
export function CellGrid({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn('grid border-t border-l border-border', className)} {...props} />;
}

/** Classes for a cell: right and bottom hairline, page colour. */
export const cellClass = 'border-r border-b border-border bg-background';

/** A cell that is itself a link or a button: the whole cell is the target. */
export const cellActionClass = cn(
  cellClass,
  'transition-colors hover:bg-foreground/5 active:bg-foreground/10',
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
);

export function Cell({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn(cellClass, className)} {...props} />;
}
