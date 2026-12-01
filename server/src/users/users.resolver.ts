import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import type { JwtPayload } from '../auth/jwt-payload.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { HexColor } from '../common/scalars/hex-color.scalar.js';
import { Role } from './role.enum.js';
import { User } from './user.entity.js';
import { UsersService } from './users.service.js';

@Resolver(() => User)
export class UsersResolver {
  constructor(private readonly usersService: UsersService) {}

  @Query(() => [User])
  @UseGuards(GqlAuthGuard, RolesGuard) // order matters: authenticate, then authorize
  @Roles(Role.ADMIN)
  users(): Promise<User[]> {
    return this.usersService.findAll();
  }

  @Query(() => User, { nullable: true })
  user(@Args('id', { type: () => ID }) id: string): Promise<User | null> {
    return this.usersService.findOne(id);
  }

  @Mutation(() => User)
  @UseGuards(GqlAuthGuard)
  setAccentColor(
    @Args('color', { type: () => HexColor }) color: string,
    @CurrentUser() me: JwtPayload,
  ): Promise<User> {
    return this.usersService.update(me.sub, { accentColor: color });
  }
}
