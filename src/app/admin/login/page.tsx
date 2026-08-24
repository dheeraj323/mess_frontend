'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { ShieldCheck, Lock, Mail, Eye, EyeOff, KeyRound, BarChart3, Users, Utensils } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('vikram.s@campus.edu');
  const [password, setPassword] = useState('adminpass123');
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
      router.push('/admin/dashboard');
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
      {/* Left Panel */}
      <div className="hidden md:flex w-1/2 bg-gray-900 flex-col justify-between p-10 text-white">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
            <ShieldCheck className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-lg">MessPass Admin</span>
        </div>

        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold leading-tight mb-3">
              Operations console
            </h1>
            <p className="text-gray-400 text-sm leading-relaxed">
              Manage students, meals, pricing, staff access and get full visibility into daily mess operations.
            </p>
          </div>

          <div className="space-y-3">
            {[
              { icon: BarChart3, text: 'Revenue & consumption analytics' },
              { icon: Users, text: 'Student & staff management' },
              { icon: Utensils, text: 'Meal pricing configuration' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 text-sm text-gray-300">
                <Icon className="w-4 h-4 text-violet-400 shrink-0" />
                {text}
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-gray-600">Restricted access · Administrators only</p>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-sm">
          {/* Mobile brand */}
          <div className="md:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-900 text-lg">MessPass Admin</span>
          </div>

          <div className="mb-7">
            <h2 className="text-2xl font-bold text-gray-900">Admin sign in</h2>
            <p className="text-sm text-gray-500 mt-1">Restricted to administrators</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email address"
              type="email"
              placeholder="vikram.s@campus.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leftIcon={<Mail className="w-4 h-4" />}
              required
            />

            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Admin password"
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
                <input type="checkbox" defaultChecked className="rounded border-gray-300 text-violet-600 focus:ring-violet-500" />
                Remember session
              </label>
              <button
                type="button"
                onClick={() => setForgotModalOpen(true)}
                className="text-sm text-violet-600 font-medium hover:text-violet-700 focus:outline-none"
              >
                Forgot password?
              </button>
            </div>

            <Button
              type="submit"
              fullWidth
              variant="primary"
              isLoading={isLoading}
              size="lg"
              className="bg-violet-600 hover:bg-violet-700 focus-visible:ring-violet-500 mt-1"
            >
              Sign in to Console
            </Button>
          </form>

          <div className="mt-6 text-center space-y-1.5 text-sm text-gray-500">
            <p>
              Student?{' '}
              <Link href="/student/login" className="font-medium text-blue-600 hover:text-blue-700">
                Student Portal
              </Link>
            </p>
            <p>
              Mess Staff?{' '}
              <Link href="/staff/login" className="font-medium text-emerald-600 hover:text-emerald-700">
                Staff Terminal
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      <Modal
        isOpen={forgotModalOpen}
        onClose={() => setForgotModalOpen(false)}
        title="Reset password"
        subtitle="Enter your admin email to receive reset instructions."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setForgotModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleResetPassword} className="bg-violet-600 hover:bg-violet-700">
              Send reset link
            </Button>
          </>
        }
      >
        {resetSubmitted ? (
          <div className="p-4 bg-violet-50 border border-violet-200 rounded-lg text-center">
            <p className="text-sm font-semibold text-violet-700">Email sent!</p>
            <p className="text-sm text-violet-600 mt-0.5">Check your admin email inbox.</p>
          </div>
        ) : (
          <Input
            label="Admin email"
            placeholder="vikram.s@campus.edu"
            value={resetEmail}
            onChange={(e) => setResetEmail(e.target.value)}
            leftIcon={<KeyRound className="w-4 h-4" />}
          />
        )}
      </Modal>
    </div>
  );
}
