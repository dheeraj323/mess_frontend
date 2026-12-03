'use client';

import React, { Suspense, useEffect } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { LoadingState } from '@/components/ui/LoadingState';

function LegacyMealSettingRedirectContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const mealId = params?.mealId as string | undefined;

  useEffect(() => {
    const qs = searchParams?.toString();
    const suffix = qs ? `?${qs}` : '';
    if (mealId) {
      router.replace(`/dashboard/student/book/${mealId}${suffix}`);
    } else {
      router.replace('/dashboard/student/book');
    }
  }, [mealId, router, searchParams]);

  return <LoadingState message="Redirecting to meal checkout..." />;
}

export default function LegacyMealSettingRedirectPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <Suspense fallback={<LoadingState message="Redirecting to meal checkout..." />}>
        <LegacyMealSettingRedirectContent />
      </Suspense>
    </div>
  );
}
