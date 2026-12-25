import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, MailCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { ACADEMIC_YEARS, APP_CONFIG, DEPARTMENTS } from '../lib/config';
import { AcademicYear } from '../types';
import { isValidCollegeEmail } from '../utils/format';

const signupSchema = z
  .object({
    fullName: z.string().min(2, 'Please enter your full name'),
    email: z
      .string()
      .email('Please enter a valid email address')
      .refine(
        (val) => isValidCollegeEmail(val, APP_CONFIG.allowedEmailDomain),
        `Must be a @${APP_CONFIG.allowedEmailDomain} college email`
      ),
    department: z.string().min(1, 'Select your department'),
    academicYear: z.string().min(1, 'Select your academic year'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type SignupForm = z.infer<typeof signupSchema>;

export function SignupPage() {
  const { signup, isDemoMode } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      department: DEPARTMENTS[0],
      academicYear: ACADEMIC_YEARS[0],
    },
  });

  const onSubmit = async (data: SignupForm) => {
    setSubmitting(true);
    try {
      const res = await signup({
        fullName: data.fullName,
        email: data.email,
        password: data.password,
        department: data.department,
        academicYear: data.academicYear as AcademicYear,
      });
      if (res.needsVerification) {
        setVerificationSent(true);
        toast.success('Verification email sent! Please check your campus inbox.');
      } else {
        toast.success('Account created! Email stays marked as unverified in local mode.');
        navigate('/explore');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Signup failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (verificationSent) {
    return (
      <div className="container-page flex min-h-[70vh] items-center justify-center py-12">
        <div className="w-full max-w-md rounded-3xl border border-border bg-surface p-8 text-center shadow-card">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-light text-sage-dark">
            <MailCheck className="h-7 w-7" />
          </div>
          <h1 className="font-serif text-2xl font-semibold text-ink">Verify your college email</h1>
          <p className="mt-2 text-sm text-ink-muted">
            We sent a verification link to your @{APP_CONFIG.allowedEmailDomain} inbox. Click the link to confirm your student status and start trading on {APP_CONFIG.appName}.
          </p>
          <Link to="/login" className="btn-primary mt-6 w-full">
            Return to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page flex min-h-[75vh] items-center justify-center py-12">
      <div className="w-full max-w-xl rounded-3xl border border-border bg-surface p-8 shadow-card sm:p-10">
        <h1 className="font-serif text-3xl font-semibold text-ink">Join {APP_CONFIG.appName}</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Exclusively for students of {APP_CONFIG.collegeName}. Already have an account?{' '}
          <Link to="/login" className="font-semibold text-terracotta-dark hover:underline">
            Log in
          </Link>
        </p>

        {isDemoMode && (
          <div className="mt-4 flex items-start gap-2 rounded-2xl border border-marigold bg-marigold-light/60 px-4 py-3 text-xs text-ink">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-marigold-dark" />
            <span>
              In local mode, new accounts stay marked as <strong>unverified</strong> since no email backend is connected.
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label htmlFor="fullName" className="label-text">Full Name</label>
            <input id="fullName" className="input-field" placeholder="e.g. Aarav Kulkarni" {...register('fullName')} />
            {errors.fullName && <p className="mt-1 text-xs text-terracotta-dark">{errors.fullName.message}</p>}
          </div>

          <div>
            <label htmlFor="email" className="label-text">College Email (@{APP_CONFIG.allowedEmailDomain})</label>
            <input
              id="email"
              type="email"
              className="input-field"
              placeholder={`aarav.k@${APP_CONFIG.allowedEmailDomain}`}
              {...register('email')}
            />
            {errors.email && <p className="mt-1 text-xs text-terracotta-dark">{errors.email.message}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="department" className="label-text">Department</label>
              <select id="department" className="input-field" {...register('department')}>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="academicYear" className="label-text">Academic Year</label>
              <select id="academicYear" className="input-field" {...register('academicYear')}>
                {ACADEMIC_YEARS.map((yr) => (
                  <option key={yr} value={yr}>{yr}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="password" className="label-text">Password</label>
              <input id="password" type="password" className="input-field" placeholder="Min. 6 characters" {...register('password')} />
              {errors.password && <p className="mt-1 text-xs text-terracotta-dark">{errors.password.message}</p>}
            </div>
            <div>
              <label htmlFor="confirmPassword" className="label-text">Confirm Password</label>
              <input id="confirmPassword" type="password" className="input-field" placeholder="Repeat password" {...register('confirmPassword')} />
              {errors.confirmPassword && <p className="mt-1 text-xs text-terracotta-dark">{errors.confirmPassword.message}</p>}
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
            {submitting ? 'Creating account...' : 'Create Student Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
