import { useQuery } from '@apollo/client/react';
import { useParams } from 'react-router';
import { GET_POST } from '../graphql/posts';
import { errorMessage } from '../lib/errors';

export function PostPage() {
  const { id = '' } = useParams();
  const { data, loading, error } = useQuery(GET_POST, { variables: { id } });
  if (loading) return <p>Loading…</p>;
  if (error) return <p className="error">{errorMessage(error)}</p>;
  if (!data?.post) return <p>Post not found.</p>;
  const { post } = data;
  return (
    <article>
      <h1>{post.title}</h1>
      <p className="muted">
        by {post.author.name} · {post.views} views · {post.status}
      </p>
      <p style={{ whiteSpace: 'pre-wrap' }}>{post.content}</p>
    </article>
  );
}
