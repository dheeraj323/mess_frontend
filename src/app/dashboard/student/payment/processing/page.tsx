'use client';

import React, { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { StudentShell } from '@/components/shells/StudentShell';
import { Card } from '@/components/ui/Card';
import { LoadingState } from '@/components/ui/LoadingState';
import { Loader2, ShieldCheck } from 'lucide-react';

function ProcessingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const result = searchParams.get('result') || 'success';
  const meal = searchParams.get('meal') || 'Lunch';

  useEffect(() => {
    const timer = setTimeout(() => {
      if (result === 'failed') {
        router.push(`/dashboard/student/payment/failed?meal=${meal}`);
      } else {
        router.push(`/dashboard/student/payment/success?meal=${meal}`);
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [router, result, meal]);

  return (
    <div className="space-y-4 text-center py-8 max-w-md mx-auto">
      <Card className="p-8 space-y-6 border border-gray-200">
        <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto animate-spin">
          <Loader2 className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-bold text-gray-900">Processing Your Payment...</h2>
          <p className="text-xs text-gray-500 max-w-xs mx-auto leading-relaxed">
            Please do not refresh or close this window. Validating payment and issuing digital QR pass...
          </p>
        </div>

        <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl flex items-center justify-center gap-2 text-xs text-emerald-700 font-medium">
          <ShieldCheck className="w-4 h-4" />
          <span>256-bit Encrypted Campus Gateway</span>
        </div>
      </Card>
    </div>
  );
}

export default function PaymentProcessingPage() {
  return (
    <StudentShell title="Processing Payment">
      <Suspense fallback={<LoadingState message="Connecting with gateway..." />}>
        <ProcessingContent />
      </Suspense>
    </StudentShell>
  );
}
