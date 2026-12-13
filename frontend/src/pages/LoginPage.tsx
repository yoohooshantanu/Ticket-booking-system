import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authApi } from '../api/authApi';
import { ApiError } from '../api/client';
import { AuthCardShell } from '../components/AuthCardShell';
import { ErrorMessage } from '../components/ErrorMessage';
import {
  ArrowRightIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
} from '../components/Icons';
import { useAuth } from '../hooks/useAuth';

interface LocationState {
  from?: { pathname?: string };
  registeredMessage?: string;
}

/**
 * Login page authenticating users against POST /api/auth/login and storing JWT session state.
 */
export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as LocationState | null) ?? null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await authApi.login({ email, password });
      login(response.token, response.user);
      const destination = state?.from?.pathname || '/';
      navigate(destination, { replace: true });
    } catch (err) {
      if (err instanceof ApiError || err instanceof Error) {
        setError(err.message);
      } else {
        setError('Unable to sign in. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 text-sm text-slate-900 placeholder-slate-400 transition focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/15';

  return (
    <AuthCardShell
      title="Sign in to TicketBox"
      subtitle="Access upcoming events, book tickets, and manage your reservations."
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-semibold text-indigo-600 hover:text-indigo-700">
            Create one
          </Link>
        </>
      }
    >
      {state?.registeredMessage && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          {state.registeredMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <ErrorMessage message={error} />

        <div>
          <label htmlFor="login-email" className="block text-sm font-semibold text-slate-700">
            Email address
          </label>
          <div className="relative">
            <MailIcon className="pointer-events-none absolute top-1/2 left-3.5 mt-0.75 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={`${inputClass} pr-3.5`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="login-password" className="block text-sm font-semibold text-slate-700">
            Password
          </label>
          <div className="relative">
            <LockIcon className="pointer-events-none absolute top-1/2 left-3.5 mt-0.75 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className={`${inputClass} pr-10`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label="Toggle visibility"
              aria-pressed={showPassword}
              className="absolute top-1/2 right-2.5 mt-0.75 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {showPassword ? (
                <EyeOffIcon className="h-4 w-4" />
              ) : (
                <EyeIcon className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-60"
        >
          <span>{isSubmitting ? 'Signing in...' : 'Sign in to account'}</span>
          {!isSubmitting && <ArrowRightIcon className="h-4 w-4" />}
        </button>
      </form>
    </AuthCardShell>
  );
}
