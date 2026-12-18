/**
 * Article content model. Text fields support inline math with $…$ (rendered by <RichText>).
 * Articles are plain data so they can be code-split, searched and seeded into the database.
 */

export type Block =
  | { type: 'p'; text: string }
  | { type: 'list'; items: string[]; ordered?: boolean }
  | { type: 'eq'; tex: string; caption?: string }
  | { type: 'callout'; title: string; text: string }
  | { type: 'example'; title: string; problem: string; steps: string[]; answer: string };

export interface Section {
  id: string;
  heading: string;
  blocks: Block[];
}

export interface KeyEquation {
  name: string;
  tex: string;
  /** Meaning of each symbol, with units. */
  where: string;
}

export interface KnowledgeCheck {
  question: string;
  options: string[];
  /** Index of the correct option. */
  answer: number;
  explanation: string;
}

export type DiagramKey =
  | 'free-body'
  | 'projectile'
  | 'energy-bars'
  | 'heating-curve'
  | 'heat-engine'
  | 'buoyancy'
  | 'venturi'
  | 'gear-pair'
  | 'lever-classes'
  | 'wrench-torque'
  | 'stress-strain'
  | 'specific-stiffness'
  | 'two-link-arm'
  | 'feedback-loop';

export interface Article {
  slug: string;
  title: string;
  subject: string;
  /** Short introduction shown at the top and in listings. */
  summary: string;
  readingMinutes: number;
  sections: Section[];
  equations: KeyEquation[];
  diagram: { key: DiagramKey; caption: string };
  applications: { title: string; text: string }[];
  related: { calculators: string[]; simulations: string[]; articles: string[] };
  quiz: KnowledgeCheck[];
}
