import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
  UserIcon,
} from '../components/Icons';

/**
 * Registration page creating standard USER accounts via POST /api/auth/register.
 */
export function RegisterPage() {
  const navigate = useNavigate();

  const [name, setName] = useState('');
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
      await authApi.register({ name, email, password });
      navigate('/login', {
        replace: true,
        state: { registeredMessage: 'Account created! Please sign in.' },
      });
    } catch (err) {
      if (err instanceof ApiError || err instanceof Error) {
        setError(err.message);
      } else {
        setError('Unable to create account. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 text-sm text-slate-900 placeholder-slate-400 transition focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/15';

  return (
    <AuthCardShell
      title="Create account"
      subtitle="Join TicketBox to browse upcoming events and book seats."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <ErrorMessage message={error} />

        <div>
          <label htmlFor="register-name" className="block text-sm font-semibold text-slate-700">
            Full Name
          </label>
          <div className="relative">
            <UserIcon className="pointer-events-none absolute top-1/2 left-3.5 mt-0.75 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="register-name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alice Sharma"
              className={`${inputClass} pr-3.5`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="register-email" className="block text-sm font-semibold text-slate-700">
            Email address
          </label>
          <div className="relative">
            <MailIcon className="pointer-events-none absolute top-1/2 left-3.5 mt-0.75 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="register-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alice@example.com"
              className={`${inputClass} pr-3.5`}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="register-password"
            className="block text-sm font-semibold text-slate-700"
          >
            Password
          </label>
          <div className="relative">
            <LockIcon className="pointer-events-none absolute top-1/2 left-3.5 mt-0.75 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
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
          <span>{isSubmitting ? 'Creating account...' : 'Create account'}</span>
          {!isSubmitting && <ArrowRightIcon className="h-4 w-4" />}
        </button>
      </form>
    </AuthCardShell>
  );
}
