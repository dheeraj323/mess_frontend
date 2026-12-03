'use client';

import React, { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { StudentShell } from '@/components/shells/StudentShell';
import { LoadingState } from '@/components/ui/LoadingState';
import { Loader2, ShieldCheck } from 'lucide-react';

function ProcessingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const result = searchParams.get('result') || 'success';
  const meal = searchParams.get('meal') || 'Meal';
  const mealId = searchParams.get('mealId');

  useEffect(() => {
    const mealIdParam = mealId ? `&mealId=${encodeURIComponent(mealId)}` : '';
    const timer = setTimeout(() => {
      if (result === 'failed') {
        router.push(`/dashboard/student/payment/failed?meal=${encodeURIComponent(meal)}${mealIdParam}`);
      } else {
        router.push(`/dashboard/student/payment/success?meal=${encodeURIComponent(meal)}${mealIdParam}`);
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [router, result, meal, mealId]);

  return (
    <div className="max-w-md mx-auto py-8 text-center">
      <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-5">
        <div className="w-12 h-12 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>

        <div className="space-y-1.5">
          <h2 className="text-lg font-bold text-slate-900">Processing Payment...</h2>
          <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
            Please keep this tab open while we confirm your transaction and issue your digital QR pass.
          </p>
        </div>

        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-center gap-2 text-xs text-slate-700 font-medium">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Encrypted Razorpay Gateway</span>
        </div>
      </div>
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
