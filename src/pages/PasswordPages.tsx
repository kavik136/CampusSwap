import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { api } from '../services/api';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api.requestPasswordReset(email);
      setSent(true);
      toast.success('Check your inbox for the reset link (simulated locally).');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not send reset email.');
    }
  };

  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-12">
      <div className="w-full max-w-md rounded-3xl border border-border bg-surface p-8 shadow-card">
        <h1 className="font-serif text-2xl font-semibold text-ink">Forgot password</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Enter your college email and we’ll send a reset link.
        </p>

        {sent ? (
          <div className="mt-6 rounded-2xl bg-sage-light/70 p-4 text-sm text-ink">
            Reset instructions have been prepared for <strong>{email}</strong>.
            <div className="mt-4 flex flex-col gap-2">
              <Link to="/reset-password" className="btn-secondary w-full">
                Continue to Reset Password
              </Link>
              <Link to="/login" className="btn-ghost w-full">
                Back to Login
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="reset-email" className="label-text">College Email</label>
              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="you@campus.edu"
              />
            </div>
            <button type="submit" className="btn-primary w-full">
              Send Reset Link
            </button>
            <Link to="/login" className="btn-ghost w-full">
              Back to Login
            </Link>
          </form>
        )}
      </div>
    </div>
  );
}

export function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 6) return toast.error('Password must be at least 6 characters.');
    if (password !== confirm) return toast.error('Passwords do not match.');
    try {
      await api.updatePassword(password);
      setDone(true);
      toast.success('Password updated successfully!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update password.');
    }
  };

  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-12">
      <div className="w-full max-w-md rounded-3xl border border-border bg-surface p-8 shadow-card">
        <h1 className="font-serif text-2xl font-semibold text-ink">Set a new password</h1>
        {done ? (
          <div className="mt-6 space-y-4 text-sm text-ink-muted">
            <p>Your password has been updated. You can now sign in.</p>
            <Link to="/login" className="btn-primary w-full">
              Go to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="new-pw" className="label-text">New Password</label>
              <input
                id="new-pw"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="confirm-pw" className="label-text">Confirm Password</label>
              <input
                id="confirm-pw"
                type="password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="input-field"
              />
            </div>
            <button type="submit" className="btn-primary w-full">
              Update Password
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
