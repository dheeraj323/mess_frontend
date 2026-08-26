'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function StudentBookingsRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard/student/history');
  }, [router]);

  return null;
}
