'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { StudentShell } from '@/components/shells/StudentShell';
import { Card } from '@/components/ui/Card';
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
    <div className="space-y-4 text-center">
      <Card className="p-6 space-y-4 border-2 border-[#d97706] bg-[#ffd4a4]/20 shadow-floating">
        <div className="w-20 h-20 bg-[#d97706] text-white rounded-full flex items-center justify-center mx-auto shadow-md">
          <AlertTriangle className="w-10 h-10" />
        </div>

        <div className="space-y-1">
          <Badge variant="warning" size="md">
            PASS ALREADY BOOKED
          </Badge>
          <h2 className="text-xl font-extrabold text-[#684000]">You Already Have an Active Pass</h2>
          <p className="text-xs text-[#684000]">
            You have already booked a {mealType} pass for {date}. Duplicate bookings are not required.
          </p>
        </div>

        <div className="p-4 bg-white border border-[#d97706]/30 rounded-xl space-y-2 text-xs text-left">
          <div className="flex justify-between text-[#464555]">
            <span>Existing Booking Ref:</span>
            <span className="font-mono font-bold text-[#0b1c30]">{bookingRef}</span>
          </div>
          <div className="flex justify-between text-[#464555]">
            <span>Student Name:</span>
            <span className="font-bold text-[#0b1c30]">{studentName}</span>
          </div>
          <div className="flex justify-between text-[#464555]">
            <span>Meal Session:</span>
            <span className="font-bold text-[#0b1c30]">{mealType} Pass</span>
          </div>
          <div className="flex justify-between text-[#464555]">
            <span>Date & Timing:</span>
            <span className="font-bold text-[#0b1c30]">{date} (12:30 PM)</span>
          </div>
          <div className="flex justify-between text-[#464555]">
            <span>Pass Status:</span>
            <span className="font-bold text-[#006c49]">Active & Ready to Scan</span>
          </div>
        </div>

        <div className="space-y-2 pt-2">
          <Link href="/dashboard/student/qr" className="block">
            <Button fullWidth variant="primary" size="lg" leftIcon={<QrCode className="w-5 h-5" />}>
              Access Existing QR Token
            </Button>
          </Link>
          <Link href="/dashboard/student" className="block">
            <Button fullWidth variant="outline" leftIcon={<Home className="w-4 h-4" />}>
              Return to Dashboard
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}

export default function AlreadyBookedPage() {
  return (
    <StudentShell title="Booking Notice" showBack>
      <Suspense fallback={<LoadingState message="Loading booking status..." />}>
        <AlreadyBookedContent />
      </Suspense>
    </StudentShell>
  );
}
