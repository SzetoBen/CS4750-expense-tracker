import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setSubmitting(true);
    try {
      await signup(name.trim(), email.trim(), password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to create account');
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
        <Link to="/login" className="text-sm font-medium text-olive hover:underline">
          Sign in
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 pb-16">
        <div className="w-full max-w-sm">
          <div className="text-center mb-7">
            <h1 className="font-serif text-3xl font-medium text-ink">Start tracking.</h1>
            <p className="text-sm text-muted mt-1.5">Create your free account today.</p>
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
              <label htmlFor="signup-name" className="block text-xs font-medium text-ink mb-1.5">
                Full name
              </label>
              <input
                id="signup-name"
                type="text"
                required
                maxLength={100}
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Smith"
                className="w-full px-3 py-2 text-sm bg-cream/60 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-olive/25 focus:border-olive"
              />
            </div>

            <div>
              <label htmlFor="signup-email" className="block text-xs font-medium text-ink mb-1.5">
                Email address
              </label>
              <input
                id="signup-email"
                type="email"
                required
                maxLength={255}
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3 py-2 text-sm bg-cream/60 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-olive/25 focus:border-olive"
              />
            </div>

            <div>
              <label htmlFor="signup-password" className="block text-xs font-medium text-ink mb-1.5">
                Password
              </label>
              <input
                id="signup-password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full px-3 py-2 text-sm bg-cream/60 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-olive/25 focus:border-olive"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 text-sm font-medium bg-olive text-white rounded-lg hover:bg-olive-hover disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'Creating account...' : 'Create account'}
            </button>

            <p className="text-center text-xs text-muted pt-1">
              Already have an account?{' '}
              <Link to="/login" className="font-medium text-olive hover:underline">
                Sign in
              </Link>
            </p>
          </form>
        </div>
      </main>
    </div>
  );
}
