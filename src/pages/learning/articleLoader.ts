import type { LoaderFunctionArgs } from 'react-router';
import { loadArticle } from '@/content/library/registry';

/** Route loader: fetches the article's own code-split chunk before the page renders. */
export async function articleLoader({ params }: LoaderFunctionArgs) {
  return { article: await loadArticle(params.slug ?? '') };
}
