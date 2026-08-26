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
        <Card className="p-6 space-y-4 border-2 border-[#ba1a1a] bg-[#ffdad6]/30 shadow-floating">
          <div className="w-20 h-20 bg-[#ba1a1a] text-white rounded-full flex items-center justify-center mx-auto shadow-lg">
            <XCircle className="w-12 h-12" />
          </div>

          <div className="space-y-1">
            <Badge variant="error" size="md">
              ENTRY DENIED • TOKEN EXPIRED
            </Badge>
            <h2 className="text-2xl font-extrabold text-[#93000a]">Token Expired</h2>
            <p className="text-xs text-[#ba1a1a]">Meal session has ended. Pass no longer valid for entry.</p>
          </div>

          <div className="p-4 bg-white border border-[#ba1a1a]/30 rounded-xl space-y-2 text-xs text-left">
            <div className="flex justify-between text-[#464555]">
              <span>Token Code:</span>
              <span className="font-mono font-bold text-[#0b1c30]">QR-BKFT-440192</span>
            </div>
            <div className="flex justify-between text-[#464555]">
              <span>Student:</span>
              <span className="font-bold text-[#0b1c30]">Vicky Patel (2024ME1088)</span>
            </div>
            <div className="flex justify-between text-[#464555]">
              <span>Meal Type:</span>
              <span className="font-bold text-[#0b1c30]">Breakfast (07:30 - 09:30 AM)</span>
            </div>
            <div className="flex justify-between text-[#464555]">
              <span>Reason:</span>
              <span className="font-bold text-[#ba1a1a]">Scanned after session cut-off time</span>
            </div>
          </div>

          <Link href="/dashboard/staff/scanner" className="block pt-2">
            <Button fullWidth variant="danger" size="lg" leftIcon={<QrCode className="w-5 h-5" />}>
              Scan Next Pass
            </Button>
          </Link>
        </Card>
      </div>
    </StaffShell>
  );
}
