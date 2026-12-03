'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { StudentShell } from '@/components/shells/StudentShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';
import { CheckCircle2, QrCode, Home } from 'lucide-react';

function SuccessContent() {
  const searchParams = useSearchParams();
  const mealType = searchParams.get('meal') || 'Meal';
  const bookingId = searchParams.get('bookingId') || searchParams.get('mealBookingId') || '';
  const paymentId = searchParams.get('paymentId') || '';

  return (
    <div className="max-w-md mx-auto">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5 text-center">
        <div className="w-12 h-12 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-6 h-6" />
        </div>

        <div className="space-y-1.5">
          <Badge variant="primary" size="sm">Payment Successful</Badge>
          <h2 className="text-lg font-bold text-slate-900">Meal Pass Confirmed</h2>
          <p className="text-xs text-slate-500">
            Your {mealType} pass has been booked and issued.
          </p>
        </div>

        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-2 text-xs text-left">
          {bookingId && (
            <div className="flex justify-between text-slate-500">
              <span>Booking Ref</span>
              <span className="font-mono font-semibold text-slate-900">#{bookingId}</span>
            </div>
          )}
          {paymentId && (
            <div className="flex justify-between text-slate-500">
              <span>Payment Ref</span>
              <span className="font-mono font-semibold text-slate-900">#{paymentId}</span>
            </div>
          )}
          <div className="flex justify-between text-slate-500">
            <span>Payment Method</span>
            <span className="font-semibold text-emerald-700">Razorpay</span>
          </div>
        </div>

        <div className="space-y-2">
          {bookingId ? (
            <Link href={`/dashboard/student/booking-details?mealBookingId=${bookingId}`} className="block">
              <Button fullWidth variant="primary" size="md" leftIcon={<QrCode className="w-4 h-4" />}>
                View Booking Details
              </Button>
            </Link>
          ) : (
            <Link href="/dashboard/student/qr" className="block">
              <Button fullWidth variant="primary" size="md" leftIcon={<QrCode className="w-4 h-4" />}>
                Open QR Pass
              </Button>
            </Link>
          )}
          <Link href="/dashboard/student" className="block">
            <Button fullWidth variant="outline" size="md" leftIcon={<Home className="w-4 h-4" />}>
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <StudentShell title="Payment Confirmed" showBack backHref="/dashboard/student">
      <Suspense fallback={<LoadingState message="Loading receipt details..." />}>
        <SuccessContent />
      </Suspense>
    </StudentShell>
  );
}
