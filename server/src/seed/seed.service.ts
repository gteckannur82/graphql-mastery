import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { PostStatus } from '../posts/post-status.enum.js';
import { PostsService } from '../posts/posts.service.js';
import { Role } from '../users/role.enum.js';
import { UsersService } from '../users/users.service.js';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly postsService: PostsService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    if (process.env.NODE_ENV === 'production') return;
    if (await this.usersService.findByEmail('admin@example.com')) return; // already seeded

    const password = await bcrypt.hash('password123', 10);
    const admin = await this.usersService.create({
      email: 'admin@example.com', name: 'Admin', password, role: Role.ADMIN,
    });
    const ada = await this.usersService.create({
      email: 'ada@example.com', name: 'Ada Lovelace', password,
    });

    const topics = ['Schemas', 'Resolvers', 'DataLoader', 'Subscriptions', 'Caching'];
    for (let i = 1; i <= 25; i++) {
      const topic = topics[i % topics.length];
      await this.postsService.create(
        {
          title: `${topic} in practice #${i}`,
          content: `A hands-on note about ${topic.toLowerCase()} in GraphQL. Entry number ${i} of the DevNotes seed data.`,
          status: i % 6 === 0 ? PostStatus.DRAFT : PostStatus.PUBLISHED,
        },
        i % 2 === 0 ? admin.id : ada.id,
      );
    }
    this.logger.log('Seeded admin@example.com / ada@example.com (password123) and 25 posts');
  }
}
