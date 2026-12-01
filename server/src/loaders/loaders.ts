import DataLoader from 'dataloader';
import { Post } from '../posts/post.entity.js';
import { PostsService } from '../posts/posts.service.js';
import { User } from '../users/user.entity.js';
import { UsersService } from '../users/users.service.js';

/**
 * Create a fresh set of loaders. Call this ONCE PER REQUEST so the
 * cache never leaks data between users or goes stale.
 */
export function createLoaders(usersService: UsersService, postsService: PostsService) {
  return {
    userById: new DataLoader<string, User | null>(async (ids) => {
      const users = await usersService.findByIds(ids);
      const byId = new Map(users.map((u) => [u.id, u]));
      // RULE: return results in the SAME ORDER and SAME LENGTH as `ids`
      return ids.map((id) => byId.get(id) ?? null);
    }),

    postsByAuthorId: new DataLoader<string, Post[]>(async (authorIds) => {
      const posts = await postsService.findByAuthorIds(authorIds);
      const grouped = new Map<string, Post[]>();
      for (const post of posts) {
        const list = grouped.get(post.authorId) ?? [];
        list.push(post);
        grouped.set(post.authorId, list);
      }
      return authorIds.map((id) => grouped.get(id) ?? []);
    }),
  };
}

export type Loaders = ReturnType<typeof createLoaders>;
