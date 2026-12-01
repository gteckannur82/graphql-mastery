import { ObjectType } from '@nestjs/graphql';
import { Paginated } from '../../common/pagination/paginated.js';
import { Post } from '../post.entity.js';

@ObjectType()
export class PaginatedPosts extends Paginated(Post) {}
