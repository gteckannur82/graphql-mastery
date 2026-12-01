import { useState, type FormEvent } from 'react';
import { useMutation } from '@apollo/client/react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../auth/AuthContext';
import { LOGIN } from '../graphql/auth';
import { errorMessage } from '../lib/errors';

export function LoginPage() {
  const [email, setEmail] = useState('ada@example.com');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const [loginMutation, { loading, error }] = useMutation(LOGIN);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      const { data } = await loginMutation({ variables: { input: { email, password } } });
      if (data) {
        await login(data.login.accessToken);
        void navigate(from, { replace: true });
      }
    } catch {
      /* rendered below */
    }
  }

  return (
    <form className="card stack" onSubmit={onSubmit} style={{ maxWidth: 420 }}>
      <h2>Log in</h2>
      <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
      <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
      <button type="submit" disabled={loading}>{loading ? 'Logging in…' : 'Log in'}</button>
      {error && <p className="error">{errorMessage(error)}</p>}
      <p className="muted">No account? <Link to="/register">Register</Link></p>
    </form>
  );
}
