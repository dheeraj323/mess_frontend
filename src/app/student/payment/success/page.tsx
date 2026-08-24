'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { StudentShell } from '@/components/shells/StudentShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';
import { CheckCircle2, QrCode, Home } from 'lucide-react';
import { currentStudent, todayMeals } from '@/data/mockData';

function SuccessContent() {
  const searchParams = useSearchParams();
  const mealType = searchParams.get('meal') || 'Lunch';
  const meal = todayMeals.find((m) => m.type === mealType) || todayMeals[1];

  return (
    <div className="space-y-4 text-center">
      <Card className="p-6 space-y-4 border-t-4 border-t-[#006c49]">
        <div className="w-20 h-20 bg-[#6cf8bb]/30 text-[#006c49] rounded-full flex items-center justify-center mx-auto shadow-md">
          <CheckCircle2 className="w-12 h-12" />
        </div>

        <div className="space-y-1">
          <Badge variant="secondary">Payment Successful</Badge>
          <h2 className="text-2xl font-extrabold text-[#0b1c30]">Meal Pass Confirmed!</h2>
          <p className="text-xs text-[#464555]">
            Your {mealType} pass has been booked and your QR code is active.
          </p>
        </div>

        <div className="p-4 bg-[#f8f9ff] border border-[#e2e8f0] rounded-xl space-y-2 text-xs text-left">
          <div className="flex justify-between text-[#464555]">
            <span>Transaction Ref:</span>
            <span className="font-mono font-bold text-[#0b1c30]">TXN-MEAL-882194</span>
          </div>
          <div className="flex justify-between text-[#464555]">
            <span>Meal Session:</span>
            <span className="font-bold text-[#0b1c30]">{meal.title}</span>
          </div>
          <div className="flex justify-between text-[#464555]">
            <span>Date & Timing:</span>
            <span className="font-bold text-[#0b1c30]">25 Aug 2026 ({meal.startTime})</span>
          </div>
          <div className="flex justify-between text-[#464555]">
            <span>Paid via:</span>
            <span className="font-bold text-[#006c49]">Mess Wallet Credits</span>
          </div>
          <div className="flex justify-between font-bold text-[#0b1c30] text-sm pt-2 border-t border-[#e2e8f0]">
            <span>Amount Deducted:</span>
            <span className="text-[#3525cd]">₹{meal.price}.00</span>
          </div>
        </div>

        <div className="space-y-2 pt-2">
          <Link href="/student/qr" className="block">
            <Button fullWidth variant="primary" size="lg" leftIcon={<QrCode className="w-5 h-5" />}>
              View Digital Pass QR
            </Button>
          </Link>
          <Link href="/student/dashboard" className="block">
            <Button fullWidth variant="outline" leftIcon={<Home className="w-4 h-4" />}>
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <StudentShell title="Payment Confirmed">
      <Suspense fallback={<LoadingState message="Loading receipt details..." />}>
        <SuccessContent />
      </Suspense>
    </StudentShell>
  );
}
