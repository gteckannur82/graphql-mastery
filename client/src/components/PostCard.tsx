import { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { Link } from 'react-router';
import type { PostCardFieldsFragment, PostStatus } from '../gql/graphql';
import { DELETE_POST, SET_POST_STATUS } from '../graphql/posts';
import { errorMessage } from '../lib/errors';

export function PostCard({ post, canEdit = true }: { post: PostCardFieldsFragment; canEdit?: boolean }) {
  const [error, setError] = useState<string | null>(null);
  const [setStatus] = useMutation(SET_POST_STATUS);
  const [deletePost, { loading: deleting }] = useMutation(DELETE_POST);

  const nextStatus: PostStatus = post.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';

  async function toggleStatus() {
    setError(null);
    try {
      await setStatus({
        variables: { id: post.id, status: nextStatus },
        // Pretend the server already said yes → UI updates instantly.
        // If the server fails, Apollo rolls this back automatically.
        optimisticResponse: {
          __typename: 'Mutation',
          updatePost: { __typename: 'Post', id: post.id, status: nextStatus },
        },
      });
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  async function remove() {
    if (!confirm(`Delete "${post.title}"?`)) return;
    setError(null);
    try {
      await deletePost({
        variables: { id: post.id },
        // deletePost returns a Boolean, so Apollo can't update the cache by itself.
        // We remove the Post object; lists that referenced it drop it automatically.
        update(cache, { data }) {
          if (data?.deletePost) {
            cache.evict({ id: cache.identify({ __typename: 'Post', id: post.id }) });
            cache.gc();
          }
        },
      });
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  return (
    <article className="card">
      <div className="row">
        <h3 style={{ flex: 1 }}>
          <Link to={`/posts/${post.id}`}>{post.title}</Link>
        </h3>
        <span className={`badge ${post.status}`}>{post.status}</span>
      </div>
      <p className="muted">
        by {post.author.name} · {new Date(post.createdAt).toLocaleDateString()} ·{' '}
        {post.readingTimeMinutes} min read
      </p>
      <p>{post.excerpt}</p>
      {canEdit && (
        <div className="row">
          <button className="secondary" onClick={toggleStatus}>
            {post.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
          </button>
          <button className="secondary" onClick={remove} disabled={deleting}>
            Delete
          </button>
        </div>
      )}
      {error && <p className="error">{error}</p>}
    </article>
  );
}
