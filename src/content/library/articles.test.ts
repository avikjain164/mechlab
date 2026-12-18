import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { CALCULATORS, LIBRARY_SUBJECTS, SIMULATIONS } from '@/content/catalog';
import { splitInlineMath } from '@/lib/inlineMath';
import { ARTICLE_INDEX, loadArticle } from './registry';
import type { Article, Block } from './types';

const texOf = (text: string) =>
  splitInlineMath(text)
    .filter((p) => p.math)
    .map((p) => p.value);

function allText(block: Block): string[] {
  switch (block.type) {
    case 'p':
      return [block.text];
    case 'list':
      return block.items;
    case 'callout':
      return [block.title, block.text];
    case 'example':
      return [block.title, block.problem, ...block.steps, block.answer];
    case 'eq':
      return [];
  }
}

const expectTexParses = (tex: string, where: string) => {
  expect(
    () => katex.renderToString(tex, { throwOnError: true, strict: 'ignore' }),
    `${where}: ${tex}`,
  ).not.toThrow();
};

describe('learning library', () => {
  it('has at least 12 articles covering every subject at least twice', () => {
    expect(ARTICLE_INDEX.length).toBeGreaterThanOrEqual(12);
    for (const subject of LIBRARY_SUBJECTS) {
      expect(
        ARTICLE_INDEX.filter((a) => a.subject === subject.slug).length,
        subject.slug,
      ).toBeGreaterThanOrEqual(2);
    }
    expect(new Set(ARTICLE_INDEX.map((a) => a.slug)).size).toBe(ARTICLE_INDEX.length);
  });

  for (const meta of ARTICLE_INDEX) {
    describe(meta.slug, () => {
      let article: Article | null = null;

      it('loads and matches its index entry', async () => {
        article = await loadArticle(meta.slug);
        expect(article).not.toBeNull();
        expect(article?.title).toBe(meta.title);
        expect(article?.subject).toBe(meta.subject);
        expect(article?.readingMinutes).toBe(meta.readingMinutes);
      });

      it('has complete, well-formed content', async () => {
        const a = (article ?? (await loadArticle(meta.slug)))!;
        expect(a.sections.length).toBeGreaterThanOrEqual(3);
        expect(new Set(a.sections.map((s) => s.id)).size).toBe(a.sections.length);
        expect(a.equations.length).toBeGreaterThanOrEqual(2);
        expect(a.applications.length).toBeGreaterThanOrEqual(3);
        expect(a.quiz.length).toBeGreaterThanOrEqual(3);
        for (const q of a.quiz) {
          expect(q.answer).toBeGreaterThanOrEqual(0);
          expect(q.answer).toBeLessThan(q.options.length);
          expect(new Set(q.options).size).toBe(q.options.length);
          expect(q.explanation.length).toBeGreaterThan(10);
        }
      });

      it('only links to things that exist', async () => {
        const a = (article ?? (await loadArticle(meta.slug)))!;
        for (const slug of a.related.calculators)
          expect(
            CALCULATORS.some((c) => c.slug === slug),
            slug,
          ).toBe(true);
        for (const slug of a.related.simulations)
          expect(
            SIMULATIONS.some((s) => s.slug === slug),
            slug,
          ).toBe(true);
        for (const slug of a.related.articles) {
          expect(
            ARTICLE_INDEX.some((x) => x.slug === slug),
            slug,
          ).toBe(true);
          expect(slug).not.toBe(a.slug);
        }
      });

      it('has balanced inline math and TeX that KaTeX can render', async () => {
        const a = (article ?? (await loadArticle(meta.slug)))!;
        for (const e of a.equations) expectTexParses(e.tex, `${a.slug} key equation`);
        for (const s of a.sections) {
          for (const b of s.blocks) {
            if (b.type === 'eq') expectTexParses(b.tex, `${a.slug}/${s.id}`);
            for (const text of allText(b)) {
              const unescaped = text.replace(/\\\$/g, '');
              expect(
                (unescaped.match(/\$/g) ?? []).length % 2,
                `${a.slug}/${s.id}: unbalanced $ in “${text}”`,
              ).toBe(0);
              for (const tex of texOf(text)) expectTexParses(tex, `${a.slug}/${s.id}`);
            }
          }
        }
      });
    });
  }
});
