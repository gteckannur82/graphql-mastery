import { Type } from '@nestjs/common';
import { Field, Int, ObjectType } from '@nestjs/graphql';

export interface IPaginated<T> {
  items: T[];
  totalCount: number;
  hasMore: boolean;
}

/** Paginated(Post) → a GraphQL type with items: [Post!]!, totalCount, hasMore */
export function Paginated<T>(classRef: Type<T>): Type<IPaginated<T>> {
  @ObjectType({ isAbstract: true }) // abstract: not added to the schema by itself
  abstract class PaginatedType implements IPaginated<T> {
    @Field(() => [classRef])
    items: T[];

    @Field(() => Int)
    totalCount: number;

    @Field()
    hasMore: boolean;
  }
  return PaginatedType as Type<IPaginated<T>>;
}
