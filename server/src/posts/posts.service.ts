import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import type { JwtPayload } from '../auth/jwt-payload.js';
import { definedOnly } from '../common/utils/defined-only.js';
import { Role } from '../users/role.enum.js';
import { CreatePostInput } from './dto/create-post.input.js';
import { PaginatedPosts } from './dto/paginated-posts.js';
import { PostsArgs } from './dto/posts.args.js';
import { UpdatePostInput } from './dto/update-post.input.js';
import { Post } from './post.entity.js';
import { PostStatus } from './post-status.enum.js';

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post)
    private readonly postsRepo: Repository<Post>,
  ) {}

  findAll(status?: PostStatus): Promise<Post[]> {
    return this.postsRepo.find({
      where: status ? { status } : {},
      order: { createdAt: 'DESC' },
    });
  }

  async findPaginated(args: PostsArgs): Promise<PaginatedPosts> {
    const { skip, take, status, search, authorId } = args;

    const qb = this.postsRepo
      .createQueryBuilder('post')
      .orderBy('post.createdAt', 'DESC')
      .addOrderBy('post.id', 'DESC') // tie-breaker → stable order
      .skip(skip)
      .take(take);

    if (status) qb.andWhere('post.status = :status', { status });
    if (authorId) qb.andWhere('post.authorId = :authorId', { authorId });
    if (search) {
      // parameters (:q) are escaped by TypeORM, never concatenate user input into SQL
      qb.andWhere('(post.title LIKE :q OR post.content LIKE :q)', { q: `%${search}%` });
    }

    const [items, totalCount] = await qb.getManyAndCount();
    return { items, totalCount, hasMore: skip + items.length < totalCount };
  }

  findOne(id: string): Promise<Post | null> {
    return this.postsRepo.findOneBy({ id });
  }

  async findOneOrFail(id: string): Promise<Post> {
    const post = await this.findOne(id);
    if (!post) throw new NotFoundException(`Post ${id} not found`);
    return post;
  }

  /** Batch lookup used by DataLoader */
  findByAuthorIds(authorIds: readonly string[]): Promise<Post[]> {
    return this.postsRepo.find({
      where: { authorId: In([...authorIds]) },
      order: { createdAt: 'DESC' },
    });
  }

  create(input: CreatePostInput, authorId: string): Promise<Post> {
    const post = this.postsRepo.create({
      ...input,
      status: input.status ?? PostStatus.DRAFT,
      authorId,
    });
    return this.postsRepo.save(post);
  }

  async update(id: string, input: UpdatePostInput, user: JwtPayload): Promise<Post> {
    const post = await this.findOneOrFail(id);
    this.assertCanEdit(post, user);
    Object.assign(post, definedOnly(input));
    return this.postsRepo.save(post);
  }

  async remove(id: string, user: JwtPayload): Promise<boolean> {
    const post = await this.findOneOrFail(id);
    this.assertCanEdit(post, user);
    await this.postsRepo.delete(post.id);
    return true;
  }

  private assertCanEdit(post: Post, user: JwtPayload): void {
    if (post.authorId !== user.sub && user.role !== Role.ADMIN) {
      throw new ForbiddenException('You can only modify your own posts');
    }
  }
}
