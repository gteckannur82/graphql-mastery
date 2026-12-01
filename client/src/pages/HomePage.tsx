import { useAuth } from '../auth/AuthContext';
import { NewPostForm } from '../components/NewPostForm';
import { NewPostsBanner } from '../components/NewPostsBanner';
import { PostList } from '../components/PostList';

export function HomePage() {
  const { user } = useAuth();
  return (
    <>
      <h1>Latest posts</h1>
      {user && <NewPostForm />}
      <NewPostsBanner />
      <PostList infinite />
    </>
  );
}
