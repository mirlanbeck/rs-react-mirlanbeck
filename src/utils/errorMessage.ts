export function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Could not load weather. Please try again.';
}
