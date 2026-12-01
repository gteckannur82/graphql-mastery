import { Field, ID, ObjectType } from '@nestjs/graphql';
import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, type Relation } from 'typeorm';
import { Node } from '../common/node.interface.js';
import { HexColor } from '../common/scalars/hex-color.scalar.js';
import { Post } from '../posts/post.entity.js';
import { Role } from './role.enum.js';

@Entity('users')
@ObjectType({ implements: () => [Node] })
export class User {
  @PrimaryGeneratedColumn('uuid')
  @Field(() => ID)
  id: string;

  @Column({ unique: true })
  @Field()
  email: string;

  @Column()
  @Field()
  name: string;

  @Column()
  password: string; // bcrypt hash, never exposed (no @Field)

  @Column({ type: 'simple-enum', enum: Role, default: Role.USER })
  @Field(() => Role)
  role: Role;

  @Column({ type: 'varchar', nullable: true })
  @Field(() => HexColor, { nullable: true })
  accentColor?: string | null;

  // DB relation only: NO @Field here. The GraphQL field is added by a @ResolveField.
  @OneToMany(() => Post, (post) => post.author)
  posts: Relation<Post[]>;

  @CreateDateColumn()
  @Field()
  createdAt: Date;
}
