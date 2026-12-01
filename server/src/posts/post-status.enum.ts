import { registerEnumType } from '@nestjs/graphql';

export enum PostStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

// Tell GraphQL about the TypeScript enum
registerEnumType(PostStatus, {
  name: 'PostStatus',
  description: 'Publication state of a post',
});
