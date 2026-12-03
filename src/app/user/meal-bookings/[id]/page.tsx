'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { LoadingState } from '@/components/ui/LoadingState';

export default function UserMealBookingIdPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string | undefined;

  useEffect(() => {
    if (id) {
      router.replace(`/dashboard/student/booking-details?mealBookingId=${id}`);
    } else {
      router.replace('/dashboard/student/history');
    }
  }, [id, router]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <LoadingState message="Loading booking details..." />
    </div>
  );
}
