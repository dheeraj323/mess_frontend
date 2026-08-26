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
import { todayMeals } from '@/data/mockData';

function SuccessContent() {
  const searchParams = useSearchParams();
  const mealType = searchParams.get('meal') || 'Lunch';
  const meal = todayMeals.find((m) => m.type === mealType) || todayMeals[1];

  return (
    <div className="space-y-4 text-center max-w-md mx-auto">
      <Card className="p-6 space-y-4 border-t-4 border-t-emerald-600">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div className="space-y-1">
          <Badge variant="secondary">Payment Successful</Badge>
          <h2 className="text-xl font-bold text-gray-900">Meal Pass Confirmed!</h2>
          <p className="text-xs text-gray-500">
            Your {mealType} pass has been booked and your QR code is active.
          </p>
        </div>

        <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl space-y-2 text-xs text-left">
          <div className="flex justify-between text-gray-600">
            <span>Transaction Ref:</span>
            <span className="font-mono font-bold text-gray-900">TXN-MEAL-882194</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Meal Session:</span>
            <span className="font-semibold text-gray-900">{meal.title}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Date & Timing:</span>
            <span className="font-semibold text-gray-900">25 Aug 2026 ({meal.startTime})</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Paid via:</span>
            <span className="font-semibold text-emerald-700">UPI Payment</span>
          </div>
          <div className="flex justify-between font-bold text-gray-900 text-sm pt-2 border-t border-gray-200">
            <span>Amount Paid:</span>
            <span className="text-blue-600">₹{meal.price}.00</span>
          </div>
        </div>

        <div className="space-y-2 pt-2">
          <Link href="/dashboard/student/qr" className="block">
            <Button fullWidth variant="primary" size="lg" leftIcon={<QrCode className="w-5 h-5" />}>
              View Digital Pass QR
            </Button>
          </Link>
          <Link href="/dashboard/student" className="block">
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
