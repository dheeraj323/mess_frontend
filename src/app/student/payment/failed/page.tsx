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
    <div className="space-y-4 text-center">
      <Card className="p-6 space-y-4 border-2 border-[#ba1a1a] bg-[#ffdad6]/20 shadow-floating">
        <div className="w-20 h-20 bg-[#ba1a1a] text-white rounded-full flex items-center justify-center mx-auto shadow-md">
          <XCircle className="w-12 h-12" />
        </div>

        <div className="space-y-1">
          <Badge variant="error" size="md">
            PAYMENT UNSUCCESSFUL
          </Badge>
          <h2 className="text-2xl font-extrabold text-[#93000a]">Transaction Failed</h2>
          <p className="text-xs text-[#ba1a1a]">
            We could not process your payment for {mealType} pass.
          </p>
        </div>

        <div className="p-4 bg-white border border-[#ba1a1a]/30 rounded-xl space-y-2 text-xs text-left">
          <div className="flex items-center gap-2 text-[#93000a] font-bold pb-2 border-b border-[#e2e8f0]">
            <AlertCircle className="w-4 h-4" />
            <span>Reason for Failure:</span>
          </div>
          <p className="text-xs text-[#464555] leading-relaxed">
            Insufficient wallet balance or campus network gateway timeout. No funds were deducted from your account.
          </p>
        </div>

        <div className="space-y-2 pt-2">
          <Link href={`/student/payment?meal=${mealType}`} className="block">
            <Button fullWidth variant="danger" size="lg" leftIcon={<RefreshCw className="w-4 h-4" />}>
              Retry Payment
            </Button>
          </Link>
          <Link href="/student/dashboard" className="block">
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
