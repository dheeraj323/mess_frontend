'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSignIn, useSignUp, useUser, useClerk } from '@clerk/nextjs';
import { z } from 'zod';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import {
  Utensils,
  Lock,
  User,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  Home,
  CheckCircle2,
  UserPlus,
  LogIn,
  ShieldCheck,
  Phone,
  Building2,
} from 'lucide-react';

// Single Unified Zod Validation Schemas
export const signInSchema = z.object({
  identifier: z.string().min(1, 'Email or User ID is required'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().default(true),
});

export const signUpSchema = z
  .object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters'),
    email: z
      .string()
      .min(1, 'Email address is required')
      .email('Please enter a valid email address'),
    phoneNumber: z
      .string()
      .min(1, 'Phone number is required')
      .min(8, 'Please enter a valid phone number'),
    rollNumber: z.string().min(2, 'Student ID / User ID is required'),
    hostel: z.string().min(1, 'Hostel block is required'),
    roomNumber: z.string().min(1, 'Room number is required'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    agreeTerms: z.boolean().refine((val) => val === true, {
      message: 'You must accept the terms and regulations to register',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type SignInFormData = z.infer<typeof signInSchema>;
export type SignUpFormData = z.infer<typeof signUpSchema>;

function formatClerkError(error: unknown, fallback: string): string {
  if (!error || typeof error !== 'object') return fallback;

  const candidate = error as {
    longMessage?: unknown;
    message?: unknown;
    errors?: Array<{ longMessage?: unknown; message?: unknown }>;
  };
  const firstError = Array.isArray(candidate.errors) ? candidate.errors[0] : undefined;
  const message = firstError?.longMessage ?? firstError?.message ?? candidate.longMessage ?? candidate.message;
  return typeof message === 'string' && message.trim() ? message : fallback;
}

interface AuthPageProps {
  initialMode?: 'signin' | 'signup';
}

function AuthFormContent({ initialMode }: AuthPageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dashboardPath = '/dashboard/student';

  const navigateToDashboard = () => {
    router.replace(dashboardPath);
  };

  const queryMode = searchParams.get('mode');
  const [mode, setMode] = useState<'signin' | 'signup'>(
    initialMode || (queryMode === 'signup' ? 'signup' : 'signin')
  );

  // Form State Objects
  const [signInForm, setSignInForm] = useState<SignInFormData>({
    identifier: '',
    password: '',
    rememberMe: true,
  });

  const [signUpForm, setSignUpForm] = useState<SignUpFormData>({
    fullName: '',
    email: '',
    phoneNumber: '',
    rollNumber: '',
    hostel: '',
    roomNumber: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  });

  // UI state
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [isSignInLoading, setIsSignInLoading] = useState(false);
  const [isSignUpLoading, setIsSignUpLoading] = useState(false);
  const [signUpSuccess, setSignUpSuccess] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Forgot Password Modal State
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetStep, setResetStep] = useState<'email' | 'code' | 'password' | 'done'>('email');
  const [resetError, setResetError] = useState('');
  const [isResetLoading, setIsResetLoading] = useState(false);

  // Email Verification State
  const [verifyingEmail, setVerifyingEmail] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [verificationError, setVerificationError] = useState('');

  // Device Trust / MFA Verification State
  const [needsDeviceTrust, setNeedsDeviceTrust] = useState(false);
  const [deviceTrustCode, setDeviceTrustCode] = useState('');
  const [deviceTrustError, setDeviceTrustError] = useState('');

  // Generic Form Change Handlers
  const handleSignInChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setSignInForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSignUpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setSignUpForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  // Clerk v7 hooks
  const { isLoaded, isSignedIn, user } = useUser();
  const { signOut } = useClerk();
  const { signIn } = useSignIn();
  const { signUp } = useSignUp();

  // Redirect authenticated user to dashboard automatically
  useEffect(() => {
    if (isLoaded && isSignedIn) {
      router.replace(dashboardPath);
    }
  }, [isLoaded, isSignedIn, router]);

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3 text-slate-500 text-xs font-semibold">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span>Checking authentication status...</span>
        </div>
      </div>
    );
  }

  if (isLoaded && isSignedIn) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-md text-center max-w-sm w-full space-y-4 animate-in fade-in">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto shadow-xs">
            <Utensils className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-lg">You are already signed in</h3>
            <p className="text-xs text-slate-500 mt-1">
              Logged in as <span className="font-semibold text-slate-700">{user?.primaryEmailAddress?.emailAddress || user?.fullName || 'Active Session'}</span>
            </p>
          </div>
          <div className="pt-2 flex flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              size="md"
              fullWidth
              onClick={() => signOut({ redirectUrl: '/login' })}
            >
              Sign Out
            </Button>
            <Button
              variant="primary"
              size="md"
              fullWidth
              onClick={() => router.replace(dashboardPath)}
            >
              Go to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ─── Sign In Handler (Clerk v7) ───
  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = signInSchema.safeParse(signInForm);
    if (!result.success) {
      const formattedErrors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        if (issue.path[0]) {
          formattedErrors[issue.path[0].toString()] = issue.message;
        }
      });
      setErrors(formattedErrors);
      return;
    }

    setIsSignInLoading(true);
    try {
      if (!signIn) {
        setIsSignInLoading(false);
        return;
      }

      const { error } = await signIn.password({
        identifier: signInForm.identifier,
        password: signInForm.password,
      });

      if (error) {
        setErrors({ password: formatClerkError(error, 'Invalid email or password') });
        return;
      }

      if (signIn.status === 'complete') {
        const { error: finalizeError } = await signIn.finalize();
        if (finalizeError) {
          setErrors({ identifier: formatClerkError(finalizeError, 'Could not complete sign in') });
          return;
        }
        navigateToDashboard();
      } else if (signIn.status === 'needs_second_factor') {
        // MFA required — not handled in this basic flow
        setErrors({ identifier: 'Multi-factor authentication is required but not yet supported in this UI.' });
      } else if (signIn.status === 'needs_client_trust') {
        // Device Trust — send email code for verification
        const emailCodeFactor = signIn.supportedSecondFactors?.find(
          (factor) => factor.strategy === 'email_code',
        );
        if (emailCodeFactor) {
          await signIn.mfa.sendEmailCode();
        }
        setNeedsDeviceTrust(true);
      } else {
        setErrors({ identifier: `Authentication status: ${signIn.status}. Please check your credentials.` });
      }
    } catch (err: unknown) {
      const msg = formatClerkError(err, 'Invalid email or password');
      setErrors({ identifier: msg });
    } finally {
      setIsSignInLoading(false);
    }
  };

  // ─── Device Trust / MFA Verification Handler ───
  const handleDeviceTrustVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeviceTrustError('');
    setIsSignInLoading(true);

    try {
      if (!signIn) return;

      const { error } = await signIn.mfa.verifyEmailCode({ code: deviceTrustCode });
      if (error) {
        setDeviceTrustError(formatClerkError(error, 'Invalid verification code'));
        setIsSignInLoading(false);
        return;
      }

      if (signIn.status === 'complete') {
        const { error: finalizeError } = await signIn.finalize();
        if (finalizeError) {
          setErrors({ identifier: formatClerkError(finalizeError, 'Could not complete sign in') });
          return;
        }
        navigateToDashboard();
      } else {
        setDeviceTrustError('Verification incomplete. Please try again.');
      }
    } catch (err: unknown) {
      setDeviceTrustError(formatClerkError(err, 'Verification failed'));
    } finally {
      setIsSignInLoading(false);
    }
  };

  // ─── Sign Up Handler (Clerk v7) ───
  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = signUpSchema.safeParse(signUpForm);
    if (!result.success) {
      const formattedErrors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        if (issue.path[0]) {
          formattedErrors[issue.path[0].toString()] = issue.message;
        }
      });
      setErrors(formattedErrors);
      return;
    }

    setIsSignUpLoading(true);
    try {
      if (!signUp) {
        setIsSignUpLoading(false);
        return;
      }

      const nameParts = signUpForm.fullName.trim().split(' ');
      const firstName = nameParts[0] || signUpForm.fullName;
      const lastName = nameParts.slice(1).join(' ') || undefined;

      const { error } = await signUp.create({
        emailAddress: signUpForm.email,
        password: signUpForm.password,
        firstName,
        lastName,
        unsafeMetadata: {
          rollNumber: signUpForm.rollNumber,
          hostel: signUpForm.hostel,
          roomNumber: signUpForm.roomNumber,
          phoneNumber: signUpForm.phoneNumber,
        },
      });

      if (error) {
        const msg = formatClerkError(error, 'Registration failed');
        const field = msg.toLowerCase().includes('password') ? 'password' : 'email';
        setErrors({ [field]: msg });
        return;
      }

      // A complete signup is already ready to finalize; requesting verification here
      // causes Clerk to reject the flow with a misleading error.
      if (signUp.status === 'complete') {
        const { error: finalizeError } = await signUp.finalize();
        if (finalizeError) {
          setErrors({ email: formatClerkError(finalizeError, 'Could not complete registration') });
          return;
        }
        navigateToDashboard();
        setSignUpSuccess(true);
      } else if (
        signUp.status === 'missing_requirements' &&
        signUp.unverifiedFields?.includes('email_address')
      ) {
        const { error: verificationError } = await signUp.verifications.sendEmailCode();
        if (verificationError) {
          setErrors({ email: formatClerkError(verificationError, 'Could not send verification code') });
          return;
        }
        setVerifyingEmail(true);
      } else {
        setErrors({ email: `Registration status: ${signUp.status}` });
      }
    } catch (err: unknown) {
      const msg = formatClerkError(err, 'Registration failed');
      setErrors({ email: msg });
    } finally {
      setIsSignUpLoading(false);
    }
  };

  // ─── Email Verification Handler (Clerk v7) ───
  const handleVerifyEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerificationError('');
    setIsSignUpLoading(true);

    try {
      if (!signUp) return;

      const { error } = await signUp.verifications.verifyEmailCode({
        code: verificationCode,
      });

      if (error) {
        setVerificationError(formatClerkError(error, 'Invalid verification code'));
        setIsSignUpLoading(false);
        return;
      }

      if (signUp.status === 'complete') {
        const { error: finalizeError } = await signUp.finalize();
        if (finalizeError) {
          setErrors({ email: formatClerkError(finalizeError, 'Could not complete registration') });
          return;
        }
        navigateToDashboard();
        setSignUpSuccess(true);
        setVerifyingEmail(false);
      } else {
        setVerificationError('Verification incomplete. Please check code.');
      }
    } catch (err: unknown) {
      setVerificationError(formatClerkError(err, 'Invalid verification code'));
    } finally {
      setIsSignUpLoading(false);
    }
  };


  // ─── Forgot Password Handler (Clerk v7) ───
  const handleForgotSendCode = async () => {
    if (!resetEmail || !resetEmail.includes('@')) {
      setResetError('Please enter a valid email address');
      return;
    }
    setResetError('');
    setIsResetLoading(true);

    try {
      if (!signIn) return;

      const { error: createError } = await signIn.create({
        identifier: resetEmail,
      });
      if (createError) {
        setResetError(formatClerkError(createError, 'Could not find account'));
        setIsResetLoading(false);
        return;
      }

      const { error: sendError } = await signIn.resetPasswordEmailCode.sendCode();
      if (sendError) {
        setResetError(formatClerkError(sendError, 'Failed to send reset code'));
        setIsResetLoading(false);
        return;
      }

      setResetStep('code');
    } catch (err: unknown) {
      setResetError(formatClerkError(err, 'Failed to send reset code'));
    } finally {
      setIsResetLoading(false);
    }
  };

  const handleForgotVerifyCode = async () => {
    if (!resetCode) {
      setResetError('Please enter the verification code');
      return;
    }
    setResetError('');
    setIsResetLoading(true);

    try {
      if (!signIn) return;

      const { error } = await signIn.resetPasswordEmailCode.verifyCode({
        code: resetCode,
      });
      if (error) {
        setResetError(formatClerkError(error, 'Invalid code'));
        setIsResetLoading(false);
        return;
      }

      setResetStep('password');
    } catch (err: unknown) {
      setResetError(formatClerkError(err, 'Invalid code'));
    } finally {
      setIsResetLoading(false);
    }
  };

  const handleForgotSubmitPassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      setResetError('Password must be at least 6 characters');
      return;
    }
    setResetError('');
    setIsResetLoading(true);

    try {
      if (!signIn) return;

      const { error } = await signIn.resetPasswordEmailCode.submitPassword({
        password: newPassword,
        signOutOfOtherSessions: true,
      });
      if (error) {
        setResetError(formatClerkError(error, 'Failed to reset password'));
        setIsResetLoading(false);
        return;
      }

      if (signIn.status === 'complete') {
        setResetStep('done');
        const { error: finalizeError } = await signIn.finalize();
        if (finalizeError) {
          setErrors({ identifier: formatClerkError(finalizeError, 'Could not complete sign in') });
          return;
        }
        navigateToDashboard();
      }
    } catch (err: unknown) {
      setResetError(formatClerkError(err, 'Failed to reset password'));
    } finally {
      setIsResetLoading(false);
    }
  };

  const closeForgotModal = () => {
    setForgotModalOpen(false);
    setResetError('');
    setResetEmail('');
    setResetCode('');
    setNewPassword('');
    setResetStep('email');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Left Feature Panel */}
      <div className="hidden md:flex w-1/2 bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-900 flex-col justify-between p-10 text-white relative overflow-hidden">
        {/* Background glow elements */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center gap-2.5 z-10">
          <div className="w-9 h-9 bg-white/15 backdrop-blur-md border border-white/20 rounded-xl flex items-center justify-center shadow-inner">
            <Utensils className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-xl tracking-tight leading-none block">MessPass</span>
            <span className="text-[11px] text-blue-200 block font-medium mt-0.5">Campus Dining Portal</span>
          </div>
        </div>

        <div className="space-y-6 z-10">
          <div>
            <span className="inline-block px-3 py-1 bg-blue-500/20 border border-blue-400/30 rounded-full text-xs font-semibold text-blue-200 mb-3">
              Campus Access Hub
            </span>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight mb-3">
              {mode === 'signin' ? (
                <>
                  Your campus<br />meals, simplified.
                </>
              ) : (
                <>
                  Join your campus<br />dining network.
                </>
              )}
            </h1>
            <p className="text-blue-100 text-sm leading-relaxed max-w-sm">
              {mode === 'signin'
                ? 'Sign in to access your meal bookings, digital entry passes, and campus mess schedule.'
                : 'Create your account to unlock daily meal bookings, digital entry passes, and real-time menu updates.'}
            </p>
          </div>

          <div className="space-y-3 pt-2">
            {[
              { icon: ShieldCheck, text: 'Instant QR entry pass verification at mess gates' },
              { icon: Utensils, text: 'Daily meal booking & cut-off management' },
              { icon: Home, text: 'Seamless resident campus dining portal' },
            ].map(({ icon: Icon, text }, i) => (
              <div key={i} className="flex items-center gap-3 text-xs text-blue-100/90 bg-white/5 border border-white/10 backdrop-blur-xs rounded-lg p-2.5">
                <Icon className="w-4 h-4 text-blue-300 shrink-0" />
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-blue-300 border-t border-white/10 pt-4 z-10">
          <span>Official Campus Mess Platform</span>
          <span>Visvesvaraya, Sarojini & Bhabha Halls</span>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 md:p-12 overflow-y-auto">
        <div className="w-full max-w-md my-auto">
          {/* Mobile brand header */}
          <div className="md:hidden flex items-center gap-2.5 mb-6">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-xs">
              <Utensils className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-slate-900 text-lg leading-none block">MessPass</span>
              <span className="text-[11px] text-slate-500 block">Campus Dining Portal</span>
            </div>
          </div>

          {/* Mode Switcher: Sign In / Sign Up */}
          <div className="bg-slate-100 p-1 rounded-xl border border-slate-200 flex items-center mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setErrors({});
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${mode === 'signin'
                  ? 'bg-white text-slate-900 shadow-xs font-bold'
                  : 'text-slate-500 hover:text-slate-800'
                }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setErrors({});
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${mode === 'signup'
                  ? 'bg-white text-slate-900 shadow-xs font-bold'
                  : 'text-slate-500 hover:text-slate-800'
                }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Sign Up</span>
            </button>
          </div>

          {/* Form Header */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              {mode === 'signin' ? 'Sign in to your account' : 'Create account'}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {mode === 'signin'
                ? 'Enter your credentials to access your mess portal'
                : 'Fill in your details to register for MessPass access'}
            </p>
          </div>


          {/* Success Banner */}
          {signUpSuccess && (
            <div className="mb-5 p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3 text-xs text-emerald-800 animate-in fade-in">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <p className="font-semibold text-emerald-900">Account created successfully!</p>
                <p className="text-emerald-700 mt-0.5">Redirecting to your dashboard...</p>
              </div>
            </div>
          )}

          {/* SIGN IN FORM */}
          {mode === 'signin' && (
            <form onSubmit={handleSignInSubmit} noValidate className="space-y-4">
              <Input
                name="identifier"
                label="Email or User ID"
                placeholder="e.g. 2024CS1042 or user@campus.edu"
                value={signInForm.identifier}
                onChange={handleSignInChange}
                error={errors.identifier}
                leftIcon={<User className="w-4 h-4 text-slate-400" />}
              />

              <Input
                name="password"
                label="Password"
                type={showSignInPassword ? 'text' : 'password'}
                placeholder="Enter password"
                value={signInForm.password}
                onChange={handleSignInChange}
                error={errors.password}
                leftIcon={<Lock className="w-4 h-4 text-slate-400" />}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowSignInPassword(!showSignInPassword)}
                    className="focus:outline-none text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showSignInPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
              />

              <div className="flex items-center justify-between pt-0.5">
                <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    name="rememberMe"
                    checked={signInForm.rememberMe}
                    onChange={handleSignInChange}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  Remember session
                </label>
                <button
                  type="button"
                  onClick={() => setForgotModalOpen(true)}
                  className="text-xs text-blue-600 font-semibold hover:text-blue-700 focus:outline-none"
                >
                  Forgot password?
                </button>
              </div>

              <Button
                type="submit"
                fullWidth
                isLoading={isSignInLoading}
                size="lg"
                className="mt-2 bg-blue-600 hover:bg-blue-700 font-semibold shadow-xs"
              >
                Sign In
              </Button>

              <div className="pt-4 border-t border-slate-200 text-center">
                <p className="text-xs text-slate-500">
                  Don&apos;t have an account yet?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signup');
                      setErrors({});
                    }}
                    className="font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                  >
                    Register for MessPass
                  </button>
                </p>
              </div>
            </form>
          )}

          {/* SIGN UP FORM */}
          {mode === 'signup' && (
            <form onSubmit={handleSignUpSubmit} noValidate className="space-y-4">
              <Input
                name="fullName"
                label="Full Name"
                placeholder="e.g. Rahul Sharma"
                value={signUpForm.fullName}
                onChange={handleSignUpChange}
                error={errors.fullName}
                leftIcon={<User className="w-4 h-4 text-slate-400" />}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  name="email"
                  label="Email Address"
                  type="email"
                  placeholder="e.g. rahul.sharma@campus.edu"
                  value={signUpForm.email}
                  onChange={handleSignUpChange}
                  error={errors.email}
                  leftIcon={<Mail className="w-4 h-4 text-slate-400" />}
                />
                <Input
                  name="phoneNumber"
                  label="Phone Number"
                  type="tel"
                  placeholder="e.g. +91 9876543210"
                  value={signUpForm.phoneNumber}
                  onChange={handleSignUpChange}
                  error={errors.phoneNumber}
                  leftIcon={<Phone className="w-4 h-4 text-slate-400" />}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input
                  name="rollNumber"
                  label="Student ID / Roll No"
                  placeholder="e.g. 2024CS1042"
                  value={signUpForm.rollNumber}
                  onChange={handleSignUpChange}
                  error={errors.rollNumber}
                  leftIcon={<User className="w-4 h-4 text-slate-400" />}
                />
                <Input
                  name="hostel"
                  label="Hostel Block"
                  placeholder="e.g. Boys Hostel A"
                  value={signUpForm.hostel}
                  onChange={handleSignUpChange}
                  error={errors.hostel}
                  leftIcon={<Building2 className="w-4 h-4 text-slate-400" />}
                />
                <Input
                  name="roomNumber"
                  label="Room Number"
                  placeholder="e.g. B-304"
                  value={signUpForm.roomNumber}
                  onChange={handleSignUpChange}
                  error={errors.roomNumber}
                  leftIcon={<Home className="w-4 h-4 text-slate-400" />}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  name="password"
                  label="Password"
                  type={showSignUpPassword ? 'text' : 'password'}
                  placeholder="Min 6 characters"
                  value={signUpForm.password}
                  onChange={handleSignUpChange}
                  error={errors.password}
                  leftIcon={<Lock className="w-4 h-4 text-slate-400" />}
                  rightIcon={
                    <button
                      type="button"
                      onClick={() => setShowSignUpPassword(!showSignUpPassword)}
                      className="focus:outline-none text-slate-400 hover:text-slate-600 transition-colors"
                    >
                      {showSignUpPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  }
                />
                <Input
                  name="confirmPassword"
                  label="Confirm Password"
                  type={showSignUpPassword ? 'text' : 'password'}
                  placeholder="Re-enter password"
                  value={signUpForm.confirmPassword}
                  onChange={handleSignUpChange}
                  error={errors.confirmPassword}
                  leftIcon={<Lock className="w-4 h-4 text-slate-400" />}
                />
              </div>

              <div className="pt-1">
                <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    name="agreeTerms"
                    checked={signUpForm.agreeTerms}
                    onChange={handleSignUpChange}
                    className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>
                    I agree to the <span className="font-semibold text-slate-800">Campus Dining Regulations</span> and pass usage policies.
                  </span>
                </label>
                {errors.agreeTerms && (
                  <p className="text-xs text-red-500 font-medium mt-1">
                    {errors.agreeTerms}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                fullWidth
                isLoading={isSignUpLoading}
                size="lg"
                className="mt-2 bg-blue-600 hover:bg-blue-700 font-semibold shadow-xs"
              >
                Create Account
              </Button>

              <div className="pt-4 border-t border-slate-200 text-center">
                <p className="text-xs text-slate-500">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signin');
                      setErrors({});
                    }}
                    className="font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                  >
                    Sign in to your account
                  </button>
                </p>
              </div>

              {/* Required for sign-up flows. Clerk's bot sign-up protection is enabled by default */}
              <div id="clerk-captcha" />
            </form>
          )}
        </div>
      </div>

      {/* Forgot Password Modal (Clerk v7 — full reset flow) */}
      <Modal
        isOpen={forgotModalOpen}
        onClose={closeForgotModal}
        title="Reset password"
        subtitle={
          resetStep === 'email'
            ? 'Enter your email address to receive a password reset code.'
            : resetStep === 'code'
              ? `We sent a verification code to ${resetEmail}. Enter it below.`
              : resetStep === 'password'
                ? 'Code verified! Enter your new password below.'
                : 'Password reset successfully!'
        }
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={closeForgotModal}
            >
              {resetStep === 'done' ? 'Close' : 'Cancel'}
            </Button>
            {resetStep === 'email' && (
              <Button variant="primary" size="sm" isLoading={isResetLoading} onClick={handleForgotSendCode}>
                Send reset code
              </Button>
            )}
            {resetStep === 'code' && (
              <Button variant="primary" size="sm" isLoading={isResetLoading} onClick={handleForgotVerifyCode}>
                Verify code
              </Button>
            )}
            {resetStep === 'password' && (
              <Button variant="primary" size="sm" isLoading={isResetLoading} onClick={handleForgotSubmitPassword}>
                Set new password
              </Button>
            )}
          </>
        }
      >
        {resetStep === 'done' ? (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
            <p className="text-xs font-semibold text-emerald-800">Password reset successfully!</p>
            <p className="text-xs text-emerald-600 mt-1">Redirecting to your dashboard...</p>
          </div>
        ) : resetStep === 'email' ? (
          <div className="space-y-3">
            <Input
              label="Email Address"
              placeholder="user@campus.edu"
              value={resetEmail}
              onChange={(e) => {
                setResetEmail(e.target.value);
                setResetError('');
              }}
              error={resetError}
              leftIcon={<KeyRound className="w-4 h-4 text-slate-400" />}
            />
          </div>
        ) : resetStep === 'code' ? (
          <div className="space-y-3">
            <Input
              label="Verification Code"
              placeholder="e.g. 123456"
              value={resetCode}
              onChange={(e) => {
                setResetCode(e.target.value);
                setResetError('');
              }}
              error={resetError}
              leftIcon={<ShieldCheck className="w-4 h-4 text-slate-400" />}
            />
          </div>
        ) : resetStep === 'password' ? (
          <div className="space-y-3">
            <Input
              label="New Password"
              type="password"
              placeholder="Min 6 characters"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                setResetError('');
              }}
              error={resetError}
              leftIcon={<Lock className="w-4 h-4 text-slate-400" />}
            />
          </div>
        ) : null}
      </Modal>

      {/* Email Verification Modal */}
      <Modal
        isOpen={verifyingEmail}
        onClose={() => setVerifyingEmail(false)}
        title="Verify your email"
        subtitle={`We sent a 6-digit verification code to ${signUpForm.email}. Please enter it below.`}
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setVerifyingEmail(false)}
            >
              Cancel
            </Button>
            <Button variant="primary" size="sm" isLoading={isSignUpLoading} onClick={handleVerifyEmail}>
              Verify Code
            </Button>
          </>
        }
      >
        <form onSubmit={handleVerifyEmail} className="space-y-3">
          <Input
            label="Verification Code"
            placeholder="e.g. 123456"
            value={verificationCode}
            onChange={(e) => setVerificationCode(e.target.value)}
            error={verificationError}
            leftIcon={<ShieldCheck className="w-4 h-4 text-slate-400" />}
          />
        </form>
      </Modal>

      {/* Device Trust / MFA Verification Modal */}
      <Modal
        isOpen={needsDeviceTrust}
        onClose={() => setNeedsDeviceTrust(false)}
        title="Verify your device"
        subtitle="We sent a verification code to your email for device trust. Please enter it below."
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setNeedsDeviceTrust(false)}
            >
              Cancel
            </Button>
            <Button variant="primary" size="sm" isLoading={isSignInLoading} onClick={handleDeviceTrustVerify}>
              Verify
            </Button>
          </>
        }
      >
        <form onSubmit={handleDeviceTrustVerify} className="space-y-3">
          <Input
            label="Verification Code"
            placeholder="e.g. 123456"
            value={deviceTrustCode}
            onChange={(e) => setDeviceTrustCode(e.target.value)}
            error={deviceTrustError}
            leftIcon={<ShieldCheck className="w-4 h-4 text-slate-400" />}
          />
        </form>
      </Modal>
    </div>
  );
}

export default function SingleAuthPage({ initialMode }: AuthPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500 text-xs">
          Loading authentication portal...
        </div>
      }
    >
      <AuthFormContent initialMode={initialMode} />
    </Suspense>
  );
}
