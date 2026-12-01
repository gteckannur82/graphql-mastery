import { CombinedGraphQLErrors } from '@apollo/client';

export function errorMessage(error: unknown): string {
  if (CombinedGraphQLErrors.is(error)) {
    return error.errors
      .map((e) => {
        const details = e.extensions?.details;
        return Array.isArray(details) ? details.join(', ') : e.message;
      })
      .join('\n');
  }
  return error instanceof Error ? error.message : String(error);
}

export function errorCode(error: unknown): string | undefined {
  if (CombinedGraphQLErrors.is(error)) {
    return error.errors[0]?.extensions?.code as string | undefined;
  }
  return undefined;
}
