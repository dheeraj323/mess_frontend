'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Lock, Mail, Eye, EyeOff, KeyRound, UtensilsCrossed, QrCode, CheckCircle } from 'lucide-react';

export default function StaffLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('ramesh.k@campus.edu');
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
      router.push('/staff/scanner');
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
      <div className="hidden md:flex w-1/2 bg-emerald-700 flex-col justify-between p-10 text-white">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
            <UtensilsCrossed className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-lg">Mess Staff Terminal</span>
        </div>

        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold leading-tight mb-3">
              QR scanner<br />for mess stations
            </h1>
            <p className="text-emerald-200 text-sm leading-relaxed">
              Scan student meal passes at entry gates. Get instant allowed or denied results with full scan history.
            </p>
          </div>

          <div className="space-y-3">
            {[
              { icon: QrCode, text: 'Camera-based QR scanning' },
              { icon: CheckCircle, text: 'Instant pass verification' },
              { icon: UtensilsCrossed, text: 'Manual token entry fallback' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 text-sm text-emerald-100">
                <Icon className="w-4 h-4 text-emerald-300 shrink-0" />
                {text}
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-emerald-400">Mess staff access · Station A</p>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-sm">
          {/* Mobile brand */}
          <div className="md:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
              <UtensilsCrossed className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-900 text-lg">Staff Terminal</span>
          </div>

          <div className="mb-7">
            <h2 className="text-2xl font-bold text-gray-900">Staff sign in</h2>
            <p className="text-sm text-gray-500 mt-1">Access the QR scanner terminal</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Staff email or Employee ID"
              placeholder="ramesh.k@campus.edu or EMP-7704"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leftIcon={<Mail className="w-4 h-4" />}
              required
            />

            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your passcode"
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
                <input type="checkbox" defaultChecked className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" />
                Keep station signed in
              </label>
              <button
                type="button"
                onClick={() => setForgotModalOpen(true)}
                className="text-sm text-emerald-600 font-medium hover:text-emerald-700 focus:outline-none"
              >
                Forgot password?
              </button>
            </div>

            <Button type="submit" fullWidth variant="secondary" isLoading={isLoading} size="lg" className="mt-1">
              Launch Scanner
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
              Admin?{' '}
              <Link href="/admin/login" className="font-medium text-violet-600 hover:text-violet-700">
                Admin Console
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Forgot Modal */}
      <Modal
        isOpen={forgotModalOpen}
        onClose={() => setForgotModalOpen(false)}
        title="Reset passcode"
        subtitle="Enter your staff email to receive recovery instructions."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setForgotModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="secondary" size="sm" onClick={handleResetPassword}>
              Send recovery email
            </Button>
          </>
        }
      >
        {resetSubmitted ? (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-center">
            <p className="text-sm font-semibold text-emerald-700">Recovery email sent!</p>
            <p className="text-sm text-emerald-600 mt-0.5">Check your staff email inbox.</p>
          </div>
        ) : (
          <Input
            label="Staff email"
            placeholder="ramesh.k@campus.edu"
            value={resetEmail}
            onChange={(e) => setResetEmail(e.target.value)}
            leftIcon={<KeyRound className="w-4 h-4" />}
          />
        )}
      </Modal>
    </div>
  );
}
