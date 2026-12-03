'use client';

import React, { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { StudentShell } from '@/components/shells/StudentShell';
import { LoadingState } from '@/components/ui/LoadingState';

function PaymentRedirectContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mealId = searchParams.get('mealId');

  useEffect(() => {
    if (mealId) {
      router.replace(`/dashboard/student/book/${mealId}`);
    } else {
      router.replace('/dashboard/student/book');
    }
  }, [router, mealId]);

  return <LoadingState message="Redirecting to meal checkout..." />;
}

export default function PaymentCheckoutPage() {
  return (
    <StudentShell title="Payment Checkout" showBack backHref="/dashboard/student/book" backLabel="Back to Meal Schedule">
      <Suspense fallback={<LoadingState message="Loading payment checkout..." />}>
        <PaymentRedirectContent />
      </Suspense>
    </StudentShell>
  );
}
