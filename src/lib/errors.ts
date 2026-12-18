/**
 * Detects a failed lazy-chunk load. This happens when a new version is deployed while a tab is
 * open and the old hashed chunk no longer exists. The fix is a reload, not an error report.
 */
export function isChunkLoadError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '');
  return /dynamically imported module|Importing a module script failed|error loading dynamically imported/i.test(
    message,
  );
}
