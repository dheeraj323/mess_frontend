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
        <Card className="p-6 space-y-4 border-2 border-[#d97706] bg-[#ffd4a4]/20 shadow-floating">
          <div className="w-20 h-20 bg-[#d97706] text-white rounded-full flex items-center justify-center mx-auto shadow-lg">
            <AlertTriangle className="w-12 h-12" />
          </div>

          <div className="space-y-1">
            <Badge variant="warning" size="md">
              ENTRY DENIED • PASS ALREADY USED
            </Badge>
            <h2 className="text-2xl font-extrabold text-[#684000]">Duplicate Scan Attempt</h2>
            <p className="text-xs text-[#684000]">This single-use meal pass has already been validated.</p>
          </div>

          <div className="p-4 bg-white border border-[#d97706]/30 rounded-xl space-y-2 text-xs text-left">
            <div className="flex justify-between text-[#464555]">
              <span>Token Code:</span>
              <span className="font-mono font-bold text-[#0b1c30]">QR-BKFT-112049</span>
            </div>
            <div className="flex justify-between text-[#464555]">
              <span>Student:</span>
              <span className="font-bold text-[#0b1c30]">{currentStudent.name} ({currentStudent.rollNumber})</span>
            </div>
            <div className="flex justify-between text-[#464555]">
              <span>First Validated At:</span>
              <span className="font-bold text-[#684000]">Today, 08:14 AM</span>
            </div>
            <div className="flex justify-between text-[#464555]">
              <span>Validated Station:</span>
              <span className="font-bold text-[#0b1c30]">Main Mess Hall - Station A</span>
            </div>
          </div>

          <Link href="/dashboard/staff/scanner" className="block pt-2">
            <Button fullWidth variant="primary" size="lg" leftIcon={<QrCode className="w-5 h-5" />}>
              Return to Scanner
            </Button>
          </Link>
        </Card>
      </div>
    </StaffShell>
  );
}
