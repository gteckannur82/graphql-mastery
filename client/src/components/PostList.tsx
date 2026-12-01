import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { NetworkStatus } from '@apollo/client';
import { useAuth } from '../auth/AuthContext';
import type { GetPostsQueryVariables } from '../gql/graphql';
import { GET_POSTS } from '../graphql/posts';
import { errorMessage } from '../lib/errors';
import { useDebounced } from '../lib/useDebounced';
import { PostCard } from './PostCard';

const PAGE_SIZE = 10;

type Props = {
  variables?: Omit<GetPostsQueryVariables, 'skip' | 'take' | 'search'>;
  infinite?: boolean;
};

export function PostList({ variables = {}, infinite = false }: Props) {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounced(search.trim(), 300);

  const { data, loading, error, fetchMore, networkStatus } = useQuery(GET_POSTS, {
    variables: { ...variables, take: PAGE_SIZE, skip: 0, search: debouncedSearch || undefined },
    notifyOnNetworkStatusChange: true, // so `networkStatus` reports fetchMore
  });

  const items = data?.posts.items ?? [];
  const hasMore = data?.posts.hasMore ?? false;
  const loadingMore = networkStatus === NetworkStatus.fetchMore;

  function loadMore() {
    if (!hasMore || loadingMore) return;
    // only the changed variable; the rest are reused from the original query
    void fetchMore({ variables: { skip: items.length } });
  }

  // Infinite scroll: load more when the sentinel scrolls into view
  const sentinel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!infinite || !sentinel.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { rootMargin: '200px' },
    );
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  });

  return (
    <section>
      <input
        type="search"
        placeholder="Search posts…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ width: '100%', margin: '8px 0' }}
      />

      {loading && !data && <p>Loading posts…</p>}
      {error && <p className="error">{errorMessage(error)}</p>}

      {data && (
        <p className="muted">
          Showing {items.length} of {data.posts.totalCount}
          {debouncedSearch && <> matching “{debouncedSearch}”</>}
        </p>
      )}

      {items.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          canEdit={!!user && (user.id === post.author.id || user.role === 'ADMIN')}
        />
      ))}

      {hasMore && !infinite && (
        <button className="secondary" onClick={loadMore} disabled={loadingMore} style={{ width: '100%' }}>
          {loadingMore ? 'Loading…' : 'Load more'}
        </button>
      )}
      {infinite && <div ref={sentinel} style={{ height: 1 }} />}
      {infinite && loadingMore && <p className="muted">Loading more…</p>}
    </section>
  );
}
