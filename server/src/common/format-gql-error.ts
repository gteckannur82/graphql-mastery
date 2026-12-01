import type { GraphQLFormattedError } from 'graphql';

const isProd = process.env.NODE_ENV === 'production';

/**
 * Normalizes every error to:
 * { message, path, locations, extensions: { code, details? } }
 */
export function formatGqlError(formatted: GraphQLFormattedError): GraphQLFormattedError {
  const code = (formatted.extensions?.code as string | undefined) ?? 'INTERNAL_SERVER_ERROR';
  const original = formatted.extensions?.originalError as { message?: string | string[] } | undefined;
  const details = Array.isArray(original?.message) ? original.message : undefined;

  // Never leak internal error messages (SQL errors, stack info…) in production
  const message =
    code === 'INTERNAL_SERVER_ERROR' && isProd
      ? 'Something went wrong'
      : details
        ? 'Validation failed'
        : formatted.message;

  return {
    message,
    path: formatted.path,
    locations: formatted.locations,
    extensions: { code, ...(details ? { details } : {}) },
  };
}
