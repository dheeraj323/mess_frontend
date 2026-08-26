'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { StudentShell } from '@/components/shells/StudentShell';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';
import { todayMeals } from '@/data/mockData';
import { CreditCard, Smartphone, ShieldCheck } from 'lucide-react';

function PaymentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mealType = searchParams.get('meal') || 'Lunch';
  const date = searchParams.get('date') || '2026-08-25';

  const meal = todayMeals.find((m) => m.type === mealType) || todayMeals[1];
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card'>('upi');
  const [simulateFailure, setSimulateFailure] = useState(false);

  const handlePayNow = () => {
    const targetStatus = simulateFailure ? 'failed' : 'success';
    router.push(`/dashboard/student/payment/processing?result=${targetStatus}&meal=${mealType}`);
  };

  return (
    <div className="space-y-4">
      {/* Booking Summary */}
      <Card className="border-t-4 border-t-blue-600 space-y-3">
        <CardHeader
          title="Booking Summary"
          subtitle="Review your meal booking details"
          action={<Badge variant="primary">{mealType} Pass</Badge>}
        />

        <CardContent className="space-y-3 pt-1 text-xs">
          <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl space-y-1.5">
            <div className="flex justify-between text-gray-600">
              <span>Meal Title:</span>
              <span className="font-semibold text-gray-900">{meal.title}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Date & Timing:</span>
              <span className="font-semibold text-gray-900">{date} ({meal.startTime})</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Mess Venue:</span>
              <span className="font-semibold text-gray-900">Main Mess Hall - Station A</span>
            </div>
          </div>

          <div className="p-3 bg-blue-50/50 rounded-xl space-y-1.5">
            <div className="flex justify-between text-gray-600">
              <span>Meal Base Fee</span>
              <span>₹{meal.price}.00</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Platform Taxes</span>
              <span>₹0.00</span>
            </div>
            <div className="flex justify-between font-bold text-gray-900 text-sm pt-1.5 border-t border-gray-200">
              <span>Total Amount Payable</span>
              <span className="text-blue-600">₹{meal.price}.00</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Method Selector */}
      <Card className="space-y-3">
        <CardHeader title="Select Payment Method" subtitle="Choose how you want to pay" />

        <CardContent className="space-y-2 pt-1">
          <label
            onClick={() => setPaymentMethod('upi')}
            className={`flex items-center justify-between p-3.5 border rounded-xl cursor-pointer transition-all ${
              paymentMethod === 'upi'
                ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-500/20'
                : 'border-gray-200 bg-white hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-600 text-white rounded-lg">
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-900">UPI (GooglePay / PhonePe / Paytm)</p>
                <p className="text-[11px] text-gray-500">Instant QR scan payment</p>
              </div>
            </div>
            <input type="radio" checked={paymentMethod === 'upi'} onChange={() => {}} className="text-blue-600" />
          </label>

          <label
            onClick={() => setPaymentMethod('card')}
            className={`flex items-center justify-between p-3.5 border rounded-xl cursor-pointer transition-all ${
              paymentMethod === 'card'
                ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-500/20'
                : 'border-gray-200 bg-white hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 text-white rounded-lg">
                <CreditCard className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-900">Credit / Debit Card</p>
                <p className="text-[11px] text-gray-500">Visa, Mastercard, RuPay</p>
              </div>
            </div>
            <input type="radio" checked={paymentMethod === 'card'} onChange={() => {}} className="text-blue-600" />
          </label>
        </CardContent>

        <div className="px-5 pb-2">
          <label className="flex items-center gap-2 text-xs text-gray-500 cursor-pointer">
            <input
              type="checkbox"
              checked={simulateFailure}
              onChange={(e) => setSimulateFailure(e.target.checked)}
              className="rounded border-gray-300"
            />
            <span>Simulate Payment Failure Flow (For Testing)</span>
          </label>
        </div>

        <CardFooter>
          <Button
            fullWidth
            variant="primary"
            size="lg"
            leftIcon={<ShieldCheck className="w-4 h-4" />}
            onClick={handlePayNow}
          >
            Pay ₹{meal.price} & Book Pass
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

export default function PaymentCheckoutPage() {
  return (
    <StudentShell title="Payment Checkout" showBack>
      <Suspense fallback={<LoadingState message="Loading payment checkout..." />}>
        <PaymentContent />
      </Suspense>
    </StudentShell>
  );
}
