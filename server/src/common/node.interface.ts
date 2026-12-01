import { Field, ID, InterfaceType } from '@nestjs/graphql';

@InterfaceType({
  description: 'An object with a unique ID',
  // Tell GraphQL which concrete type an object is. Returning the type NAME
  // avoids importing User/Post here (no circular imports).
  resolveType: (value: Record<string, unknown>) => ('email' in value ? 'User' : 'Post'),
})
export abstract class Node {
  @Field(() => ID)
  id: string;
}
