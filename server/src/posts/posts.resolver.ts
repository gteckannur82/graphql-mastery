import { Inject, UseGuards } from '@nestjs/common';
import {
  Args,
  Context,
  ID,
  Int,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
  Subscription,
} from '@nestjs/graphql';
import { PubSub } from 'graphql-subscriptions';
import type { JwtPayload } from '../auth/jwt-payload.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { GqlContext } from '../common/gql-context.js';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard.js';
import { PUB_SUB } from '../pubsub/pubsub.module.js';
import type { PubSubEvents } from '../pubsub/pubsub.module.js';
import { User } from '../users/user.entity.js';
import { CreatePostInput } from './dto/create-post.input.js';
import { PaginatedPosts } from './dto/paginated-posts.js';
import { PostsArgs } from './dto/posts.args.js';
import { UpdatePostInput } from './dto/update-post.input.js';
import { Post } from './post.entity.js';
import { PostStatus } from './post-status.enum.js';
import { PostsService } from './posts.service.js';

@Resolver(() => Post) // this resolver "owns" the Post type
export class PostsResolver {
  constructor(
    private readonly postsService: PostsService,
    @Inject(PUB_SUB) private readonly pubSub: PubSub<PubSubEvents>,
  ) {}

  @Query(() => PaginatedPosts, {
    name: 'posts',
    // cost = page size × cost of each item's selection
    complexity: (options) => (options.args.take ?? 10) * options.childComplexity,
  })
  findAll(@Args() args: PostsArgs): Promise<PaginatedPosts> {
    return this.postsService.findPaginated(args);
  }

  @Query(() => Post, { name: 'post', nullable: true })
  findOne(@Args('id', { type: () => ID }) id: string): Promise<Post | null> {
    return this.postsService.findOne(id);
  }

  @Mutation(() => Post, { description: 'Create a new post' })
  @UseGuards(GqlAuthGuard)
  async createPost(
    @Args('input') input: CreatePostInput,
    @CurrentUser() user: JwtPayload,
  ): Promise<Post> {
    const post = await this.postsService.create(input, user.sub);
    if (post.status === PostStatus.PUBLISHED) {
      await this.pubSub.publish('postAdded', { postAdded: post });
    }
    return post;
  }

  @Mutation(() => Post)
  @UseGuards(GqlAuthGuard)
  updatePost(
    @Args('id', { type: () => ID }) id: string,
    @Args('input') input: UpdatePostInput,
    @CurrentUser() user: JwtPayload,
  ): Promise<Post> {
    return this.postsService.update(id, input, user);
  }

  @Mutation(() => Boolean, { description: 'Returns true if a post was deleted' })
  @UseGuards(GqlAuthGuard)
  deletePost(
    @Args('id', { type: () => ID }) id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<boolean> {
    return this.postsService.remove(id, user);
  }

  @Subscription(() => Post, {
    description: 'Fires when a published post is created. Optionally only for one author.',
    // return true to deliver this event to this subscriber
    filter: (payload: { postAdded: Post }, variables: { authorId?: string }) =>
      !variables.authorId || payload.postAdded.authorId === variables.authorId,
  })
  postAdded(@Args('authorId', { type: () => ID, nullable: true }) _authorId?: string) {
    return this.pubSub.asyncIterableIterator('postAdded');
  }

  @ResolveField(() => User)
  author(@Parent() post: Post, @Context() { loaders }: GqlContext): Promise<User | null> {
    return loaders.userById.load(post.authorId);
  }

  // A computed field: Post.excerpt(length: Int! = 40): String!
  @ResolveField(() => String)
  excerpt(
    @Parent() post: Post,
    @Args('length', { type: () => Int, defaultValue: 40 }) length: number,
  ): string {
    return post.content.length > length
      ? post.content.slice(0, length).trimEnd() + '…'
      : post.content;
  }

  @ResolveField(() => Int)
  readingTimeMinutes(@Parent() post: Post): number {
    return Math.max(1, Math.round(post.content.split(/\s+/).length / 200));
  }
}
