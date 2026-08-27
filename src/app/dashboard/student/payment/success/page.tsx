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

function SuccessContent() {
  const searchParams = useSearchParams();
  const mealType = searchParams.get('meal') || 'Meal';
  const bookingId = searchParams.get('bookingId') || searchParams.get('mealBookingId') || '';
  const paymentId = searchParams.get('paymentId') || '';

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
            Your {mealType} pass has been booked successfully.
          </p>
        </div>

        <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl space-y-2 text-xs text-left">
          {bookingId && (
            <div className="flex justify-between text-gray-600">
              <span>Booking Ref:</span>
              <span className="font-mono font-bold text-gray-900">#{bookingId}</span>
            </div>
          )}
          {paymentId && (
            <div className="flex justify-between text-gray-600">
              <span>Payment Ref:</span>
              <span className="font-mono font-bold text-gray-900">#{paymentId}</span>
            </div>
          )}
          <div className="flex justify-between text-gray-600">
            <span>Payment Method:</span>
            <span className="font-semibold text-emerald-700">Razorpay Gateway</span>
          </div>
        </div>

        <div className="space-y-2 pt-2">
          {bookingId ? (
            <Link href={`/dashboard/student/booking-details?mealBookingId=${bookingId}`} className="block">
              <Button fullWidth variant="primary" size="lg" leftIcon={<QrCode className="w-5 h-5" />}>
                View Booking Pass Details
              </Button>
            </Link>
          ) : null}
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
