import { ArgsType, Field, ID, Int } from '@nestjs/graphql';
import { IsEnum, IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min } from 'class-validator';
import { PostStatus } from '../post-status.enum.js';

@ArgsType()
export class PostsArgs {
  @Field(() => Int, { defaultValue: 0 })
  @IsInt()
  @Min(0)
  skip: number = 0;

  @Field(() => Int, { defaultValue: 10 })
  @IsInt()
  @Min(1)
  @Max(50) // never let clients ask for a million rows
  take: number = 10;

  @Field(() => String, { nullable: true, description: 'Matches title or content' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;

  @Field(() => PostStatus, { nullable: true })
  @IsOptional()
  @IsEnum(PostStatus)
  status?: PostStatus;

  @Field(() => ID, { nullable: true })
  @IsOptional()
  @IsUUID()
  authorId?: string;
}
