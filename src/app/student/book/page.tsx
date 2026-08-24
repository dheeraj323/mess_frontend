'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { StudentShell } from '@/components/shells/StudentShell';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { LoadingState } from '@/components/ui/LoadingState';
import { todayMeals } from '@/data/mockData';
import { Clock, Utensils, MapPin, ShieldCheck, ArrowRight } from 'lucide-react';

function MealBookingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMealType = searchParams.get('meal') || 'Lunch';

  const [selectedMealType, setSelectedMealType] = useState<string>(initialMealType);
  const [selectedDate, setSelectedDate] = useState<string>('2026-08-25');

  const selectedMeal = todayMeals.find((m) => m.type === selectedMealType) || todayMeals[1];

  const handleProceedToPayment = () => {
    if (selectedMealType === 'Lunch') {
      router.push(`/student/payment/already-booked?meal=${selectedMealType}&date=${selectedDate}`);
    } else {
      router.push(`/student/payment?meal=${selectedMealType}&date=${selectedDate}`);
    }
  };

  return (
    <Card className="space-y-4">
      <CardHeader
        title="Book a Digital Meal Pass"
        subtitle="Select session, date & venue"
        action={<Utensils className="w-5 h-5 text-[#4f46e5]" />}
      />

      <CardContent className="space-y-4 pt-1">
        {/* Meal Type Pills */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#464555]">
            Select Meal Session
          </label>
          <div className="grid grid-cols-2 gap-2">
            {todayMeals.map((m) => {
              const isSelected = m.type === selectedMealType;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMealType(m.type)}
                  className={`p-3 text-left border rounded-xl transition-all ${
                    isSelected
                      ? 'border-[#4f46e5] bg-[#eff4ff] ring-2 ring-[#4f46e5]/20 font-bold text-[#3525cd]'
                      : 'border-[#e2e8f0] bg-white text-[#0b1c30] hover:bg-[#f8f9ff]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm">{m.type}</span>
                    <span className="text-xs font-bold text-[#0b1c30]">₹{m.price}</span>
                  </div>
                  <span className="text-[11px] text-[#777587] block mt-0.5">{m.startTime}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Date Selector */}
        <Select
          label="Select Date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          options={[
            { value: '2026-08-25', label: 'Today (25 Aug 2026)' },
            { value: '2026-08-26', label: 'Tomorrow (26 Aug 2026)' },
            { value: '2026-08-27', label: 'Thursday (27 Aug 2026)' },
          ]}
        />

        {/* Mess Information & Booking Deadline */}
        <div className="p-3.5 bg-[#f8f9ff] border border-[#e2e8f0] rounded-xl space-y-2 text-xs">
          <div className="flex items-center gap-2 font-bold text-[#0b1c30]">
            <MapPin className="w-4 h-4 text-[#4f46e5]" />
            <span>Venue: Main Mess Hall - Station A</span>
          </div>
          <div className="flex items-center gap-2 text-[#464555]">
            <Clock className="w-4 h-4 text-[#d97706]" />
            <span>Booking Cut-off Deadline: 2 hours prior ({selectedMeal.startTime})</span>
          </div>
          <div className="flex items-center gap-2 text-[#006c49] font-medium pt-1 border-t border-[#e2e8f0]">
            <ShieldCheck className="w-4 h-4" />
            <span>Includes 100% Wallet Refund policy if cancelled before cut-off</span>
          </div>
        </div>

        {/* Menu Preview */}
        <div className="space-y-1.5">
          <span className="block text-xs font-semibold uppercase tracking-wider text-[#464555]">
            Menu Items Preview
          </span>
          <div className="p-3 bg-[#eff4ff] rounded-xl text-xs font-medium text-[#0b1c30]">
            {selectedMeal.menuItems.join(' • ')}
          </div>
        </div>

        {/* Price & Summary */}
        <div className="p-4 bg-[#0b1c30] text-white rounded-xl flex items-center justify-between">
          <div>
            <span className="text-xs text-[#c7c4d8] block">Total Amount</span>
            <span className="text-2xl font-extrabold">₹{selectedMeal.price}</span>
          </div>
          <Badge variant="secondary">Wallet Auto-Deduct</Badge>
        </div>
      </CardContent>

      <CardFooter className="flex-col space-y-2">
        <Button
          fullWidth
          variant="primary"
          size="lg"
          rightIcon={<ArrowRight className="w-4 h-4" />}
          onClick={handleProceedToPayment}
        >
          Proceed to Payment
        </Button>
      </CardFooter>
    </Card>
  );
}

export default function MealBookingPage() {
  return (
    <StudentShell title="Meal Booking" showBack>
      <Suspense fallback={<LoadingState message="Loading booking details..." />}>
        <MealBookingContent />
      </Suspense>
    </StudentShell>
  );
}
