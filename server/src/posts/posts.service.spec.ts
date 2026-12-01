import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Role } from '../users/role.enum.js';
import { Post } from './post.entity.js';
import { PostsService } from './posts.service.js';

describe('PostsService', () => {
  let service: PostsService;
  const repo = {
    findOneBy: vi.fn(),
    save: vi.fn((p: Post) => Promise.resolve(p)),
    delete: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        PostsService,
        { provide: getRepositoryToken(Post), useValue: repo }, // replaces @InjectRepository(Post)
      ],
    }).compile();
    service = moduleRef.get(PostsService);
  });

  const ada = { sub: 'ada-id', email: 'ada@example.com', role: Role.USER };
  const admin = { sub: 'admin-id', email: 'admin@example.com', role: Role.ADMIN };

  it('lets the author update their post', async () => {
    repo.findOneBy.mockResolvedValue({ id: 'p1', authorId: 'ada-id', title: 'Old' });
    const result = await service.update('p1', { title: 'New' }, ada);
    expect(result.title).toBe('New');
    expect(repo.save).toHaveBeenCalled();
  });

  it('forbids other users', async () => {
    repo.findOneBy.mockResolvedValue({ id: 'p1', authorId: 'someone-else' });
    await expect(service.update('p1', { title: 'Hack' }, ada)).rejects.toBeInstanceOf(ForbiddenException);
    expect(repo.save).not.toHaveBeenCalled();
  });

  it('allows admins to update anything', async () => {
    repo.findOneBy.mockResolvedValue({ id: 'p1', authorId: 'someone-else' });
    await expect(service.update('p1', { title: 'Moderated' }, admin)).resolves.toBeDefined();
  });

  it('throws NotFound for a missing post', async () => {
    repo.findOneBy.mockResolvedValue(null);
    await expect(service.update('nope', {}, ada)).rejects.toBeInstanceOf(NotFoundException);
  });
});
