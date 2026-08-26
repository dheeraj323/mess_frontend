'use client';

import React from 'react';
import Link from 'next/link';
import { StaffShell } from '@/components/shells/StaffShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { CheckCircle2, QrCode, ArrowRight, ShieldCheck, UserCheck } from 'lucide-react';
import { currentStudent } from '@/data/mockData';

export default function VerificationSuccessPage() {
  return (
    <StaffShell title="Verification Result">
      <div className="space-y-4 text-center">
        <Card className="p-6 space-y-4 border-2 border-[#006c49] bg-[#6cf8bb]/10 shadow-floating">
          {/* Animated Success Badge */}
          <div className="w-20 h-20 bg-[#006c49] text-white rounded-full flex items-center justify-center mx-auto shadow-lg animate-bounce">
            <CheckCircle2 className="w-12 h-12" />
          </div>

          <div className="space-y-1">
            <Badge variant="secondary" size="md">
              VALID PASS • ENTRY PERMITTED
            </Badge>
            <h2 className="text-2xl font-extrabold text-[#006c49]">Verification Success</h2>
            <p className="text-xs text-[#00714d]">Student authenticated for Lunch session</p>
          </div>

          {/* Student & Pass Summary Box */}
          <div className="p-4 bg-white border border-[#006c49]/30 rounded-xl space-y-3 text-left">
            <div className="flex items-center gap-3 pb-3 border-b border-[#e2e8f0]">
              <Avatar
                src={currentStudent.avatarUrl}
                name={currentStudent.name}
                size="lg"
                status="active"
              />
              <div>
                <h3 className="text-base font-bold text-[#0b1c30]">{currentStudent.name}</h3>
                <p className="text-xs font-semibold text-[#464555]">{currentStudent.rollNumber}</p>
                <p className="text-[11px] text-[#777587]">{currentStudent.hostel} • Room {currentStudent.roomNumber}</p>
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#464555]">
                <span>Meal Session:</span>
                <span className="font-bold text-[#0b1c30]">Lunch Deluxe Thali</span>
              </div>
              <div className="flex justify-between text-[#464555]">
                <span>Token Code:</span>
                <span className="font-mono font-bold text-[#0b1c30]">QR-LUNCH-882194</span>
              </div>
              <div className="flex justify-between text-[#464555]">
                <span>Validated At:</span>
                <span className="font-bold text-[#006c49]">Today, 12:45 PM</span>
              </div>
              <div className="flex justify-between text-[#464555]">
                <span>Station:</span>
                <span className="font-bold text-[#0b1c30]">Main Mess Hall - Station A</span>
              </div>
            </div>
          </div>

          <Link href="/dashboard/staff/scanner" className="block pt-2">
            <Button
              fullWidth
              variant="secondary"
              size="lg"
              leftIcon={<QrCode className="w-5 h-5" />}
            >
              Scan Next Student Pass
            </Button>
          </Link>
        </Card>
      </div>
    </StaffShell>
  );
}
