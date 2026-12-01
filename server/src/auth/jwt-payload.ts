import type { Role } from '../users/role.enum.js';

/** What we put inside the token */
export interface JwtPayload {
  sub: string; // user id ("subject")
  email: string;
  role: Role;
}
