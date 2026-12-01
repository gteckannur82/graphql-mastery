import { Field, InputType } from '@nestjs/graphql';
import { IsEnum, IsOptional, IsString, IsUrl, Length, MinLength } from 'class-validator';
import { PostStatus } from '../post-status.enum.js';

@InputType({ description: 'Data needed to create a post' })
export class CreatePostInput {
  @Field()
  @IsString()
  @Length(3, 120)
  title: string;

  @Field()
  @IsString()
  @MinLength(10)
  content: string;

  @Field(() => PostStatus, { nullable: true, description: 'Defaults to DRAFT' })
  @IsOptional()
  @IsEnum(PostStatus)
  status?: PostStatus;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsUrl()
  coverUrl?: string;
}
