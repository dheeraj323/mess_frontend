'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Utensils, Lock, User, Eye, EyeOff, KeyRound } from 'lucide-react';

export default function StudentLoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('2024CS1042');
  const [password, setPassword] = useState('pass1234');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSubmitted, setResetSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      router.push('/student/dashboard');
    }, 600);
  };

  const handleResetPassword = () => {
    setResetSubmitted(true);
    setTimeout(() => {
      setResetSubmitted(false);
      setForgotModalOpen(false);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left Panel — shown on md+ */}
      <div className="hidden md:flex w-1/2 bg-gradient-to-br from-blue-600 to-blue-800 flex-col justify-between p-10 text-white">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
            <Utensils className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-lg">MessPass</span>
        </div>

        <div>
          <h1 className="text-4xl font-bold leading-tight mb-4">
            Your campus<br />meals, simplified.
          </h1>
          <p className="text-blue-200 text-sm leading-relaxed max-w-xs">
            Book breakfast, lunch, and dinner in seconds. Get a QR code instantly and walk straight into the mess.
          </p>
        </div>

        <p className="text-xs text-blue-300">
          Hostel Mess Digital Platform
        </p>
      </div>

      {/* Right Panel — login form */}
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-sm">
          {/* Mobile brand */}
          <div className="md:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Utensils className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-900 text-lg">MessPass</span>
          </div>

          <div className="mb-7">
            <h2 className="text-2xl font-bold text-gray-900">Sign in</h2>
            <p className="text-sm text-gray-500 mt-1">Access your student portal</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Student ID or Email"
              placeholder="2024CS1042 or student@campus.edu"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              leftIcon={<User className="w-4 h-4" />}
              required
            />

            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={<Lock className="w-4 h-4" />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="focus:outline-none text-gray-400 hover:text-gray-700 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
              required
            />

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                Remember me
              </label>
              <button
                type="button"
                onClick={() => setForgotModalOpen(true)}
                className="text-sm text-blue-600 font-medium hover:text-blue-700 focus:outline-none"
              >
                Forgot password?
              </button>
            </div>

            <Button type="submit" fullWidth isLoading={isLoading} size="lg" className="mt-1">
              Sign in
            </Button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Staff member?{' '}
            <Link href="/staff/login" className="font-semibold text-blue-600 hover:text-blue-700">
              Switch to Staff Portal
            </Link>
          </p>
        </div>
      </div>

      {/* Forgot Password Modal */}
      <Modal
        isOpen={forgotModalOpen}
        onClose={() => setForgotModalOpen(false)}
        title="Reset password"
        subtitle="Enter your student email and we'll send reset instructions."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setForgotModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleResetPassword}>
              Send reset link
            </Button>
          </>
        }
      >
        {resetSubmitted ? (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-center">
            <p className="text-sm font-semibold text-emerald-700">Email sent!</p>
            <p className="text-sm text-emerald-600 mt-0.5">Check your campus email inbox.</p>
          </div>
        ) : (
          <Input
            label="Campus Email"
            placeholder="e.g. rahul.sharma@campus.edu"
            value={resetEmail}
            onChange={(e) => setResetEmail(e.target.value)}
            leftIcon={<KeyRound className="w-4 h-4" />}
          />
        )}
      </Modal>
    </div>
  );
}
