'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { StudentShell } from '@/components/shells/StudentShell';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { LoadingState } from '@/components/ui/LoadingState';
import {
  getAllMealSettings,
  MealSetting,
  parseMealItems,
  formatTimeDisplay,
  formatDisplayDate,
  formatWindowDisplay,
} from '@/lib/mealService';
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
} from 'lucide-react';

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
  const initialMealId = searchParams.get('mealId') || searchParams.get('id');

  const [meals, setMeals] = useState<MealSetting[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const bookingDates = useMemo(() => getDynamicBookingDates(), []);

  const [selectedMealId, setSelectedMealId] = useState<string>(initialMealId || '');
  const [selectedDate, setSelectedDate] = useState<string>(bookingDates[0].value);
  const [showFullMenu, setShowFullMenu] = useState<boolean>(false);

  useEffect(() => {
    async function loadMeals() {
      setIsLoading(true);
      try {
        const fetched = await getAllMealSettings();
        setMeals(fetched);
        if (fetched.length > 0 && !selectedMealId) {
          const firstId = fetched[0].meal_id ?? fetched[0].mealId ?? fetched[0].id;
          setSelectedMealId(String(firstId));
        }
      } catch (err) {
        console.warn('[MealBooking] Error fetching meals:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadMeals();
  }, [selectedMealId]);

  const selectedMeal = useMemo(
    () => meals.find((m) => String(m.meal_id ?? m.mealId ?? m.id) === String(selectedMealId)) || meals[0],
    [meals, selectedMealId]
  );

  const selectedDateObj = useMemo(
    () => bookingDates.find((d) => d.value === selectedDate) || bookingDates[0],
    [bookingDates, selectedDate]
  );

  const handleProceedToDetails = () => {
    if (!selectedMeal) return;
    const id = selectedMeal.meal_id ?? selectedMeal.mealId ?? selectedMeal.id;
    router.push(`/user/meal-settings/${id}?date=${selectedDate}`);
  };

  const getMealIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'breakfast':
        return <Coffee className="w-4 h-4 text-emerald-600 shrink-0" />;
      case 'lunch':
        return <Sun className="w-4 h-4 text-emerald-600 shrink-0" />;
      case 'dinner':
        return <Moon className="w-4 h-4 text-emerald-600 shrink-0" />;
      default:
        return <Ticket className="w-4 h-4 text-emerald-600 shrink-0" />;
    }
  };

  if (isLoading) {
    return <LoadingState message="Loading configured meals..." />;
  }

  if (meals.length === 0) {
    return (
      <Card className="max-w-xl mx-auto p-6 text-center space-y-3">
        <h3 className="text-base font-bold text-slate-900">No Meals Available</h3>
        <p className="text-xs text-slate-500">There are currently no configured meal settings in the backend.</p>
        <Link href="/dashboard/student">
          <Button size="sm" variant="outline">
            Return to Dashboard
          </Button>
        </Link>
      </Card>
    );
  }

  const mealType = String(selectedMeal?.meal_type || selectedMeal?.mealType || 'Meal');
  const price = typeof selectedMeal?.price === 'number' ? selectedMeal.price.toFixed(0) : String(selectedMeal?.price || '0');
  const items = parseMealItems(selectedMeal?.meal_items ?? selectedMeal?.mealItems);
  const mealStart = selectedMeal?.meal_start_at || selectedMeal?.mealStartAt;
  const mealEnd = selectedMeal?.meal_end_at || selectedMeal?.mealEndAt;

  return (
    <Card className="max-w-xl mx-auto space-y-6">
      <CardHeader
        title="Digital Meal Pass Booking"
        subtitle="Select meal session & date"
      />

      <CardContent className="space-y-6 pt-1">
        {/* 1. Meal Session Selection */}
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
            1. Select Configured Meal
          </label>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {meals.map((m, idx) => {
              const id = String(m.meal_id ?? m.mealId ?? m.id ?? idx);
              const isSelected = id === String(selectedMealId);
              const mType = String(m.meal_type || m.mealType || 'Meal');
              const mPrice = typeof m.price === 'number' ? m.price : String(m.price || 0);

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelectedMealId(id)}
                  className={`p-3.5 text-left border rounded-xl transition-all relative flex flex-col justify-between h-24 ${
                    isSelected
                      ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-600/30 text-slate-900 shadow-xs'
                      : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-1.5">
                      {getMealIcon(mType)}
                      <span className="text-xs font-bold capitalize text-slate-900">{mType}</span>
                    </div>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                  </div>

                  <div className="mt-auto">
                    <div className="text-sm font-extrabold text-slate-900">₹{mPrice}</div>
                    <div className="text-[11px] text-slate-500 font-medium">{formatTimeDisplay(m.meal_start_at || m.mealStartAt)}</div>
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
            <span className="text-[11px] text-emerald-700 font-semibold">{selectedDateObj.tag}</span>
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

        {/* Venue & Synchronized Windows Info */}
        <div className="py-3 px-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
          <div className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <span className="text-xs font-bold text-slate-900 block">Main Mess Hall</span>
              <span className="text-[11px] text-slate-500">Hostel Dining Block, Ground Floor</span>
            </div>
          </div>
          <div className="space-y-1.5 text-xs text-slate-700 pt-2 border-t border-slate-200/60">
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>
                <strong className="text-slate-900">Serving Window:</strong>{' '}
                {mealStart && mealEnd ? formatWindowDisplay(mealStart, mealEnd) : 'Scheduled Session'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>
                <strong className="text-slate-900">Booking Window:</strong>{' '}
                {selectedMeal?.booking_start_at || selectedMeal?.bookingStartAt
                  ? formatWindowDisplay(
                      selectedMeal.booking_start_at || selectedMeal.bookingStartAt,
                      selectedMeal.booking_end_at || selectedMeal.bookingEndAt
                    )
                  : 'Active'}
              </span>
            </div>
          </div>
        </div>

        {/* Menu Preview */}
        {items.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Included Menu ({items.length} items)
              </span>
              <button
                type="button"
                onClick={() => setShowFullMenu(!showFullMenu)}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800"
              >
                {showFullMenu ? 'Hide menu ↑' : 'View full menu →'}
              </button>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
              <div className="grid grid-cols-2 gap-2">
                {items
                  .slice(0, showFullMenu ? items.length : 4)
                  .map((item: string, idx: number) => (
                    <div key={idx} className="flex items-center gap-2 text-slate-800 font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                      <span className="truncate">{item}</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* Summary CTA Box */}
        <div className="bg-gradient-to-r from-emerald-700 to-teal-800 text-white rounded-xl p-5 space-y-4 shadow-md mt-4">
          <div className="flex items-end justify-between border-b border-white/15 pb-3">
            <div>
              <span className="text-[11px] text-emerald-200 font-semibold uppercase tracking-wider block">
                Total Payable
              </span>
              <div className="text-3xl font-extrabold text-white tracking-tight">₹{price}</div>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 border border-white/20 text-white text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              Razorpay Secure
            </span>
          </div>

          <Button
            fullWidth
            variant="primary"
            size="lg"
            onClick={handleProceedToDetails}
            className="h-12 text-sm font-bold bg-emerald-500 hover:bg-emerald-400 text-white shadow-sm flex items-center justify-center gap-2"
          >
            <span>Proceed to Meal Booking & Payment</span>
            <ArrowRight className="w-4 h-4 ml-1" />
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
