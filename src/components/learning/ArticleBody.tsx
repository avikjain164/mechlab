import { Lightbulb, PencilRuler } from 'lucide-react';
import { Tex } from '@/components/math/Tex';
import type { Block } from '@/content/library/types';
import { RichText } from './RichText';

/** Renders article blocks at a comfortable reading measure (Master §6: prose 65ch, leading 1.75). */
export function ArticleBlocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="flex flex-col gap-5">
      {blocks.map((block, i) => (
        <ArticleBlock key={i} block={block} />
      ))}
    </div>
  );
}

function ArticleBlock({ block }: { block: Block }) {
  switch (block.type) {
    case 'p':
      return (
        <p className="text-[15px] leading-7 text-fg-muted sm:text-base sm:leading-7">
          <RichText text={block.text} />
        </p>
      );
    case 'list': {
      const List = block.ordered ? 'ol' : 'ul';
      return (
        <List className="flex flex-col gap-2.5">
          {block.items.map((item, i) => (
            <li
              key={i}
              className="flex gap-3 text-[15px] leading-7 text-fg-muted sm:text-base sm:leading-7"
            >
              {block.ordered ? (
                <span
                  aria-hidden="true"
                  className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full border border-line-strong font-mono text-[11px] text-fg-subtle"
                >
                  {i + 1}
                </span>
              ) : (
                <span
                  aria-hidden="true"
                  className="mt-[11px] size-1.5 shrink-0 rounded-[1px] bg-primary"
                />
              )}
              <span className="min-w-0">
                <RichText text={item} />
              </span>
            </li>
          ))}
        </List>
      );
    }
    case 'eq':
      return (
        <figure className="rounded-lg border border-line bg-well px-4 py-3">
          <Tex tex={block.tex} display className="text-fg" />
          {block.caption ? (
            <figcaption className="mt-1 text-center text-xs text-fg-subtle">
              {block.caption}
            </figcaption>
          ) : null}
        </figure>
      );
    case 'callout':
      return (
        <aside className="flex gap-3 rounded-lg border border-primary/25 bg-primary/8 px-4 py-3.5">
          <Lightbulb aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary-fg" />
          <div className="min-w-0 text-sm leading-6">
            <p className="font-semibold text-fg">{block.title}</p>
            <p className="mt-1 text-fg-muted">
              <RichText text={block.text} />
            </p>
          </div>
        </aside>
      );
    case 'example':
      return (
        <section
          aria-label={`Worked example: ${block.title}`}
          className="overflow-hidden rounded-lg border border-line-strong bg-panel"
        >
          <div className="flex items-center gap-2 border-b border-line bg-raised/60 px-4 py-2.5">
            <PencilRuler aria-hidden="true" className="size-4 text-accent" />
            <p className="text-[13px] font-semibold text-fg">
              Worked example
              <span className="font-normal text-fg-muted"> · {block.title}</span>
            </p>
          </div>
          <div className="flex flex-col gap-3 px-4 py-4 text-sm leading-6">
            <p className="text-fg">
              <RichText text={block.problem} />
            </p>
            <ol className="flex flex-col gap-1.5 border-l-2 border-line-strong pl-4">
              {block.steps.map((step, i) => (
                <li key={i} className="text-fg-muted">
                  <RichText text={step} />
                </li>
              ))}
            </ol>
            <p className="rounded-md border border-success/25 bg-success/8 px-3 py-2 text-fg">
              <span className="font-semibold text-success">Answer: </span>
              <RichText text={block.answer} />
            </p>
          </div>
        </section>
      );
  }
}
