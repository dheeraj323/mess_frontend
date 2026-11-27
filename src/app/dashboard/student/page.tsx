'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { StudentShell } from '@/components/shells/StudentShell';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Typography } from '@/components/ui/Typography';
import { Card, CardContent } from '@/components/ui/Card';
import { useUserStore } from '@/store/useUserStore';
import {
  getAllMealSettings,
  fetchAllActiveMealStatuses,
  checkMealBookingStatus,
  isMealActive,
  MealSetting,
  BookingStatusResult,
  parseMealItems,
  formatTimeDisplay,
  getMealDateFormatted,
} from '@/lib/mealService';
import {
  Clock,
  ArrowRight,
  CheckCircle2,
  Bell,
  RefreshCw,
  AlertTriangle,
  CalendarCheck,
  Utensils,
  Eye,
  Calendar,
  Sparkles,
} from 'lucide-react';

export default function StudentDashboardPage() {
  const router = useRouter();
  const { user, isSynced, isLoading: isUserLoading } = useUserStore();
  const currentUserId = user?.user_id || user?.userId || user?.id;

  const [activeMeals, setActiveMeals] = useState<MealSetting[]>([]);
  const [isLoadingMeals, setIsLoadingMeals] = useState<boolean>(true);
  const [mealError, setMealError] = useState<string | null>(null);

  // Status state per meal ID
  const [statusMap, setStatusMap] = useState<Record<string | number, BookingStatusResult>>({});
  const [loadingStatuses, setLoadingStatuses] = useState<Record<string | number, boolean>>({});

  // Fetch meals and active meal booking status in parallel
  const loadDashboardData = useCallback(async () => {
    setIsLoadingMeals(true);
    setMealError(null);

    try {
      // Step 1: GET /user/meal-settings/
      const fetchedSettings = await getAllMealSettings();

      const now = new Date();
      // Step 2: Filter meals that are currently available for booking (booking_start_at <= Current Time <= booking_end_at)
      const filteredActiveMeals = fetchedSettings.filter((m) => isMealActive(m, now));
      setActiveMeals(filteredActiveMeals);

      // Set initial loading state for status calls
      const initialLoadingState: Record<string | number, boolean> = {};
      filteredActiveMeals.forEach((m) => {
        const id = m.meal_id ?? m.mealId ?? m.id ?? 0;
        initialLoadingState[id] = true;
      });
      setLoadingStatuses(initialLoadingState);
      setIsLoadingMeals(false);

      if (filteredActiveMeals.length > 0) {
        if (!currentUserId) {
          // Wait for user store sync to provide backend userId before querying status
          if (!isSynced || isUserLoading) {
            return;
          }
          const missingUserStatuses: Record<string | number, BookingStatusResult> = {};
          filteredActiveMeals.forEach((m) => {
            const id = m.meal_id ?? m.mealId ?? m.id ?? 0;
            missingUserStatuses[id] = {
              mealId: id,
              success: false,
              isBooked: false,
              booking: null,
              error: 'Unable to identify student account. Please refresh or sign in again.',
            };
          });
          setStatusMap(missingUserStatuses);
          setLoadingStatuses({});
          return;
        }

        // Step 3: For every active meal returned, call GET /user/meal-bookings/status in parallel via Promise.all
        const statuses = await fetchAllActiveMealStatuses(String(currentUserId), filteredActiveMeals);
        setStatusMap(statuses);
      }

      setLoadingStatuses({});
    } catch (err: any) {
      console.warn('[StudentDashboard] API Error loading meal settings:', err);
      setMealError(err.message || 'Unable to fetch meal settings from backend.');
      setIsLoadingMeals(false);
      setLoadingStatuses({});
    }
  }, [currentUserId, isSynced, isUserLoading]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Handle Retry button click for an individual meal card
  const handleRetryCardStatus = async (meal: MealSetting) => {
    const id = meal.meal_id ?? meal.mealId ?? meal.id ?? 0;

    if (!currentUserId) {
      setStatusMap((prev) => ({
        ...prev,
        [id]: {
          mealId: id,
          success: false,
          isBooked: false,
          booking: null,
          error: 'Unable to identify student account. Please refresh or sign in again.',
        },
      }));
      return;
    }

    const mealDate = getMealDateFormatted(meal);

    setLoadingStatuses((prev) => ({ ...prev, [id]: true }));

    const res = await checkMealBookingStatus(String(currentUserId), id, mealDate);

    setStatusMap((prev) => ({ ...prev, [id]: res }));
    setLoadingStatuses((prev) => ({ ...prev, [id]: false }));
  };

  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <StudentShell title="Student Meal Dashboard">
      <div className="max-w-xl mx-auto px-1 space-y-5 pb-12">
        {/* 1. Header Greeting & Date */}
        <div className="flex items-end justify-between pt-1">
          <div>
            <Typography variant="caption" color="muted" className="font-semibold block mb-0.5 uppercase tracking-wider text-[11px]">
              Welcome back
            </Typography>
            <Typography variant="h2" color="primary" className="tracking-tight text-2xl font-black">
              {user?.name || 'Student'}
            </Typography>
          </div>
          <div className="text-right">
            <Badge variant="secondary" size="sm" className="font-semibold">
              <Calendar className="w-3 h-3 mr-1" />
              {dateStr}
            </Badge>
          </div>
        </div>

        {/* 2. Top Summary & Refresh Bar */}
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white rounded-2xl p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-100">
                Today&apos;s Active Booking Windows
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => loadDashboardData()}
              className="text-xs bg-white/15 hover:bg-white/25 text-white border-white/20 rounded-lg px-2.5 py-1 h-7 font-semibold"
            >
              <RefreshCw className={`w-3 h-3 mr-1 ${isLoadingMeals ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-white/15 text-xs text-emerald-100">
            <div>
              <span className="font-extrabold text-white text-base">{activeMeals.length}</span> active meal{activeMeals.length === 1 ? '' : 's'} available for booking
            </div>
          </div>
        </div>

        {/* Error Banner if GET /user/meal-settings/ failed */}
        {mealError && !isLoadingMeals && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center justify-between gap-3 text-red-700 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
              <span className="truncate font-medium">{mealError}</span>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => loadDashboardData()}
              className="border-red-300 text-red-700 hover:bg-red-100 shrink-0"
            >
              Retry
            </Button>
          </div>
        )}

        {/* 3. Active Meal Cards Container */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Typography variant="label" color="muted" className="uppercase tracking-wider font-extrabold text-xs">
              Meals Open for Booking Today
            </Typography>
            <span className="text-[11px] text-slate-400 font-medium">
              {activeMeals.length} item{activeMeals.length === 1 ? '' : 's'}
            </span>
          </div>

          {isLoadingMeals ? (
            /* Skeleton Loading State for initial fetch */
            <div className="space-y-4">
              {[1, 2].map((idx) => (
                <Card key={idx} className="p-5 overflow-hidden">
                  <div className="animate-pulse space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="h-5 bg-slate-200 rounded w-1/3" />
                      <div className="h-6 bg-slate-200 rounded w-16" />
                    </div>
                    <div className="h-10 bg-slate-100 rounded-xl" />
                    <div className="h-4 bg-slate-200 rounded w-2/3" />
                    <div className="h-10 bg-slate-200 rounded-xl" />
                  </div>
                </Card>
              ))}
            </div>
          ) : activeMeals.length === 0 ? (
            /* Empty Active Meals State */
            <Card className="p-8 text-center space-y-3 bg-slate-50/70 border-dashed border-slate-300">
              <Utensils className="w-8 h-8 text-slate-400 mx-auto" />
              <Typography variant="h4" color="primary" className="text-base font-bold">
                No Meals Currently Open for Booking
              </Typography>
              <Typography variant="caption" color="muted" className="max-w-xs mx-auto block leading-relaxed">
                Booking windows open dynamically based on meal schedules. Check back during active booking start times.
              </Typography>
            </Card>
          ) : (
            /* Render Active Meal Cards */
            <div className="space-y-4">
              {activeMeals.map((meal, index) => {
                const id = meal.meal_id ?? meal.mealId ?? meal.id ?? index;
                const mealTypeRaw = String(meal.meal_type || meal.mealType || 'Meal');
                const mealType = mealTypeRaw.charAt(0).toUpperCase() + mealTypeRaw.slice(1);
                const formattedPrice =
                  typeof meal.price === 'number'
                    ? meal.price.toFixed(0)
                    : parseFloat(String(meal.price || 0)).toFixed(0);
                const items = parseMealItems(meal.meal_items ?? meal.mealItems);
                const bookingStart = meal.booking_start_at || meal.bookingStartAt;
                const bookingEnd = meal.booking_end_at || meal.bookingEndAt;
                const mealStart = meal.meal_start_at || meal.mealStartAt;
                const mealEnd = meal.meal_end_at || meal.mealEndAt;

                const statusResult = statusMap[id];
                const isStatusLoading = loadingStatuses[id];

                return (
                  <Card
                    key={id}
                    className="overflow-hidden border border-slate-200/90 shadow-sm transition-all hover:shadow-md p-0"
                  >
                    {/* Header Bar */}
                    <div className="bg-gradient-to-r from-emerald-700 to-teal-800 px-5 py-3 flex items-center justify-between text-white">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-md bg-white/15 flex items-center justify-center">
                          <Utensils className="w-3.5 h-3.5 text-emerald-200" />
                        </div>
                        <span className="font-extrabold text-base capitalize tracking-tight text-white">{mealType}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-black text-white bg-white/15 px-2.5 py-0.5 rounded-lg">₹{formattedPrice}</span>
                      </div>
                    </div>

                    {/* Body */}
                    <div className="p-5 space-y-4">
                      {/* Included Items */}
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                          Menu Items Included
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {items.length > 0 ? (
                            items.map((item, idx) => (
                              <span
                                key={idx}
                                className="px-2.5 py-1 bg-emerald-50 border border-emerald-200/80 text-emerald-900 rounded-lg text-xs font-semibold"
                              >
                                {item}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-slate-400 italic">Standard Thali Menu</span>
                          )}
                        </div>
                      </div>

                      {/* Timings */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-100">
                        <div className="flex items-center gap-1.5 text-slate-700">
                          <Clock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>
                            <strong className="text-slate-900">Meal Time:</strong>{' '}
                            {mealStart && mealEnd ? `${formatTimeDisplay(mealStart)} - ${formatTimeDisplay(mealEnd)}` : '07:00 AM - 09:00 AM'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-700">
                          <CalendarCheck className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span>
                            <strong className="text-slate-900">Booking Window:</strong>{' '}
                            {bookingStart && bookingEnd ? `${formatTimeDisplay(bookingStart)} - ${formatTimeDisplay(bookingEnd)}` : 'Active'}
                          </span>
                        </div>
                      </div>

                      {/* Status & CTA Area */}
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
                        {/* Loading status skeleton for this card */}
                        {isStatusLoading || !statusResult ? (
                          <div className="w-full flex items-center justify-between">
                            <div className="h-4 bg-slate-200 rounded animate-pulse w-1/3" />
                            <div className="h-9 bg-slate-200 rounded-lg animate-pulse w-28" />
                          </div>
                        ) : statusResult.error || !statusResult.success ? (
                          /* Error State for this card status */
                          <div className="w-full flex items-center justify-between gap-2 p-2.5 bg-red-50 border border-red-200 rounded-xl">
                            <div className="flex items-center gap-1.5 text-red-600 text-xs font-medium min-w-0">
                              <AlertTriangle className="w-4 h-4 shrink-0" />
                              <span className="truncate">{statusResult.error || 'Unable to determine booking status.'}</span>
                            </div>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleRetryCardStatus(meal)}
                              className="text-xs border-red-300 text-red-700 hover:bg-red-100 shrink-0"
                            >
                              Retry
                            </Button>
                          </div>
                        ) : statusResult.isBooked ? (
                          /* If Meal Is Already Booked */
                          (() => {
                            const tokenStatus = String(
                              statusResult.booking?.tokenStatus ||
                                statusResult.booking?.token_status ||
                                'unused'
                            ).toLowerCase();
                            const bookingId =
                              statusResult.booking?.mealBookingId ??
                              statusResult.booking?.meal_booking_id ??
                              statusResult.booking?.bookingId ??
                              statusResult.booking?.booking_id ??
                              statusResult.booking?.id ??
                              '';
                            const badgeLabel =
                              tokenStatus === 'used'
                                ? 'Booked • Used'
                                : tokenStatus === 'expired'
                                  ? 'Booked • Expired'
                                  : 'Booked';
                            const badgeClasses =
                              tokenStatus === 'expired'
                                ? 'bg-red-50 text-red-700 border-red-200'
                                : tokenStatus === 'used'
                                  ? 'bg-slate-100 text-slate-700 border-slate-200'
                                  : 'bg-emerald-50 text-emerald-700 border-emerald-200';

                            return (
                              <>
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-bold text-slate-500">Status:</span>
                                  <Badge variant="outline" size="md" className={`font-bold ${badgeClasses}`}>
                                    <CheckCircle2 className="w-3.5 h-3.5 mr-1 inline" />
                                    {badgeLabel}
                                  </Badge>
                                </div>
                                <Link
                                  href={`/dashboard/student/booking-details?mealBookingId=${bookingId}&mealId=${id}`}
                                >
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    leftIcon={<Eye className="w-3.5 h-3.5 text-emerald-600" />}
                                    className="border-emerald-200 text-emerald-700 hover:bg-emerald-50 font-bold"
                                  >
                                    See Details
                                  </Button>
                                </Link>
                              </>
                            );
                          })()
                        ) : (
                          /* If Meal Is Not Booked */
                          <>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                                Open for Booking
                              </span>
                            </div>
                            <Link href={`/user/meal-settings/${id}`}>
                              <Button
                                variant="primary"
                                size="sm"
                                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-xs"
                              >
                                Book Meal
                              </Button>
                            </Link>
                          </>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* 4. Footer Info Notice */}
        <Card variant="muted" className="p-3.5 flex items-start gap-2.5 border-slate-200 bg-emerald-50/40">
          <Bell className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <Typography variant="caption" color="muted" className="text-xs leading-relaxed text-slate-700">
            <strong className="text-slate-900">Booking Tip:</strong> Meal bookings must be confirmed prior to session cutoff times. Once booked, access your QR token directly from <strong>See Details</strong>.
          </Typography>
        </Card>
      </div>
    </StudentShell>
  );
}
