import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <header className="w-full max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        <Link to="/" className="font-serif text-xl font-semibold tracking-tight text-ink">
          Ledger
        </Link>
        <Link to="/signup" className="text-sm font-medium text-olive hover:underline">
          Create account
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 pb-16">
        <div className="w-full max-w-sm">
          <div className="text-center mb-7">
            <h1 className="font-serif text-3xl font-medium text-ink">Welcome back.</h1>
            <p className="text-sm text-muted mt-1.5">Sign in to your Ledger account.</p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-white border border-border rounded-xl p-6 shadow-xs space-y-4"
          >
            {error && (
              <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="login-email" className="block text-xs font-medium text-ink mb-1.5">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3 py-2 text-sm bg-cream/60 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-olive/25 focus:border-olive"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-medium text-ink mb-1.5">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2 text-sm bg-cream/60 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-olive/25 focus:border-olive"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 text-sm font-medium bg-olive text-white rounded-lg hover:bg-olive-hover disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'Signing in...' : 'Sign in'}
            </button>

            <p className="text-center text-xs text-muted pt-1">
              Don&apos;t have an account?{' '}
              <Link to="/signup" className="font-medium text-olive hover:underline">
                Sign up
              </Link>
            </p>
          </form>
        </div>
      </main>
    </div>
  );
}
