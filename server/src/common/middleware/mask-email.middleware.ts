import { FieldMiddleware, MiddlewareContext, NextFn } from '@nestjs/graphql';

/** ada@example.com → a**@example.com */
export const maskEmailMiddleware: FieldMiddleware = async (_ctx: MiddlewareContext, next: NextFn) => {
  const value: unknown = await next();
  if (typeof value !== 'string') return value;
  const [name, domain] = value.split('@');
  return `${name[0]}${'*'.repeat(Math.max(1, name.length - 1))}@${domain}`;
};
