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
        router.push(`/student/payment/failed?meal=${meal}`);
      } else {
        router.push(`/student/payment/success?meal=${meal}`);
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [router, result, meal]);

  return (
    <div className="space-y-4 text-center py-8">
      <Card className="p-8 space-y-6 shadow-floating border border-[#e2e8f0]">
        <div className="w-16 h-16 bg-[#eff4ff] text-[#4f46e5] rounded-full flex items-center justify-center mx-auto shadow-md animate-spin">
          <Loader2 className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-extrabold text-[#0b1c30]">Processing Your Payment...</h2>
          <p className="text-xs text-[#464555] max-w-xs mx-auto leading-relaxed">
            Please do not refresh or close this window. Validating wallet transaction and issuing digital QR pass...
          </p>
        </div>

        <div className="p-3 bg-[#f8f9ff] border border-[#e2e8f0] rounded-xl flex items-center justify-center gap-2 text-xs text-[#006c49] font-bold">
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
