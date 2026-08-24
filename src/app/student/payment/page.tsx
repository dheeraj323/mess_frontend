'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { StudentShell } from '@/components/shells/StudentShell';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';
import { currentStudent, todayMeals } from '@/data/mockData';
import { CreditCard, Wallet, Smartphone, ShieldCheck } from 'lucide-react';

function PaymentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mealType = searchParams.get('meal') || 'Lunch';
  const date = searchParams.get('date') || '2026-08-25';

  const meal = todayMeals.find((m) => m.type === mealType) || todayMeals[1];
  const [paymentMethod, setPaymentMethod] = useState<'wallet' | 'upi' | 'card'>('wallet');
  const [simulateFailure, setSimulateFailure] = useState(false);

  const handlePayNow = () => {
    const targetStatus = simulateFailure ? 'failed' : 'success';
    router.push(`/student/payment/processing?result=${targetStatus}&meal=${mealType}`);
  };

  return (
    <div className="space-y-4">
      {/* Booking Summary */}
      <Card className="border-t-4 border-t-[#4f46e5] space-y-3">
        <CardHeader
          title="Booking Summary"
          subtitle="Review your meal booking details"
          action={<Badge variant="primary">{mealType} Pass</Badge>}
        />

        <CardContent className="space-y-3 pt-1 text-xs">
          <div className="p-3 bg-[#f8f9ff] border border-[#e2e8f0] rounded-xl space-y-1.5">
            <div className="flex justify-between text-[#464555]">
              <span>Meal Title:</span>
              <span className="font-bold text-[#0b1c30]">{meal.title}</span>
            </div>
            <div className="flex justify-between text-[#464555]">
              <span>Date & Timing:</span>
              <span className="font-bold text-[#0b1c30]">{date} ({meal.startTime})</span>
            </div>
            <div className="flex justify-between text-[#464555]">
              <span>Mess Venue:</span>
              <span className="font-bold text-[#0b1c30]">Main Mess Hall - Station A</span>
            </div>
          </div>

          <div className="p-3 bg-[#eff4ff] rounded-xl space-y-1.5">
            <div className="flex justify-between text-[#464555]">
              <span>Meal Base Fee</span>
              <span>₹{meal.price}.00</span>
            </div>
            <div className="flex justify-between text-[#464555]">
              <span>Platform Taxes</span>
              <span>₹0.00</span>
            </div>
            <div className="flex justify-between font-extrabold text-[#0b1c30] text-sm pt-1.5 border-t border-[#c7c4d8]">
              <span>Total Amount Payable</span>
              <span className="text-[#3525cd]">₹{meal.price}.00</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Method Selector */}
      <Card className="space-y-3">
        <CardHeader title="Select Payment Method" subtitle="Choose how you want to pay" />

        <CardContent className="space-y-2 pt-1">
          <label
            onClick={() => setPaymentMethod('wallet')}
            className={`flex items-center justify-between p-3.5 border rounded-xl cursor-pointer transition-all ${
              paymentMethod === 'wallet'
                ? 'border-[#4f46e5] bg-[#eff4ff] ring-2 ring-[#4f46e5]/20'
                : 'border-[#e2e8f0] bg-white hover:bg-[#f8f9ff]'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#4f46e5] text-white rounded-lg">
                <Wallet className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#0b1c30]">Mess Wallet Credits</p>
                <p className="text-[11px] text-[#006c49] font-semibold">Available: ₹{currentStudent.balance}</p>
              </div>
            </div>
            <input type="radio" checked={paymentMethod === 'wallet'} onChange={() => {}} className="text-[#4f46e5]" />
          </label>

          <label
            onClick={() => setPaymentMethod('upi')}
            className={`flex items-center justify-between p-3.5 border rounded-xl cursor-pointer transition-all ${
              paymentMethod === 'upi'
                ? 'border-[#4f46e5] bg-[#eff4ff] ring-2 ring-[#4f46e5]/20'
                : 'border-[#e2e8f0] bg-white hover:bg-[#f8f9ff]'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#006c49] text-white rounded-lg">
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#0b1c30]">UPI (GooglePay / PhonePe / Paytm)</p>
                <p className="text-[11px] text-[#777587]">Instant QR scan payment</p>
              </div>
            </div>
            <input type="radio" checked={paymentMethod === 'upi'} onChange={() => {}} className="text-[#4f46e5]" />
          </label>

          <label
            onClick={() => setPaymentMethod('card')}
            className={`flex items-center justify-between p-3.5 border rounded-xl cursor-pointer transition-all ${
              paymentMethod === 'card'
                ? 'border-[#4f46e5] bg-[#eff4ff] ring-2 ring-[#4f46e5]/20'
                : 'border-[#e2e8f0] bg-white hover:bg-[#f8f9ff]'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#3525cd] text-white rounded-lg">
                <CreditCard className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#0b1c30]">Credit / Debit Card</p>
                <p className="text-[11px] text-[#777587]">Visa, Mastercard, RuPay</p>
              </div>
            </div>
            <input type="radio" checked={paymentMethod === 'card'} onChange={() => {}} className="text-[#4f46e5]" />
          </label>
        </CardContent>

        <div className="px-5 pb-2">
          <label className="flex items-center gap-2 text-xs text-[#777587] cursor-pointer">
            <input
              type="checkbox"
              checked={simulateFailure}
              onChange={(e) => setSimulateFailure(e.target.checked)}
              className="rounded border-[#c7c4d8]"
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
