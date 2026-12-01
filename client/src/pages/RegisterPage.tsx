import { useState, type FormEvent } from 'react';
import { useMutation } from '@apollo/client/react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../auth/AuthContext';
import { REGISTER } from '../graphql/auth';
import { errorMessage } from '../lib/errors';

export function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const { login } = useAuth();
  const navigate = useNavigate();
  const [register, { loading, error }] = useMutation(REGISTER);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      const { data } = await register({ variables: { input: form } });
      if (data) {
        await login(data.register.accessToken);
        void navigate('/', { replace: true });
      }
    } catch {
      /* rendered below */
    }
  }

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <form className="card stack" onSubmit={onSubmit} style={{ maxWidth: 420 }}>
      <h2>Create an account</h2>
      <input placeholder="Name" value={form.name} onChange={set('name')} />
      <input type="email" placeholder="Email" value={form.email} onChange={set('email')} />
      <input type="password" placeholder="Password (8+ chars)" value={form.password} onChange={set('password')} />
      <button type="submit" disabled={loading}>{loading ? 'Creating…' : 'Register'}</button>
      {error && <p className="error">{errorMessage(error)}</p>}
      <p className="muted">Have an account? <Link to="/login">Log in</Link></p>
    </form>
  );
}
