import { createElement } from 'react';
import { subjectIconFor } from './subjectIconMap';

/** Decorative subject icon (always aria-hidden; the subject name is shown beside it). */
export function SubjectIcon({ slug, className }: { slug: string; className?: string }) {
  return createElement(subjectIconFor(slug), { 'aria-hidden': true, className });
}
