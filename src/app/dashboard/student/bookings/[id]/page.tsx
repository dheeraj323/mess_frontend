'use client';

import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';

export default function StudentBookingDetailRedirectPage() {
  const router = useRouter();
  const params = useParams();
  const id = (params?.id as string) || 'bk_901';

  useEffect(() => {
    router.replace(`/dashboard/student/history/${id}`);
  }, [router, id]);

  return null;
}
