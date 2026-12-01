import { BadRequestException } from '@nestjs/common';
import { Args, ID, Query, Resolver } from '@nestjs/graphql';
import { Node } from '../common/node.interface.js';
import { PostsArgs } from '../posts/dto/posts.args.js';
import { PostStatus } from '../posts/post-status.enum.js';
import { PostsService } from '../posts/posts.service.js';
import { UsersService } from '../users/users.service.js';
import { SearchResult } from './search-result.union.js';

@Resolver()
export class SearchResolver {
  constructor(
    private readonly usersService: UsersService,
    private readonly postsService: PostsService,
  ) {}

  @Query(() => [SearchResult], { description: 'Search users and posts at once' })
  async search(@Args('term') term: string): Promise<Array<typeof SearchResult>> {
    if (term.trim().length < 2) throw new BadRequestException('Search term too short');
    const args = Object.assign(new PostsArgs(), { search: term, take: 10, status: PostStatus.PUBLISHED });
    const [users, posts] = await Promise.all([
      this.usersService.search(term),
      this.postsService.findPaginated(args),
    ]);
    return [...users, ...posts.items];
  }

  @Query(() => Node, { nullable: true, description: 'Fetch any object by id' })
  async node(@Args('id', { type: () => ID }) id: string): Promise<Node | null> {
    return (await this.usersService.findOne(id)) ?? (await this.postsService.findOne(id));
  }
}
