'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { StudentShell } from '@/components/shells/StudentShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';
import { XCircle, RefreshCw, Home, AlertCircle } from 'lucide-react';

function FailedContent() {
  const searchParams = useSearchParams();
  const mealType = searchParams.get('meal') || 'Meal';
  const mealId = searchParams.get('mealId');
  const retryHref = mealId ? `/dashboard/student/book/${mealId}` : '/dashboard/student/book';

  return (
    <div className="max-w-md mx-auto">
      <div className="bg-white border border-red-200 rounded-xl p-6 space-y-5 text-center">
        <div className="w-12 h-12 bg-red-50 border border-red-200 text-red-600 rounded-full flex items-center justify-center mx-auto">
          <XCircle className="w-6 h-6" />
        </div>

        <div className="space-y-1.5">
          <Badge variant="error" size="sm">Payment Unsuccessful</Badge>
          <h2 className="text-lg font-bold text-slate-900">Transaction Failed</h2>
          <p className="text-xs text-slate-500">
            We could not process your payment for the {mealType} pass.
          </p>
        </div>

        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5 text-xs text-left">
          <div className="flex items-center gap-1.5 text-slate-800 font-semibold">
            <AlertCircle className="w-3.5 h-3.5 text-red-600" />
            <span>What happened?</span>
          </div>
          <p className="text-slate-600 leading-relaxed">
            The payment gateway timed out or declined the transaction. No funds were captured.
          </p>
        </div>

        <div className="space-y-2">
          <Link href={retryHref} className="block">
            <Button fullWidth variant="danger" size="md" leftIcon={<RefreshCw className="w-4 h-4" />}>
              Retry Booking
            </Button>
          </Link>
          <Link href="/dashboard/student" className="block">
            <Button fullWidth variant="outline" size="md" leftIcon={<Home className="w-4 h-4" />}>
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentFailedPage() {
  return (
    <StudentShell title="Payment Failed" showBack backHref="/dashboard/student/book" backLabel="Back to Meal Schedule">
      <Suspense fallback={<LoadingState message="Loading payment failure status..." />}>
        <FailedContent />
      </Suspense>
    </StudentShell>
  );
}
