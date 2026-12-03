'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LoadingState } from '@/components/ui/LoadingState';

export default function StaffRootRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard/staff/scanner');
  }, [router]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <LoadingState message="Opening gate scanner..." />
    </div>
  );
}
