import { InputType, PartialType } from '@nestjs/graphql';
import { CreatePostInput } from './create-post.input.js';

// Same fields as CreatePostInput, all optional, validators kept
@InputType()
export class UpdatePostInput extends PartialType(CreatePostInput) {}
