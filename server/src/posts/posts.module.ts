import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module.js';
import { Post } from './post.entity.js';
import { PostsResolver } from './posts.resolver.js';
import { PostsService } from './posts.service.js';
import { UserPostsResolver } from './user-posts.resolver.js';

@Module({
  imports: [TypeOrmModule.forFeature([Post]), UsersModule],
  providers: [PostsResolver, UserPostsResolver, PostsService],
  exports: [PostsService],
})
export class PostsModule {}
