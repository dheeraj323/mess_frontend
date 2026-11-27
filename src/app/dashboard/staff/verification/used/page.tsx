'use client';

import React from 'react';
import Link from 'next/link';
import { StaffShell } from '@/components/shells/StaffShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { AlertTriangle, QrCode } from 'lucide-react';
import { currentStudent } from '@/data/mockData';

export default function VerificationUsedPage() {
  return (
    <StaffShell title="Verification Result">
      <div className="space-y-4 text-center">
        <Card className="p-6 space-y-4 border-2 border-amber-300 bg-amber-50/50 shadow-sm">
          <div className="w-20 h-20 bg-amber-500 text-white rounded-full flex items-center justify-center mx-auto shadow-md">
            <AlertTriangle className="w-12 h-12" />
          </div>

          <div className="space-y-1">
            <Badge variant="warning" size="md">
              ENTRY DENIED • PASS ALREADY USED
            </Badge>
            <h2 className="text-2xl font-black text-amber-950">Duplicate Scan Attempt</h2>
            <p className="text-xs text-amber-800 font-medium">This single-use meal pass has already been validated.</p>
          </div>

          <div className="p-4 bg-white border border-amber-200 rounded-xl space-y-2 text-xs text-left">
            <div className="flex justify-between text-slate-600">
              <span>Token Code:</span>
              <span className="font-mono font-bold text-slate-900">QR-BKFT-112049</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Student:</span>
              <span className="font-bold text-slate-900">{currentStudent.name} ({currentStudent.rollNumber})</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>First Validated At:</span>
              <span className="font-bold text-amber-700">Today, 08:14 AM</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Validated Station:</span>
              <span className="font-bold text-slate-900">Main Mess Hall - Station A</span>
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
              Return to Scanner
            </Button>
          </Link>
        </Card>
      </div>
    </StaffShell>
  );
}
