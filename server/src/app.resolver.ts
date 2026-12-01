import { Args, Int, Query, Resolver } from '@nestjs/graphql';

@Resolver()
export class AppResolver {
  // becomes:  hello(name: String! = "world"): String!
  @Query(() => String, { description: 'A friendly greeting' })
  hello(@Args('name', { defaultValue: 'world' }) name: string): string {
    return `Hello, ${name}!`;
  }

  // becomes:  add(a: Int!, b: Int!): Int!
  @Query(() => Int)
  add(
    @Args('a', { type: () => Int }) a: number,
    @Args('b', { type: () => Int }) b: number,
  ): number {
    return a + b;
  }

  // becomes:  serverTime: DateTime!
  @Query(() => Date)
  serverTime(): Date {
    return new Date();
  }
}
