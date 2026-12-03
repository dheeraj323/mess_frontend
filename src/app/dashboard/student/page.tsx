'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { StudentShell } from '@/components/shells/StudentShell';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useUserStore } from '@/store/useUserStore';
import {
  getAllMealSettings,
  fetchAllActiveMealStatuses,
  checkMealBookingStatus,
  isMealActive,
  MealSetting,
  BookingStatusResult,
  parseMealItems,
  formatWindowDisplay,
  formatDisplayDate,
  getMealDateFormatted,
} from '@/lib/mealService';
import {
  Clock,
  ArrowRight,
  CheckCircle2,
  RefreshCw,
  AlertTriangle,
  CalendarCheck,
  Utensils,
  QrCode,
  Coffee,
  Sun,
  Moon,
  Calendar,
  Eye,
  Info,
} from 'lucide-react';

function MealTypeIcon({ mealType }: { mealType: string }) {
  switch (mealType.toLowerCase()) {
    case 'breakfast':
      return <Coffee className="w-4 h-4 text-amber-600" />;
    case 'lunch':
      return <Sun className="w-4 h-4 text-emerald-600" />;
    case 'dinner':
      return <Moon className="w-4 h-4 text-indigo-600" />;
    default:
      return <Utensils className="w-4 h-4 text-slate-600" />;
  }
}

export default function StudentDashboardPage() {
  const { user, isSynced, isLoading: isUserLoading } = useUserStore();
  const currentUserId = user?.user_id || user?.userId || user?.id;

  const [activeMeals, setActiveMeals] = useState<MealSetting[]>([]);
  const [totalConfiguredCount, setTotalConfiguredCount] = useState<number>(0);
  const [isLoadingMeals, setIsLoadingMeals] = useState<boolean>(true);
  const [mealError, setMealError] = useState<string | null>(null);

  const [statusMap, setStatusMap] = useState<Record<string | number, BookingStatusResult>>({});
  const [loadingStatuses, setLoadingStatuses] = useState<Record<string | number, boolean>>({});

  const loadDashboardData = useCallback(async () => {
    setIsLoadingMeals(true);
    setMealError(null);

    try {
      const fetchedSettings = await getAllMealSettings();
      setTotalConfiguredCount(fetchedSettings.length);

      const now = new Date();
      const filteredActiveMeals = fetchedSettings.filter((m) => isMealActive(m, now));
      setActiveMeals(filteredActiveMeals);

      const initialLoadingState: Record<string | number, boolean> = {};
      filteredActiveMeals.forEach((m) => {
        const id = m.meal_id ?? m.mealId ?? m.id ?? 0;
        initialLoadingState[id] = true;
      });
      setLoadingStatuses(initialLoadingState);
      setIsLoadingMeals(false);

      if (filteredActiveMeals.length > 0) {
        if (!currentUserId) {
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

        const statuses = await fetchAllActiveMealStatuses(String(currentUserId), filteredActiveMeals);
        setStatusMap(statuses);
      }

      setLoadingStatuses({});
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to fetch meal settings from backend.';
      console.warn('[StudentDashboard] API Error loading meal settings:', err);
      setMealError(msg);
      setIsLoadingMeals(false);
      setLoadingStatuses({});
    }
  }, [currentUserId, isSynced, isUserLoading]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadDashboardData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadDashboardData]);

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

  const bookedCount = activeMeals.filter((m, i) => {
    const id = m.meal_id ?? m.mealId ?? m.id ?? i;
    return statusMap[id]?.isBooked;
  }).length;

  const firstName = (user?.name || 'Student').split(' ')[0];

  return (
    <StudentShell
      title={`Welcome, ${firstName}`}
      subtitle={dateStr}
      action={
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadDashboardData()}
            disabled={isLoadingMeals}
            leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${isLoadingMeals ? 'animate-spin' : ''}`} />}
          >
            Refresh
          </Button>
          <Link href="/dashboard/student/qr">
            <Button variant="primary" size="sm" leftIcon={<QrCode className="w-3.5 h-3.5" />}>
              My QR Pass
            </Button>
          </Link>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Summary Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Open Booking Windows</p>
              <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
                {isLoadingMeals ? '—' : activeMeals.length}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {totalConfiguredCount} total scheduled
              </p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-200/70 flex items-center justify-center text-emerald-700">
              <CalendarCheck className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Active Passes Today</p>
              <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
                {isLoadingMeals ? '—' : bookedCount}
              </p>
              <Link
                href="/dashboard/student/qr"
                className="text-[11px] font-medium text-emerald-700 hover:underline mt-0.5 inline-block"
              >
                Open gate QR pass →
              </Link>
            </div>
            <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700">
              <QrCode className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500">Assigned Dining</p>
              <p className="text-sm font-bold text-slate-900 truncate mt-1.5">
                {user?.hostel || 'Main Mess Hall'}
              </p>
              <Link
                href="/dashboard/student/book"
                className="text-[11px] font-medium text-slate-500 hover:text-slate-900 mt-1 inline-block"
              >
                View full meal schedule →
              </Link>
            </div>
            <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 shrink-0">
              <Utensils className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Error Banner */}
        {mealError && !isLoadingMeals && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-red-700 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
              <span className="font-medium">{mealError}</span>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => loadDashboardData()}
              className="border-red-300 text-red-700 hover:bg-red-100 shrink-0 self-start sm:self-auto"
            >
              Retry
            </Button>
          </div>
        )}

        {/* Active Meals Section */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Meals Open for Booking</h2>
              <p className="text-xs text-slate-500">
                Reserve your meal pass before the session booking cutoff closes.
              </p>
            </div>
            <Link
              href="/dashboard/student/book"
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1"
            >
              <span>All meals</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {isLoadingMeals ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2].map((idx) => (
                <div key={idx} className="bg-white border border-slate-200 rounded-xl p-5 animate-pulse space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="h-5 bg-slate-200 rounded w-1/3" />
                    <div className="h-6 bg-slate-200 rounded w-14" />
                  </div>
                  <div className="h-12 bg-slate-100 rounded-lg" />
                  <div className="h-4 bg-slate-200 rounded w-2/3" />
                  <div className="h-9 bg-slate-200 rounded-lg" />
                </div>
              ))}
            </div>
          ) : activeMeals.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
              <div className="w-11 h-11 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto text-slate-500">
                <Utensils className="w-5 h-5" />
              </div>
              <div className="space-y-1 max-w-sm mx-auto">
                <h3 className="text-sm font-bold text-slate-900">
                  No Booking Windows Open Right Now
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Meal booking opens prior to each dining session. Check the full schedule to see when the next window opens.
                </p>
              </div>
              <div className="pt-1 flex flex-wrap items-center justify-center gap-2">
                <Link href="/dashboard/student/book">
                  <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                    View Meal Schedule
                  </Button>
                </Link>
                <Link href="/dashboard/student/history">
                  <Button variant="outline" size="sm">
                    Booking History
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                const servingDate = getMealDateFormatted(meal);

                const statusResult = statusMap[id];
                const isStatusLoading = loadingStatuses[id];

                return (
                  <div
                    key={id}
                    className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-slate-300 transition-colors"
                  >
                    <div className="space-y-4">
                      {/* Card Top Row */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0">
                            <MealTypeIcon mealType={mealType} />
                          </div>
                          <div>
                            <h3 className="text-base font-bold text-slate-900 leading-tight capitalize">
                              {mealType}
                            </h3>
                            <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                              <Calendar className="w-3 h-3" />
                              <span>{formatDisplayDate(servingDate)}</span>
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-lg font-bold text-slate-900 tabular-nums">
                            ₹{formattedPrice}
                          </span>
                          <span className="block text-[11px] text-slate-400">per pass</span>
                        </div>
                      </div>

                      {/* Menu Items */}
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                          Menu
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
                          <p className="text-xs text-slate-500">Standard mess menu</p>
                        )}
                      </div>

                      {/* Timing Box */}
                      <div className="bg-slate-50 border border-slate-200/70 rounded-lg p-3 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-500 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            Serving
                          </span>
                          <span className="font-medium text-slate-800 tabular-nums">
                            {mealStart && mealEnd ? formatWindowDisplay(mealStart, mealEnd) : 'Scheduled'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-500 flex items-center gap-1.5">
                            <CalendarCheck className="w-3.5 h-3.5 text-slate-400" />
                            Booking
                          </span>
                          <span className="font-medium text-slate-800 tabular-nums">
                            {bookingStart && bookingEnd ? formatWindowDisplay(bookingStart, bookingEnd) : 'Open'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Status & CTA Row */}
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                      {isStatusLoading || !statusResult ? (
                        <div className="w-full flex items-center justify-between">
                          <div className="h-4 bg-slate-200 rounded animate-pulse w-24" />
                          <div className="h-8 bg-slate-200 rounded-lg animate-pulse w-28" />
                        </div>
                      ) : statusResult.error || !statusResult.success ? (
                        <div className="w-full flex items-center justify-between gap-2 p-2 bg-red-50 border border-red-200 rounded-lg">
                          <span className="text-xs text-red-700 font-medium truncate">
                            {statusResult.error || 'Status check failed'}
                          </span>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleRetryCardStatus(meal)}
                            className="border-red-200 text-red-700 hover:bg-red-100 shrink-0"
                          >
                            Retry
                          </Button>
                        </div>
                      ) : statusResult.isBooked ? (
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
                              ? 'Used'
                              : tokenStatus === 'expired'
                                ? 'Expired'
                                : 'Booked';
                          const badgeVariant =
                            tokenStatus === 'expired'
                              ? 'error'
                              : tokenStatus === 'used'
                                ? 'neutral'
                                : 'primary';

                          return (
                            <>
                              <Badge
                                variant={badgeVariant}
                                size="md"
                                icon={<CheckCircle2 className="w-3 h-3" />}
                              >
                                {badgeLabel}
                              </Badge>

                              <div className="flex items-center gap-2">
                                {tokenStatus === 'unused' && (
                                  <Link href="/dashboard/student/qr">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      leftIcon={<QrCode className="w-3.5 h-3.5" />}
                                    >
                                      QR Pass
                                    </Button>
                                  </Link>
                                )}
                                <Link
                                  href={`/dashboard/student/booking-details?mealBookingId=${bookingId}&mealId=${id}`}
                                >
                                  <Button
                                    variant="secondary"
                                    size="sm"
                                    leftIcon={<Eye className="w-3.5 h-3.5" />}
                                  >
                                    Details
                                  </Button>
                                </Link>
                              </div>
                            </>
                          );
                        })()
                      ) : (
                        <>
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            Open for booking
                          </span>

                          <Link href={`/dashboard/student/book/${id}`}>
                            <Button
                              variant="primary"
                              size="sm"
                              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                            >
                              Book Meal
                            </Button>
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Quiet Operational Note */}
        <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex items-start gap-2.5 text-xs text-slate-600">
          <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
          <p>
            Meal passes must be confirmed before the booking window closes. Once paid, your single-use QR pass and 6-character gate PIN are available immediately under{' '}
            <Link href="/dashboard/student/qr" className="font-semibold text-emerald-700 hover:underline">
              QR Pass
            </Link>
            .
          </p>
        </div>
      </div>
    </StudentShell>
  );
}
