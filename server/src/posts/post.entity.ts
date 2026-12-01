import { Field, ID, Int, ObjectType } from '@nestjs/graphql';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';
import { Node } from '../common/node.interface.js';
import { User } from '../users/user.entity.js';
import { PostStatus } from './post-status.enum.js';

@Entity('posts') // database table
@ObjectType({ description: 'A blog post', implements: () => [Node] }) // GraphQL type
export class Post {
  @PrimaryGeneratedColumn('uuid')
  @Field(() => ID)
  id: string;

  @Column({ length: 120 })
  @Field()
  title: string;

  @Column('text')
  @Field()
  content: string;

  @Column({ type: 'simple-enum', enum: PostStatus, default: PostStatus.DRAFT })
  @Field(() => PostStatus)
  status: PostStatus;

  @Column({ default: 0 })
  @Field(() => Int)
  views: number;

  @Column({ type: 'varchar', nullable: true })
  @Field(() => String, { nullable: true, description: 'Optional cover image URL' })
  coverUrl?: string | null;

  @ManyToOne(() => User, (user) => user.posts, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'authorId' })
  author: Relation<User>; // no @Field, resolved by PostsResolver.author()

  @Column()
  authorId: string; // the raw foreign key, handy for loaders

  @CreateDateColumn()
  @Field()
  createdAt: Date;

  @UpdateDateColumn()
  @Field()
  updatedAt: Date;
}
