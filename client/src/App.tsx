import { BrowserRouter, Link, NavLink, Route, Routes } from 'react-router';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { RequireAuth } from './auth/RequireAuth';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { MyPostsPage } from './pages/MyPostsPage';
import { PostPage } from './pages/PostPage';
import { RegisterPage } from './pages/RegisterPage';

function TopNav() {
  const { user, logout } = useAuth();
  return (
    <nav className="top">
      <Link to="/"><strong>DevNotes</strong></Link>
      <NavLink to="/">Home</NavLink>
      {user && <NavLink to="/me">My posts</NavLink>}
      <span className="spacer" />
      {user ? (
        <>
          <span className="muted">Hi, {user.name}{user.role === 'ADMIN' ? ' (admin)' : ''}</span>
          <button className="secondary" onClick={() => void logout()}>Log out</button>
        </>
      ) : (
        <NavLink to="/login">Log in</NavLink>
      )}
    </nav>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <TopNav />
        <main className="container">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/posts/:id" element={<PostPage />} />
            <Route path="/me" element={<RequireAuth><MyPostsPage /></RequireAuth>} />
            <Route path="*" element={<p>Page not found.</p>} />
          </Routes>
        </main>
      </AuthProvider>
    </BrowserRouter>
  );
}
