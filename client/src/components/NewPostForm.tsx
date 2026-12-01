import { useState, type FormEvent } from 'react';
import { useMutation } from '@apollo/client/react';
import type { PostStatus } from '../gql/graphql';
import { CREATE_POST } from '../graphql/posts';
import { errorMessage } from '../lib/errors';

export function NewPostForm() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<PostStatus>('PUBLISHED');

  const [createPost, { loading, error }] = useMutation(CREATE_POST, {
    update(cache) {
      // forget every cached posts list; visible lists refetch from page 1
      cache.evict({ id: 'ROOT_QUERY', fieldName: 'posts' });
      cache.gc();
    },
  });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      await createPost({ variables: { input: { title, content, status } } });
      setTitle('');
      setContent('');
    } catch {
      /* shown below via `error` */
    }
  }

  return (
    <form className="card stack" onSubmit={onSubmit}>
      <h3>New post</h3>
      <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
      <textarea
        placeholder="Write something (10+ characters)…"
        rows={4}
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />
      <div className="row">
        <select value={status} onChange={(e) => setStatus(e.target.value as PostStatus)}>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Draft</option>
        </select>
        <button type="submit" disabled={loading}>{loading ? 'Saving…' : 'Create post'}</button>
      </div>
      {error && <p className="error">{errorMessage(error)}</p>}
    </form>
  );
}
