import type { Request } from 'express';
import type { JwtPayload } from '../auth/jwt-payload.js';
import type { Loaders } from '../loaders/loaders.js';

export interface GqlContext {
  req: Request & { user?: JwtPayload };
  loaders: Loaders;
}
