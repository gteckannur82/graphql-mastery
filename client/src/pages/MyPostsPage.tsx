import { useAuth } from '../auth/AuthContext';
import { PostList } from '../components/PostList';

export function MyPostsPage() {
  const { user } = useAuth();
  if (!user) return null; // RequireAuth guarantees a user; this satisfies TypeScript
  return (
    <>
      <h1>My posts</h1>
      <p className="muted">Signed in as {user.email}</p>
      <PostList variables={{ authorId: user.id }} />
    </>
  );
}
