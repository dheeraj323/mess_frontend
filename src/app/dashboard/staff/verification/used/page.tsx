'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { StaffShell } from '@/components/shells/StaffShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';
import { AlertTriangle, QrCode, History } from 'lucide-react';

function VerificationUsedContent() {
  const searchParams = useSearchParams();
  const tokenCode = searchParams.get('token') || '—';
  const studentLabel = searchParams.get('student') || '—';

  return (
    <div className="max-w-md mx-auto">
      <div className="bg-white border border-amber-200 rounded-xl p-6 space-y-5 text-center">
        <div className="w-12 h-12 bg-amber-50 border border-amber-200 text-amber-600 rounded-full flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>

        <div className="space-y-1.5">
          <Badge variant="warning" size="sm">Pass Already Used</Badge>
          <h2 className="text-lg font-bold text-slate-900">Duplicate Scan Attempt</h2>
          <p className="text-xs text-slate-500">
            This single-use meal pass has already been redeemed.
          </p>
        </div>

        <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2 text-xs text-left">
          <div className="flex justify-between text-slate-500">
            <span>Token / Ref</span>
            <span className="font-mono font-semibold text-slate-900">{tokenCode}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Student</span>
            <span className="font-semibold text-slate-900">{studentLabel}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Gate Action</span>
            <span className="font-semibold text-amber-700">Do Not Admit</span>
          </div>
        </div>

        <div className="space-y-2">
          <Link href="/dashboard/staff/scanner" className="block">
            <Button fullWidth variant="primary" size="md" leftIcon={<QrCode className="w-4 h-4" />}>
              Return to Scanner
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

export default function VerificationUsedPage() {
  return (
    <StaffShell title="Verification Result" showBack backHref="/dashboard/staff/scanner" backLabel="Back to Scanner">
      <Suspense fallback={<LoadingState message="Loading result..." />}>
        <VerificationUsedContent />
      </Suspense>
    </StaffShell>
  );
}
