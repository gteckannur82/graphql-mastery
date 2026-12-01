import { Test } from '@nestjs/testing';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard.js';
import { PUB_SUB } from '../pubsub/pubsub.module.js';
import { Role } from '../users/role.enum.js';
import { CreatePostInput } from './dto/create-post.input.js';
import { Post } from './post.entity.js';
import { PostStatus } from './post-status.enum.js';
import { PostsResolver } from './posts.resolver.js';
import { PostsService } from './posts.service.js';

describe('PostsResolver', () => {
  let resolver: PostsResolver;
  const postsService = { create: vi.fn() };
  const pubSub = { publish: vi.fn(), asyncIterableIterator: vi.fn() };
  const user = { sub: 'u1', email: 'ada@example.com', role: Role.USER };
  const input = { title: 'Hello', content: 'Long enough content' } as CreatePostInput;

  beforeEach(async () => {
    vi.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        PostsResolver,
        { provide: PostsService, useValue: postsService },
        { provide: PUB_SUB, useValue: pubSub },
      ],
    })
      // the guard needs JwtService; unit tests call methods directly, so stub it out
      .overrideGuard(GqlAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();
    resolver = moduleRef.get(PostsResolver);
  });

  it('publishes postAdded for published posts', async () => {
    const post = { id: 'p1', status: PostStatus.PUBLISHED, authorId: 'u1' } as Post;
    postsService.create.mockResolvedValue(post);

    await expect(resolver.createPost(input, user)).resolves.toBe(post);
    expect(postsService.create).toHaveBeenCalledWith(input, 'u1');
    expect(pubSub.publish).toHaveBeenCalledWith('postAdded', { postAdded: post });
  });

  it('does not publish drafts', async () => {
    postsService.create.mockResolvedValue({ id: 'p2', status: PostStatus.DRAFT } as Post);
    await resolver.createPost(input, user);
    expect(pubSub.publish).not.toHaveBeenCalled();
  });
});
