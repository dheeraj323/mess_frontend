'use client';

import React from 'react';
import Link from 'next/link';
import { StaffShell } from '@/components/shells/StaffShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { XCircle, QrCode, ShieldAlert } from 'lucide-react';

export default function VerificationExpiredPage() {
  return (
    <StaffShell title="Verification Result">
      <div className="space-y-4 text-center">
        <Card className="p-6 space-y-4 border-2 border-red-300 bg-red-50/50 shadow-sm">
          <div className="w-20 h-20 bg-red-600 text-white rounded-full flex items-center justify-center mx-auto shadow-md">
            <XCircle className="w-12 h-12" />
          </div>

          <div className="space-y-1">
            <Badge variant="error" size="md">
              ENTRY DENIED • TOKEN EXPIRED
            </Badge>
            <h2 className="text-2xl font-black text-red-950">Token Expired</h2>
            <p className="text-xs text-red-800 font-medium">Meal session has ended. Pass no longer valid for entry.</p>
          </div>

          <div className="p-4 bg-white border border-red-200 rounded-xl space-y-2 text-xs text-left">
            <div className="flex justify-between text-slate-600">
              <span>Token Code:</span>
              <span className="font-mono font-bold text-slate-900">QR-BKFT-440192</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Student:</span>
              <span className="font-bold text-slate-900">Vicky Patel (2024ME1088)</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Meal Type:</span>
              <span className="font-bold text-slate-900">Breakfast (07:30 - 09:30 AM)</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Reason:</span>
              <span className="font-bold text-red-700">Scanned after session cut-off time</span>
            </div>
          </div>

          <Link href="/dashboard/staff/scanner" className="block pt-2">
            <Button
              fullWidth
              variant="primary"
              size="lg"
              leftIcon={<QrCode className="w-5 h-5" />}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-xs"
            >
              Scan Next Pass
            </Button>
          </Link>
        </Card>
      </div>
    </StaffShell>
  );
}
