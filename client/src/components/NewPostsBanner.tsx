import { useState } from 'react';
import { useApolloClient, useSubscription } from '@apollo/client/react';
import { useAuth } from '../auth/AuthContext';
import type { OnPostAddedSubscription } from '../gql/graphql';
import { POST_ADDED } from '../graphql/posts';

type NewPost = OnPostAddedSubscription['postAdded'];

export function NewPostsBanner() {
  const client = useApolloClient();
  const { user } = useAuth();
  const [pending, setPending] = useState<NewPost[]>([]);

  useSubscription(POST_ADDED, {
    onData: ({ data }) => {
      const post = data.data?.postAdded;
      // ignore our own posts: the create mutation already refreshed the list
      if (post && post.author.id !== user?.id) {
        setPending((list) => [post, ...list]);
      }
    },
  });

  if (pending.length === 0) return null;

  function showNewPosts() {
    // Drop every cached `posts(...)` list. Active queries notice the
    // missing data and refetch automatically.
    client.cache.evict({ id: 'ROOT_QUERY', fieldName: 'posts' });
    client.cache.gc();
    setPending([]);
  }

  return (
    <div className="banner" role="status">
      <span style={{ flex: 1 }}>
        {pending.length === 1
          ? `New post: “${pending[0].title}” by ${pending[0].author.name}`
          : `${pending.length} new posts`}
      </span>
      <button onClick={showNewPosts}>Show</button>
    </div>
  );
}
