import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { BookOpen, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { APP_CONFIG } from '../lib/config';
import { DEMO_USERS } from '../services/demoData';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid college email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginForm = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { login, isDemoMode, quickSwitchDemoUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/explore';
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setSubmitting(true);
    try {
      await login(data.email, data.password);
      toast.success('Welcome back to CampusSwap!');
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to log in');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-page flex min-h-[75vh] items-center justify-center py-12">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-border bg-surface shadow-card md:grid-cols-12">
        {/* Left editorial panel */}
        <div className="hidden flex-col justify-between bg-plum p-8 text-ivory md:col-span-5 md:flex">
          <div>
            <Link to="/" className="inline-flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-terracotta text-white">
                <BookOpen className="h-4 w-4" />
              </div>
              <span className="font-serif text-lg font-bold">{APP_CONFIG.appName}</span>
            </Link>
            <h2 className="mt-8 font-serif text-3xl font-semibold leading-snug">
              Good to see you back on campus.
            </h2>
            <p className="mt-3 text-sm text-ivory/80">
              Sign in with your @{APP_CONFIG.allowedEmailDomain} account to message sellers, save items, and manage your listings.
            </p>
          </div>
          <img
            src="/images/editorial-desk.jpg"
            alt="Campus desk"
            className="mt-8 h-44 w-full rounded-2xl object-cover opacity-90"
          />
        </div>

        {/* Form */}
        <div className="p-8 md:col-span-7 md:p-10">
          <h1 className="font-serif text-3xl font-semibold text-ink">Log in</h1>
          <p className="mt-1 text-sm text-ink-muted">
            New here?{' '}
            <Link to="/signup" className="font-semibold text-terracotta-dark hover:underline">
              Create a student account
            </Link>
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="label-text">College Email</label>
              <input
                id="email"
                type="email"
                placeholder={`you@${APP_CONFIG.allowedEmailDomain}`}
                className="input-field"
                {...register('email')}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-terracotta-dark">{errors.email.message}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="label-text">Password</label>
                <Link
                  to="/forgot-password"
                  className="mb-1.5 text-xs font-medium text-plum hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                id="password"
                type="password"
                placeholder="Enter your password"
                className="input-field"
                {...register('password')}
              />
              {errors.password && (
                <p className="mt-1 text-xs text-terracotta-dark">{errors.password.message}</p>
              )}
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              {submitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          {isDemoMode && (
            <div className="mt-7 rounded-2xl border border-border bg-sand/70 p-4">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-plum">
                <Sparkles className="h-3.5 w-3.5 text-terracotta" />
                Quick Demo Accounts (One-Click)
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    quickSwitchDemoUser(DEMO_USERS[0].id);
                    navigate(from, { replace: true });
                  }}
                  className="rounded-xl border border-border-strong bg-surface px-3 py-2 text-left text-xs transition-colors hover:bg-ivory"
                >
                  <p className="font-semibold text-ink">Ananya Sharma</p>
                  <p className="text-ink-muted">Student · CS 3rd Year</p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    quickSwitchDemoUser(DEMO_USERS[5].id);
                    navigate('/admin', { replace: true });
                  }}
                  className="rounded-xl border border-border-strong bg-surface px-3 py-2 text-left text-xs transition-colors hover:bg-ivory"
                >
                  <p className="font-semibold text-plum">Vikram Rao</p>
                  <p className="text-ink-muted">Admin Moderator</p>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
