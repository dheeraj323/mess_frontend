'use client';

import { useEffect } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { LoadingState } from '@/components/ui/LoadingState';

export default function LegacyMealSettingRedirectPage() {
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

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <LoadingState message="Redirecting to meal checkout..." />
    </div>
  );
}
