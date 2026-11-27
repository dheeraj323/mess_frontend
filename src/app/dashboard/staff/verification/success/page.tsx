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
        <Card className="p-6 space-y-4 border-2 border-emerald-600 bg-emerald-50/50 shadow-sm">
          {/* Animated Success Badge */}
          <div className="w-20 h-20 bg-emerald-600 text-white rounded-full flex items-center justify-center mx-auto shadow-md">
            <CheckCircle2 className="w-12 h-12" />
          </div>

          <div className="space-y-1">
            <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 font-bold" size="md">
              VALID PASS • ENTRY PERMITTED
            </Badge>
            <h2 className="text-2xl font-black text-emerald-950">Verification Success</h2>
            <p className="text-xs text-emerald-700 font-medium">Student authenticated for Lunch session</p>
          </div>

          {/* Student & Pass Summary Box */}
          <div className="p-4 bg-white border border-emerald-200/80 rounded-xl space-y-3 text-left">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <Avatar
                src={currentStudent.avatarUrl}
                name={currentStudent.name}
                size="lg"
                status="active"
              />
              <div>
                <h3 className="text-base font-bold text-slate-900">{currentStudent.name}</h3>
                <p className="text-xs font-semibold text-slate-600">{currentStudent.rollNumber}</p>
                <p className="text-[11px] text-slate-500">{currentStudent.hostel} • Room {currentStudent.roomNumber}</p>
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Meal Session:</span>
                <span className="font-bold text-slate-900">Lunch Deluxe Thali</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Token Code:</span>
                <span className="font-mono font-bold text-slate-900">QR-LUNCH-882194</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Validated At:</span>
                <span className="font-bold text-emerald-700">Today, 12:45 PM</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Station:</span>
                <span className="font-bold text-slate-900">Main Mess Hall - Station A</span>
              </div>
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
              Scan Next Student Pass
            </Button>
          </Link>
        </Card>
      </div>
    </StaffShell>
  );
}
