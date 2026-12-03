'use client';

import React, { useState, useEffect, useMemo, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { StudentShell } from '@/components/shells/StudentShell';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { LoadingState } from '@/components/ui/LoadingState';
import { useUserStore } from '@/store/useUserStore';
import {
  getAllMealSettings,
  fetchAllActiveMealStatuses,
  isMealActive,
  parseDateTime,
  MealSetting,
  BookingStatusResult,
  parseMealItems,
  formatDisplayDate,
  formatWindowDisplay,
  getMealDateFormatted,
} from '@/lib/mealService';
import {
  Clock,
  MapPin,
  ShieldCheck,
  ArrowRight,
  Sun,
  Moon,
  Coffee,
  Utensils,
  CheckCircle2,
  QrCode,
  Eye,
  RefreshCw,
  AlertTriangle,
  Calendar,
} from 'lucide-react';

function MealIcon({ type }: { type: string }) {
  switch (type.toLowerCase()) {
    case 'breakfast':
      return <Coffee className="w-4 h-4 text-amber-600 shrink-0" />;
    case 'lunch':
      return <Sun className="w-4 h-4 text-emerald-600 shrink-0" />;
    case 'dinner':
      return <Moon className="w-4 h-4 text-indigo-600 shrink-0" />;
    default:
      return <Utensils className="w-4 h-4 text-slate-600 shrink-0" />;
  }
}

type WindowState = 'open' | 'upcoming' | 'closed';

function getMealWindowState(meal: MealSetting, now: Date = new Date()): WindowState {
  const start = parseDateTime(meal.booking_start_at || meal.bookingStartAt);
  const end = parseDateTime(meal.booking_end_at || meal.bookingEndAt);
  if (!start || !end) return 'closed';
  if (now < start) return 'upcoming';
  if (now > end) return 'closed';
  return 'open';
}

function MealBookingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMealId = searchParams.get('mealId') || searchParams.get('id');

  const { user, isSynced } = useUserStore();
  const currentUserId = user?.user_id || user?.userId || user?.id;

  const [meals, setMeals] = useState<MealSetting[]>([]);
  const [statusMap, setStatusMap] = useState<Record<string | number, BookingStatusResult>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedMealId, setSelectedMealId] = useState<string>(initialMealId || '');

  const loadMeals = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const fetched = await getAllMealSettings();
      setMeals(fetched);

      const now = new Date();
      const openMeals = fetched.filter((m) => isMealActive(m, now));

      setSelectedMealId((prev) => {
        if (prev && fetched.some((m) => String(m.meal_id ?? m.mealId ?? m.id) === prev)) {
          return prev;
        }
        const preferred = openMeals[0] || fetched[0];
        return preferred ? String(preferred.meal_id ?? preferred.mealId ?? preferred.id) : '';
      });

      if (currentUserId && openMeals.length > 0) {
        const statuses = await fetchAllActiveMealStatuses(String(currentUserId), openMeals);
        setStatusMap(statuses);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to load configured meal schedule.';
      console.warn('[MealBooking] Error fetching meals:', err);
      setLoadError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [currentUserId]);

  useEffect(() => {
    if (!isSynced) return;
    const timer = setTimeout(() => {
      void loadMeals();
    }, 0);
    return () => clearTimeout(timer);
  }, [isSynced, loadMeals]);

  const selectedMeal = useMemo(
    () => meals.find((m) => String(m.meal_id ?? m.mealId ?? m.id) === String(selectedMealId)) || meals[0],
    [meals, selectedMealId]
  );

  if (isLoading) {
    return <LoadingState message="Loading meal schedule..." />;
  }

  if (loadError) {
    return (
      <div className="bg-white border border-red-200 rounded-xl p-6 text-center space-y-3 max-w-lg mx-auto">
        <AlertTriangle className="w-8 h-8 text-red-500 mx-auto" />
        <h3 className="text-base font-bold text-slate-900">Unable to Load Meal Schedule</h3>
        <p className="text-xs text-slate-600">{loadError}</p>
        <div className="flex items-center justify-center gap-2 pt-1">
          <Button size="sm" variant="primary" onClick={loadMeals} leftIcon={<RefreshCw className="w-3.5 h-3.5" />}>
            Retry
          </Button>
          <Link href="/dashboard/student">
            <Button size="sm" variant="outline">Back to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (meals.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3 max-w-lg mx-auto">
        <Utensils className="w-8 h-8 text-slate-400 mx-auto" />
        <h3 className="text-base font-bold text-slate-900">No Meals Configured</h3>
        <p className="text-xs text-slate-500">
          There are currently no meal sessions scheduled by mess administration.
        </p>
        <Link href="/dashboard/student">
          <Button size="sm" variant="outline">Return to Home</Button>
        </Link>
      </div>
    );
  }

  const now = new Date();
  const selectedId = selectedMeal?.meal_id ?? selectedMeal?.mealId ?? selectedMeal?.id ?? '';
  const selectedWindowState = selectedMeal ? getMealWindowState(selectedMeal, now) : 'closed';
  const selectedStatus = statusMap[selectedId];
  const isAlreadyBooked = Boolean(selectedStatus?.isBooked);
  const bookingId =
    selectedStatus?.booking?.mealBookingId ??
    selectedStatus?.booking?.meal_booking_id ??
    selectedStatus?.booking?.bookingId ??
    selectedStatus?.booking?.id ??
    '';

  const mealTypeRaw = String(selectedMeal?.meal_type || selectedMeal?.mealType || 'Meal');
  const mealType = mealTypeRaw.charAt(0).toUpperCase() + mealTypeRaw.slice(1);
  const price =
    typeof selectedMeal?.price === 'number'
      ? selectedMeal.price.toFixed(0)
      : parseFloat(String(selectedMeal?.price || 0)).toFixed(0);
  const items = parseMealItems(selectedMeal?.meal_items ?? selectedMeal?.mealItems);
  const mealStart = selectedMeal?.meal_start_at || selectedMeal?.mealStartAt;
  const mealEnd = selectedMeal?.meal_end_at || selectedMeal?.mealEndAt;
  const bookingStart = selectedMeal?.booking_start_at || selectedMeal?.bookingStartAt;
  const bookingEnd = selectedMeal?.booking_end_at || selectedMeal?.bookingEndAt;
  const servingDate = selectedMeal ? getMealDateFormatted(selectedMeal) : '';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Configured Meal Sessions */}
      <div className="lg:col-span-7 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">
            Select Meal Session ({meals.length})
          </h2>
          <button
            type="button"
            onClick={loadMeals}
            className="text-xs font-medium text-slate-500 hover:text-slate-900 inline-flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Refresh</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {meals.map((m, idx) => {
            const id = String(m.meal_id ?? m.mealId ?? m.id ?? idx);
            const isSelected = id === String(selectedId);
            const mTypeRaw = String(m.meal_type || m.mealType || 'Meal');
            const mType = mTypeRaw.charAt(0).toUpperCase() + mTypeRaw.slice(1);
            const mPrice =
              typeof m.price === 'number'
                ? m.price.toFixed(0)
                : parseFloat(String(m.price || 0)).toFixed(0);
            const mStart = m.meal_start_at || m.mealStartAt;
            const mEnd = m.meal_end_at || m.mealEndAt;
            const bStart = m.booking_start_at || m.bookingStartAt;
            const bEnd = m.booking_end_at || m.bookingEndAt;
            const winState = getMealWindowState(m, now);
            const booked = Boolean(statusMap[id]?.isBooked);

            return (
              <button
                key={id}
                type="button"
                onClick={() => setSelectedMealId(id)}
                className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-white border-emerald-600 ring-1 ring-emerald-600 shadow-xs'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                      <MealIcon type={mType} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">{mType}</span>
                        {booked ? (
                          <Badge variant="primary" size="sm" icon={<CheckCircle2 className="w-3 h-3" />}>
                            Booked
                          </Badge>
                        ) : winState === 'open' ? (
                          <Badge variant="primary" size="sm">Open Now</Badge>
                        ) : winState === 'upcoming' ? (
                          <Badge variant="warning" size="sm">Upcoming</Badge>
                        ) : (
                          <Badge variant="neutral" size="sm">Closed</Badge>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-1 tabular-nums">
                        Serving: {mStart && mEnd ? formatWindowDisplay(mStart, mEnd) : 'Scheduled'}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                        Booking: {bStart && bEnd ? formatWindowDisplay(bStart, bEnd) : '—'}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-base font-bold text-slate-900 tabular-nums">₹{mPrice}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Column: Selected Meal Summary & Checkout CTA */}
      <div className="lg:col-span-5 lg:sticky lg:top-20">
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Selected Session
              </p>
              <h3 className="text-lg font-bold text-slate-900 mt-0.5">{mealType} Pass</h3>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-slate-900 tabular-nums">₹{price}</span>
            </div>
          </div>

          <div className="p-5 space-y-4">
            {/* Key Schedule & Venue Details */}
            <div className="bg-slate-50 border border-slate-200/70 rounded-lg p-3.5 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Meal Date
                </span>
                <span className="font-semibold text-slate-900">{formatDisplayDate(servingDate)}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  Serving Window
                </span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {mealStart && mealEnd ? formatWindowDisplay(mealStart, mealEnd) : 'Scheduled'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  Dining Hall
                </span>
                <span className="font-semibold text-slate-900">
                  {user?.hostel || 'Main Mess Hall'}
                </span>
              </div>
            </div>

            {/* Menu Items */}
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Included Menu ({items.length})
              </p>
              {items.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {items.map((item, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-md text-xs font-medium"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">Standard mess menu items included.</p>
              )}
            </div>

            {/* Action Area */}
            <div className="pt-3 border-t border-slate-100 space-y-2.5">
              {isAlreadyBooked ? (
                <>
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="font-medium">
                      You already have an active booking for this meal session.
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Link href="/dashboard/student/qr" className="w-full">
                      <Button fullWidth variant="primary" size="md" leftIcon={<QrCode className="w-4 h-4" />}>
                        View QR Pass
                      </Button>
                    </Link>
                    <Link
                      href={`/dashboard/student/booking-details?mealBookingId=${bookingId}&mealId=${selectedId}`}
                      className="w-full"
                    >
                      <Button fullWidth variant="outline" size="md" leftIcon={<Eye className="w-4 h-4" />}>
                        Details
                      </Button>
                    </Link>
                  </div>
                </>
              ) : selectedWindowState === 'open' ? (
                <>
                  <Button
                    fullWidth
                    variant="primary"
                    size="lg"
                    onClick={() => router.push(`/dashboard/student/book/${selectedId}`)}
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    Continue to Checkout (₹{price})
                  </Button>
                  <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Secure Razorpay checkout · Instant QR pass</span>
                  </p>
                </>
              ) : (
                <div className="space-y-2">
                  <Button fullWidth variant="secondary" size="lg" disabled>
                    {selectedWindowState === 'upcoming'
                      ? 'Booking Window Not Open Yet'
                      : 'Booking Window Closed'}
                  </Button>
                  <p className="text-[11px] text-slate-500 text-center tabular-nums">
                    Window: {bookingStart && bookingEnd ? formatWindowDisplay(bookingStart, bookingEnd) : 'Not active'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MealBookingPage() {
  return (
    <StudentShell
      title="Book a Meal"
      subtitle="Browse scheduled dining sessions and reserve your digital entry pass."
    >
      <Suspense fallback={<LoadingState message="Loading booking details..." />}>
        <MealBookingContent />
      </Suspense>
    </StudentShell>
  );
}
