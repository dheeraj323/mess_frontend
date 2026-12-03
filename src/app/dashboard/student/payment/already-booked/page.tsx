'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { StudentShell } from '@/components/shells/StudentShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';
import { QrCode, AlertTriangle, Home } from 'lucide-react';
import { useUserStore } from '@/store/useUserStore';

function AlreadyBookedContent() {
  const searchParams = useSearchParams();
  const mealType = searchParams.get('meal') || 'Meal';
  const date = searchParams.get('date') || 'Today';
  const bookingRef = searchParams.get('bookingRef') || searchParams.get('ref') || 'Active Pass';

  const { user } = useUserStore();
  const studentName = user?.name || 'Student';

  return (
    <div className="max-w-md mx-auto">
      <div className="bg-white border border-amber-200 rounded-xl p-6 space-y-5 text-center">
        <div className="w-12 h-12 bg-amber-50 border border-amber-200 text-amber-600 rounded-full flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>

        <div className="space-y-1.5">
          <Badge variant="warning" size="sm">Already Booked</Badge>
          <h2 className="text-lg font-bold text-slate-900">Active Pass Found</h2>
          <p className="text-xs text-slate-500">
            You already have a {mealType} booking for {date}.
          </p>
        </div>

        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-2 text-xs text-left">
          <div className="flex justify-between text-slate-500">
            <span>Booking Ref</span>
            <span className="font-mono font-semibold text-slate-900">{bookingRef}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Student</span>
            <span className="font-semibold text-slate-900">{studentName}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Session</span>
            <span className="font-semibold text-slate-900">{mealType}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Status</span>
            <span className="font-semibold text-emerald-700">Active & Ready</span>
          </div>
        </div>

        <div className="space-y-2">
          <Link href="/dashboard/student/qr" className="block">
            <Button fullWidth variant="primary" size="md" leftIcon={<QrCode className="w-4 h-4" />}>
              Open QR Pass
            </Button>
          </Link>
          <Link href="/dashboard/student" className="block">
            <Button fullWidth variant="outline" size="md" leftIcon={<Home className="w-4 h-4" />}>
              Return to Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AlreadyBookedPage() {
  return (
    <StudentShell title="Booking Notice" showBack backHref="/dashboard/student">
      <Suspense fallback={<LoadingState message="Loading booking status..." />}>
        <AlreadyBookedContent />
      </Suspense>
    </StudentShell>
  );
}
