import Image from 'next/image';
import Link from 'next/link';

import { CellGrid, cellClass } from '@/components/ui/cell-grid';
import { SectionHeading } from '@/components/ui/section-heading';
import { resolvePurposes, type ResolvedPurpose } from '@/lib/sets';
import { uah } from '@/lib/format';

/*
  «Набори під різні цілі» — sets grouped by occasion (lib/sets.ts), on the home
  page and above the grid on /catalog/set. The idea is borrowed from how other
  tea shops present sets; the content is entirely ours.

  A real set is a cell with its photograph, its name and its price. A group of
  separate products is a list of those products with their own prices and the
  plain sum under them, labelled «разом окремо» so nobody mistakes it for a
  bundle price.

  The section heading is an h2 and each purpose an h3, which fits both pages:
  on the home page beside the other h2 sections, on /catalog/set under its H1.
*/
export function SetsByPurpose({
  title = 'Набори під різні цілі',
  id = 'sets',
  className,
}: {
  title?: string;
  id?: string;
  className?: string;
}) {
  const purposes = resolvePurposes();
  if (purposes.length === 0) return null;

  return (
    <section aria-labelledby={id} className={className}>
      <SectionHeading id={id}>{title}</SectionHeading>
      <CellGrid className="mt-5 md:grid-cols-2">
        {purposes.map((p) => (p.kind === 'set' ? <SetCell key={p.id} purpose={p} /> : <GroupCell key={p.id} purpose={p} />))}
      </CellGrid>
    </section>
  );
}

function SetCell({ purpose }: { purpose: ResolvedPurpose }) {
  const set = purpose.items[0];
  const href = `/product/${set.slug}`;
  return (
    <article className={`${cellClass} grid grid-cols-[7rem_1fr] sm:grid-cols-[10rem_1fr]`}>
      {/* Not a second link: the set's name below is the one link to it.
          Square and top-aligned rather than the cell's full height: a set's
          first photo is a square poster of its contents (tools/set-posters),
          which a tall crop cut through the middle of. */}
      <div className="relative aspect-square self-start border-r border-b border-border">
        {set.image ? <Image src={set.image} alt="" fill sizes="160px" className="object-cover" /> : null}
      </div>
      <div className="flex min-w-0 flex-col gap-2 p-4">
        <h3 className="text-lg font-semibold">{purpose.title}</h3>
        {/* The cell's one link, so it is a full 44px target rather than a line of text. */}
        <Link
          href={href}
          className="-my-1 flex min-h-11 items-center text-sm font-medium underline underline-offset-4 hover:text-primary-subtle-foreground active:text-primary-subtle-foreground"
        >
          {set.title}
        </Link>
        <p className="text-sm text-muted-foreground text-pretty">{purpose.note}</p>
        <p className="mt-auto pt-2 text-lg font-semibold tabular-nums">{uah(purpose.total)}</p>
      </div>
    </article>
  );
}

function GroupCell({ purpose }: { purpose: ResolvedPurpose }) {
  return (
    <article className={`${cellClass} flex flex-col gap-2 p-4`}>
      <h3 className="text-lg font-semibold">{purpose.title}</h3>
      <p className="text-sm text-muted-foreground text-pretty">{purpose.note}</p>
      <ul className="mt-1 divide-y divide-border border-y border-border">
        {purpose.items.map((p) => (
          <li key={p.slug}>
            <Link
              href={`/product/${p.slug}`}
              className="flex min-h-11 items-center justify-between gap-3 py-2 text-sm transition-colors hover:bg-foreground/5 active:bg-foreground/10"
            >
              <span className="min-w-0 break-words">{p.title}</span>
              <span className="shrink-0 tabular-nums">{uah(p.price ?? 0)}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-auto flex justify-between gap-3 pt-1 text-sm font-semibold tabular-nums">
        <span>Разом окремо</span>
        <span>{uah(purpose.total)}</span>
      </p>
    </article>
  );
}
