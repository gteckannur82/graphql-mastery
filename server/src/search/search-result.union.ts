import { createUnionType } from '@nestjs/graphql';
import { Post } from '../posts/post.entity.js';
import { User } from '../users/user.entity.js';

export const SearchResult = createUnionType({
  name: 'SearchResult',
  types: () => [User, Post] as const,
  resolveType(value: User | Post) {
    if ('email' in value) return User;
    return Post;
  },
});
