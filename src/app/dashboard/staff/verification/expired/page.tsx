'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { StaffShell } from '@/components/shells/StaffShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';
import { XCircle, QrCode, History } from 'lucide-react';

function VerificationExpiredContent() {
  const searchParams = useSearchParams();
  const tokenCode = searchParams.get('token') || '—';
  const mealType = searchParams.get('meal') || 'Meal Session';

  return (
    <div className="max-w-md mx-auto">
      <div className="bg-white border border-red-200 rounded-xl p-6 space-y-5 text-center">
        <div className="w-12 h-12 bg-red-50 border border-red-200 text-red-600 rounded-full flex items-center justify-center mx-auto">
          <XCircle className="w-6 h-6" />
        </div>

        <div className="space-y-1.5">
          <Badge variant="error" size="sm">Pass Expired</Badge>
          <h2 className="text-lg font-bold text-slate-900">Session Window Ended</h2>
          <p className="text-xs text-slate-500">
            The serving window for this meal has closed and the pass is no longer valid.
          </p>
        </div>

        <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2 text-xs text-left">
          <div className="flex justify-between text-slate-500">
            <span>Token / Ref</span>
            <span className="font-mono font-semibold text-slate-900">{tokenCode}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Meal Session</span>
            <span className="font-semibold text-slate-900">{mealType}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Gate Action</span>
            <span className="font-semibold text-red-700">Do Not Admit</span>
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

export default function VerificationExpiredPage() {
  return (
    <StaffShell title="Verification Result" showBack backHref="/dashboard/staff/scanner" backLabel="Back to Scanner">
      <Suspense fallback={<LoadingState message="Loading result..." />}>
        <VerificationExpiredContent />
      </Suspense>
    </StaffShell>
  );
}
