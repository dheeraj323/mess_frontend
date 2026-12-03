'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { StaffShell } from '@/components/shells/StaffShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { LoadingState } from '@/components/ui/LoadingState';
import { CheckCircle2, QrCode, History } from 'lucide-react';

function VerificationSuccessContent() {
  const searchParams = useSearchParams();
  const studentName = searchParams.get('name') || 'Verified Student';
  const rollNumber = searchParams.get('roll') || '—';
  const mealType = searchParams.get('meal') || 'Meal Session';
  const bookingRef = searchParams.get('ref') || '—';

  return (
    <div className="max-w-md mx-auto">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5 text-center">
        <div className="w-12 h-12 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-6 h-6" />
        </div>

        <div className="space-y-1.5">
          <Badge variant="primary" size="sm">Valid Pass</Badge>
          <h2 className="text-lg font-bold text-slate-900">Entry Permitted</h2>
          <p className="text-xs text-slate-500">
            Student pass authenticated and marked as used.
          </p>
        </div>

        <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3 text-left text-xs">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-200/70">
            <Avatar name={studentName} size="md" status="active" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 truncate">{studentName}</p>
              <p className="font-mono text-slate-500">{rollNumber}</p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-slate-500">
              <span>Meal Session</span>
              <span className="font-semibold text-slate-900">{mealType}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Booking Ref</span>
              <span className="font-mono font-semibold text-slate-900">{bookingRef}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Status</span>
              <span className="font-semibold text-emerald-700">Validated</span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Link href="/dashboard/staff/scanner" className="block">
            <Button fullWidth variant="primary" size="md" leftIcon={<QrCode className="w-4 h-4" />}>
              Scan Next Pass
            </Button>
          </Link>
          <Link href="/dashboard/staff/history" className="block">
            <Button fullWidth variant="outline" size="md" leftIcon={<History className="w-4 h-4" />}>
              View Scan Logs
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function VerificationSuccessPage() {
  return (
    <StaffShell title="Verification Result" showBack backHref="/dashboard/staff/scanner" backLabel="Back to Scanner">
      <Suspense fallback={<LoadingState message="Loading result..." />}>
        <VerificationSuccessContent />
      </Suspense>
    </StaffShell>
  );
}
