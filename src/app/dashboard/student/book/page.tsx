'use client';

import React, { useState, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { StudentShell } from '@/components/shells/StudentShell';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { LoadingState } from '@/components/ui/LoadingState';
import { todayMeals } from '@/data/mockData';
import {
  Clock,
  MapPin,
  ShieldCheck,
  ArrowRight,
  Sun,
  Moon,
  Coffee,
  Ticket,
  CheckCircle2,
  ChevronRight,
  Info,
} from 'lucide-react';

/**
 * Dynamically calculates the booking cutoff time based on meal start time.
 * Default rule: 2 hours prior to session start.
 */
function calculateCutoffTime(startTimeStr: string, hoursPrior = 2): { cutoffTime: string; text: string } {
  const match = startTimeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!match) return { cutoffTime: startTimeStr, text: `2 hours before ${startTimeStr}` };

  let [, hoursStr, minsStr, period] = match;
  let hours = parseInt(hoursStr, 10);
  const mins = parseInt(minsStr, 10);
  period = period.toUpperCase();

  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;

  let totalMins = hours * 60 + mins - hoursPrior * 60;
  if (totalMins < 0) totalMins += 24 * 60;

  const cutoffHours24 = Math.floor(totalMins / 60);
  const cutoffMins = totalMins % 60;

  const cutoffPeriod = cutoffHours24 >= 12 ? 'PM' : 'AM';
  let cutoffHours12 = cutoffHours24 % 12;
  if (cutoffHours12 === 0) cutoffHours12 = 12;

  const formattedMins = cutoffMins < 10 ? `0${cutoffMins}` : `${cutoffMins}`;
  const cutoffTime = `${cutoffHours12}:${formattedMins} ${cutoffPeriod}`;

  return {
    cutoffTime,
    text: `${hoursPrior} hours before your ${startTimeStr} meal`,
  };
}

/**
 * Dynamically generates date options starting from current system date.
 */
function getDynamicBookingDates() {
  const today = new Date();
  const dates = [];
  
  for (let i = 0; i < 3; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const isoDate = `${year}-${month}-${day}`;

    const dayName = d.toLocaleDateString('en-IN', { weekday: 'short' });
    const dayNum = d.getDate();
    const monthName = d.toLocaleDateString('en-IN', { month: 'short' });

    const tag = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : dayName;
    const formattedDate = `${dayNum} ${monthName} ${year}`;

    dates.push({
      value: isoDate,
      label: `${dayName}, ${formattedDate} (${tag})`,
      formattedDate: `${dayNum} ${monthName} ${year}`,
      tag,
    });
  }

  return dates;
}

function MealBookingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMealType = searchParams.get('meal') || 'Lunch';

  // Available meals (Breakfast, Lunch, Dinner)
  const availableMeals = useMemo(() => todayMeals.filter((m) => m.type !== 'Snack'), []);
  const bookingDates = useMemo(() => getDynamicBookingDates(), []);

  const [selectedMealType, setSelectedMealType] = useState<string>(initialMealType);
  const [selectedDate, setSelectedDate] = useState<string>(bookingDates[0].value);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [showFullMenu, setShowFullMenu] = useState<boolean>(false);

  const selectedMeal = useMemo(
    () => availableMeals.find((m) => m.type === selectedMealType) || availableMeals[1],
    [availableMeals, selectedMealType]
  );

  const selectedDateObj = useMemo(
    () => bookingDates.find((d) => d.value === selectedDate) || bookingDates[0],
    [bookingDates, selectedDate]
  );

  const cutoff = useMemo(
    () => calculateCutoffTime(selectedMeal.startTime, 2),
    [selectedMeal.startTime]
  );

  const handleProceedToPayment = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      const isAlreadyBooked = (selectedMealType === 'Lunch' && selectedDate === bookingDates[0].value);
      if (isAlreadyBooked) {
        router.push(`/dashboard/student/payment/already-booked?meal=${selectedMealType}&date=${selectedDate}`);
      } else {
        router.push(`/dashboard/student/payment?meal=${selectedMealType}&date=${selectedDate}`);
      }
    }, 600);
  };

  // Standardized meal icons using single consistent brand blue style
  const getMealIcon = (type: string) => {
    switch (type) {
      case 'Breakfast':
        return <Coffee className="w-4 h-4 text-blue-600 shrink-0" />;
      case 'Lunch':
        return <Sun className="w-4 h-4 text-blue-600 shrink-0" />;
      case 'Dinner':
        return <Moon className="w-4 h-4 text-blue-600 shrink-0" />;
      default:
        return <Ticket className="w-4 h-4 text-blue-600 shrink-0" />;
    }
  };

  return (
    <Card className="max-w-xl mx-auto space-y-6">
      {/* Header with clear "My Passes" link */}
      <CardHeader
        title="Digital Meal Pass Booking"
        subtitle="Select meal session, date & venue"
        action={
          <Link
            href="/dashboard/student/bookings"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors focus-visible:outline-2 focus-visible:outline-blue-600"
            title="View my active meal passes"
            aria-label="View My Passes"
          >
            <Ticket className="w-3.5 h-3.5 text-blue-600" />
            <span>My Passes</span>
          </Link>
        }
      />

      <CardContent className="space-y-6 pt-1">
        {/* 1. Meal Session Selection Cards */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              1. Select Meal Session
            </label>
            <span className="text-[11px] text-slate-400 font-medium">Step 1 of 3</span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {availableMeals.map((m) => {
              const isSelected = m.type === selectedMealType;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => setSelectedMealType(m.type)}
                  className={`p-3.5 text-left border rounded-xl transition-all relative flex flex-col justify-between h-24 ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/30 text-slate-900 shadow-xs'
                      : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50 hover:border-slate-300'
                  } focus-visible:outline-2 focus-visible:outline-blue-600`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-1.5">
                      {getMealIcon(m.type)}
                      <span className="text-xs font-bold text-slate-900">{m.type}</span>
                    </div>
                    {isSelected && (
                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
                    )}
                  </div>

                  <div className="mt-auto">
                    <div className="text-sm font-extrabold text-slate-900">₹{m.price}</div>
                    <div className="text-[11px] text-slate-500 font-medium">{m.startTime}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Date Selection */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              2. Select Date
            </label>
            <span className="text-[11px] text-blue-600 font-semibold">{selectedDateObj.tag}</span>
          </div>

          <Select
            aria-label="Select Meal Date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            options={bookingDates.map((d) => ({
              value: d.value,
              label: d.label,
            }))}
          />
        </div>

        {/* 3. Venue, Dynamic Booking Cutoff & Pass Delivery Section */}
        <div className="py-3 px-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
          <div className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <span className="text-xs font-bold text-slate-900 block">Main Mess Hall</span>
              <span className="text-[11px] text-slate-500">Hostel Dining Block 2, Ground Floor</span>
            </div>
          </div>

          <div className="border-t border-slate-200/80 pt-2.5 flex items-start gap-2.5">
            <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-slate-900">
                Booking closes at {cutoff.cutoffTime}
              </div>
              <div className="text-[11px] text-slate-500">
                2 hours before your {selectedMeal.startTime} {selectedMeal.type.toLowerCase()}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200/80 pt-2.5 flex items-center gap-2.5 text-xs text-emerald-800 font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Digital pass issued instantly after payment</span>
          </div>
        </div>

        {/* 4. Menu Preview Section */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Included Menu ({selectedMeal.menuItems.length} items)
            </span>
            <button
              type="button"
              onClick={() => setShowFullMenu(!showFullMenu)}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              {showFullMenu ? 'Hide menu ↑' : 'View full menu →'}
            </button>
          </div>

          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
            <div className="grid grid-cols-2 gap-2">
              {selectedMeal.menuItems
                .slice(0, showFullMenu ? selectedMeal.menuItems.length : 4)
                .map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-slate-800 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
                    <span className="truncate">{item}</span>
                  </div>
                ))}
            </div>
            {!showFullMenu && selectedMeal.menuItems.length > 4 && (
              <p className="text-[11px] text-slate-500 mt-2 font-medium">
                + {selectedMeal.menuItems.length - 4} more items included.
              </p>
            )}
          </div>
        </div>

        {/* 5. Checkout Summary & Dark Navy Primary Action Bar */}
        <div className="bg-slate-900 text-white rounded-xl p-4 sm:p-5 space-y-4 shadow-md mt-4">
          <div className="flex items-end justify-between border-b border-slate-800 pb-3">
            <div>
              <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider block">
                Total Payable
              </span>
              <div className="text-3xl font-extrabold text-white tracking-tight">
                ₹{selectedMeal.price}
              </div>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-emerald-400 text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                Instant Pass
              </span>
            </div>
          </div>

          {/* Concise Order Confirmation Summary */}
          <div className="text-xs text-slate-300 space-y-1 font-medium bg-slate-800/80 p-3 rounded-lg border border-slate-700/80">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white text-sm">
                {selectedMeal.type} · {selectedMeal.startTime}
              </span>
              <span className="font-mono text-slate-400 text-[11px]">Main Mess</span>
            </div>
            <div className="text-slate-400">
              {selectedDateObj.formattedDate} · Main Mess Hall
            </div>
          </div>

          {/* Primary CTA Button */}
          <Button
            fullWidth
            variant="primary"
            size="lg"
            disabled={isSubmitting}
            onClick={handleProceedToPayment}
            className="h-12 text-sm font-bold bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white shadow-sm transition-all flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-white"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Processing payment...</span>
              </>
            ) : (
              <>
                <span>Pay ₹{selectedMeal.price} & Get Digital Pass</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </>
            )}
          </Button>
        </div>
      </CardContent>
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
