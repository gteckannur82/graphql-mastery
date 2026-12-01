import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { User } from '../users/user.entity.js';
import { UsersService } from '../users/users.service.js';
import { AuthPayload } from './dto/auth-payload.js';
import { LoginInput } from './dto/login.input.js';
import { RegisterInput } from './dto/register.input.js';
import type { JwtPayload } from './jwt-payload.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(input: RegisterInput): Promise<AuthPayload> {
    const password = await bcrypt.hash(input.password, 10);
    const user = await this.usersService.create({ ...input, password });
    return this.buildPayload(user);
  }

  async login(input: LoginInput): Promise<AuthPayload> {
    const user = await this.usersService.findByEmail(input.email);
    const ok = user ? await bcrypt.compare(input.password, user.password) : false;
    // same message for "no user" and "wrong password", so we don't leak which emails exist
    if (!user || !ok) throw new UnauthorizedException('Invalid email or password');
    return this.buildPayload(user);
  }

  private async buildPayload(user: User): Promise<AuthPayload> {
    const payload: JwtPayload = { sub: user.id, email: user.email, role: user.role };
    return { accessToken: await this.jwtService.signAsync(payload), user };
  }
}
