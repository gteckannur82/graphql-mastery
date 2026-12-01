import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Like, Repository } from 'typeorm';
import { Role } from './role.enum.js';
import { User } from './user.entity.js';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private readonly usersRepo: Repository<User>) {}

  async create(data: { email: string; name: string; password: string; role?: Role }): Promise<User> {
    const exists = await this.usersRepo.existsBy({ email: data.email });
    if (exists) throw new ConflictException('Email already in use');
    return this.usersRepo.save(this.usersRepo.create(data));
  }

  findAll(): Promise<User[]> {
    return this.usersRepo.find({ order: { createdAt: 'ASC' } });
  }

  findOne(id: string): Promise<User | null> {
    return this.usersRepo.findOneBy({ id });
  }

  findByEmail(email: string): Promise<User | null> {
    return this.usersRepo.findOneBy({ email });
  }

  /** Batch lookup used by DataLoader */
  findByIds(ids: readonly string[]): Promise<User[]> {
    return this.usersRepo.findBy({ id: In([...ids]) });
  }

  search(term: string): Promise<User[]> {
    return this.usersRepo.find({ where: { name: Like(`%${term}%`) }, take: 10 });
  }

  async update(id: string, data: Partial<Pick<User, 'name' | 'accentColor'>>): Promise<User> {
    const user = await this.findOne(id);
    if (!user) throw new NotFoundException('User not found');
    Object.assign(user, data);
    return this.usersRepo.save(user);
  }
}
