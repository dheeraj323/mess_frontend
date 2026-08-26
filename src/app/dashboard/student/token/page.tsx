'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function StudentTokenRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard/student/qr');
  }, [router]);

  return null;
}
