'use client';

import React, { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { StudentShell } from '@/components/shells/StudentShell';
import { LoadingState } from '@/components/ui/LoadingState';

function PaymentRedirectContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mealId = searchParams.get('mealId') || '2';

  useEffect(() => {
    router.replace(`/user/meal-settings/${mealId}`);
  }, [router, mealId]);

  return <LoadingState message="Redirecting to Razorpay checkout..." />;
}

export default function PaymentCheckoutPage() {
  return (
    <StudentShell title="Payment Checkout" showBack>
      <Suspense fallback={<LoadingState message="Loading payment checkout..." />}>
        <PaymentRedirectContent />
      </Suspense>
    </StudentShell>
  );
}
