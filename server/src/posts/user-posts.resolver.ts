import { Context, Parent, ResolveField, Resolver } from '@nestjs/graphql';
import type { GqlContext } from '../common/gql-context.js';
import { User } from '../users/user.entity.js';
import { Post } from './post.entity.js';

@Resolver(() => User)
export class UserPostsResolver {
  @ResolveField(() => [Post])
  posts(@Parent() user: User, @Context() { loaders }: GqlContext): Promise<Post[]> {
    return loaders.postsByAuthorId.load(user.id);
  }
}
