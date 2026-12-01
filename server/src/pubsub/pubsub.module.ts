import { Global, Module } from '@nestjs/common';
import { PubSub } from 'graphql-subscriptions';
import type { Post } from '../posts/post.entity.js';

export const PUB_SUB = 'PUB_SUB';

/** Event name → payload shape. Keeps publish/subscribe type-safe. */
export type PubSubEvents = {
  postAdded: { postAdded: Post };
};

@Global() // inject PUB_SUB anywhere without importing this module
@Module({
  providers: [{ provide: PUB_SUB, useValue: new PubSub<PubSubEvents>() }],
  exports: [PUB_SUB],
})
export class PubSubModule {}
