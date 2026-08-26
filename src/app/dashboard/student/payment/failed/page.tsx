'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { StudentShell } from '@/components/shells/StudentShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';
import { XCircle, RefreshCw, Home, AlertCircle } from 'lucide-react';

function FailedContent() {
  const searchParams = useSearchParams();
  const mealType = searchParams.get('meal') || 'Lunch';

  return (
    <div className="space-y-4 text-center max-w-md mx-auto">
      <Card className="p-6 space-y-4 border border-red-200 bg-red-50/50">
        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
          <XCircle className="w-10 h-10" />
        </div>

        <div className="space-y-1">
          <Badge variant="error" size="md">
            Payment Unsuccessful
          </Badge>
          <h2 className="text-xl font-bold text-red-900">Transaction Failed</h2>
          <p className="text-xs text-red-700">
            We could not process your payment for {mealType} pass.
          </p>
        </div>

        <div className="p-4 bg-white border border-red-200 rounded-xl space-y-2 text-xs text-left">
          <div className="flex items-center gap-2 text-red-800 font-semibold pb-2 border-b border-gray-100">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <span>Reason for Failure:</span>
          </div>
          <p className="text-xs text-gray-600 leading-relaxed">
            Payment gateway timeout or transaction declined. No funds were deducted from your account.
          </p>
        </div>

        <div className="space-y-2 pt-2">
          <Link href={`/dashboard/student/payment?meal=${mealType}`} className="block">
            <Button fullWidth variant="danger" size="lg" leftIcon={<RefreshCw className="w-4 h-4" />}>
              Retry Payment
            </Button>
          </Link>
          <Link href="/dashboard/student" className="block">
            <Button fullWidth variant="outline" leftIcon={<Home className="w-4 h-4" />}>
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}

export default function PaymentFailedPage() {
  return (
    <StudentShell title="Payment Failed">
      <Suspense fallback={<LoadingState message="Loading payment failure status..." />}>
        <FailedContent />
      </Suspense>
    </StudentShell>
  );
}
