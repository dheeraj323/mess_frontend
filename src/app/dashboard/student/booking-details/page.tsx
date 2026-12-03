'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useParams } from 'next/navigation';
import { StudentShell } from '@/components/shells/StudentShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';
import { useUserStore } from '@/store/useUserStore';
import {
  getBookingDetails,
  getMealSettingById,
  BookingInfo,
  MealSetting,
  parseMealItems,
  formatDisplayDateTime,
  formatDisplayDate,
  formatWindowDisplay,
} from '@/lib/mealService';
import QRCode from 'react-qr-code';
import {
  Calendar,
  Clock,
  ArrowLeft,
  MapPin,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  QrCode,
} from 'lucide-react';

function BookingDetailsContent() {
  const searchParams = useSearchParams();
  const params = useParams();
  const { user } = useUserStore();

  const routeId = params?.id as string | undefined;
  const bookingIdParam =
    searchParams.get('mealBookingId') ||
    searchParams.get('bookingId') ||
    searchParams.get('id') ||
    routeId;
  const mealIdParam = searchParams.get('mealId');

  const [booking, setBooking] = useState<BookingInfo | null>(null);
  const [meal, setMeal] = useState<MealSetting | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      setError(null);
      try {
        let bookingData: BookingInfo | null = null;
        if (bookingIdParam) {
          bookingData = await getBookingDetails(bookingIdParam);
        }
        setBooking(bookingData);

        const effectiveMealId = mealIdParam || bookingData?.mealId || bookingData?.meal_id;
        if (effectiveMealId) {
          try {
            const mealData = await getMealSettingById(effectiveMealId);
            setMeal(mealData);
          } catch {
            setMeal(null);
          }
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Unable to load booking details.';
        console.warn('[BookingDetails] Error fetching details:', err);
        setError(msg);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [bookingIdParam, mealIdParam]);

  if (isLoading) {
    return <LoadingState message="Loading booking details..." />;
  }

  if (error || (!booking && !meal)) {
    return (
      <div className="max-w-md mx-auto bg-white border border-amber-200 rounded-xl p-6 text-center space-y-3">
        <AlertCircle className="w-8 h-8 text-amber-600 mx-auto" />
        <h2 className="text-base font-bold text-slate-900">Booking Details Unavailable</h2>
        <p className="text-xs text-slate-600">
          {error || 'Could not locate booking records for the requested pass ID.'}
        </p>
        <div className="flex items-center justify-center gap-2 pt-1">
          <Link href="/dashboard/student/history">
            <Button size="sm" variant="outline" leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}>
              Booking History
            </Button>
          </Link>
          <Link href="/dashboard/student">
            <Button size="sm" variant="primary">Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const mealTypeRaw = String(
    booking?.mealType || booking?.meal_type || meal?.meal_type || meal?.mealType || 'Meal'
  );
  const mealType = mealTypeRaw.charAt(0).toUpperCase() + mealTypeRaw.slice(1);
  const bookingRef = booking?.bookingRef || `BK-${booking?.bookingId || bookingIdParam || ''}`;
  const status = booking?.status || 'Booked';
  const qrToken = booking?.qrToken || '';
  const amountPaid = booking?.amountPaid || meal?.price || '0.00';
  const bookingDate = booking?.mealDate || booking?.date || '';
  const bookingTime = booking?.bookedAt || booking?.created_at || '';
  const paymentStatus = booking?.paymentStatus || 'Paid Online';
  const items = parseMealItems(meal?.meal_items ?? meal?.mealItems);
  const mealStart = meal?.meal_start_at || meal?.mealStartAt;
  const mealEnd = meal?.meal_end_at || meal?.mealEndAt;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Booking & Payment Metadata */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-mono text-slate-400 block">{bookingRef}</span>
            <h2 className="text-lg font-bold text-slate-900 mt-0.5">{mealType} Meal Pass</h2>
          </div>
          <Badge
            variant={status === 'Expired' ? 'error' : status === 'Consumed' ? 'neutral' : 'primary'}
            size="md"
            icon={<CheckCircle2 className="w-3 h-3" />}
          >
            {status}
          </Badge>
        </div>

        <div className="p-5 space-y-5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {bookingDate && (
              <div className="p-3.5 bg-slate-50 border border-slate-200/70 rounded-lg space-y-1">
                <div className="flex items-center gap-1.5 text-slate-500">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Serving Date</span>
                </div>
                <div className="font-bold text-slate-900">{formatDisplayDate(bookingDate)}</div>
              </div>
            )}

            <div className="p-3.5 bg-slate-50 border border-slate-200/70 rounded-lg space-y-1">
              <div className="flex items-center gap-1.5 text-slate-500">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>Serving Window</span>
              </div>
              <div className="font-bold text-slate-900 tabular-nums">
                {mealStart && mealEnd ? formatWindowDisplay(mealStart, mealEnd) : 'Scheduled Session'}
              </div>
            </div>

            {bookingTime && (
              <div className="p-3.5 bg-slate-50 border border-slate-200/70 rounded-lg space-y-1">
                <div className="flex items-center gap-1.5 text-slate-500">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Booked At</span>
                </div>
                <div className="font-bold text-slate-900">{formatDisplayDateTime(bookingTime)}</div>
              </div>
            )}

            <div className="p-3.5 bg-slate-50 border border-slate-200/70 rounded-lg space-y-1">
              <div className="flex items-center gap-1.5 text-slate-500">
                <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                <span>Payment</span>
              </div>
              <div className="font-bold text-emerald-700">{paymentStatus}</div>
            </div>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200/70 rounded-lg flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-slate-500 shrink-0" />
              <div>
                <span className="font-bold text-slate-900 block">
                  {user?.hostel || 'Main Mess Dining Hall'}
                </span>
                <span className="text-[11px] text-slate-500">Hostel Dining Block</span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-slate-400 block">Amount Paid</span>
              <span className="text-base font-bold text-slate-900 tabular-nums">₹{amountPaid}</span>
            </div>
          </div>

          {items.length > 0 && (
            <div className="space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                Included Menu
              </span>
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
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Digital QR Pass */}
      <div className="lg:col-span-5 space-y-4">
        {qrToken ? (
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-center">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-900">Gate Entry Token</span>
              <span className="font-mono text-slate-400">{bookingRef}</span>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl inline-flex flex-col items-center">
              <div className="p-3 bg-white border border-slate-200 rounded-lg">
                <QRCode
                  value={qrToken}
                  size={168}
                  style={{ height: 'auto', maxWidth: '100%', width: '168px' }}
                  viewBox="0 0 256 256"
                />
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 flex items-center justify-between">
              <span className="text-xs text-slate-500">Gate PIN</span>
              <span className="text-lg font-mono font-bold text-slate-900 tracking-widest">
                {qrToken.slice(0, 6).toUpperCase()}
              </span>
            </div>

            <p className="text-[11px] text-slate-500">
              Scan this QR code or share the 6-character PIN at the mess entry counter.
            </p>

            <Link href="/dashboard/student/qr" className="block">
              <Button fullWidth variant="primary" size="md" leftIcon={<QrCode className="w-4 h-4" />}>
                Open Full QR View
              </Button>
            </Link>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Quick Actions</h3>
            <Link href="/dashboard/student/qr" className="block">
              <Button fullWidth variant="primary" size="md" leftIcon={<QrCode className="w-4 h-4" />}>
                Open QR Pass
              </Button>
            </Link>
            <Link href="/dashboard/student/book" className="block">
              <Button fullWidth variant="outline" size="md">
                Book Another Meal
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function BookingDetailsPage() {
  return (
    <StudentShell
      title="Booking Details"
      subtitle="Receipt and gate verification pass."
      showBack
      backHref="/dashboard/student/history"
      backLabel="Back to Booking History"
    >
      <Suspense fallback={<LoadingState message="Loading details..." />}>
        <BookingDetailsContent />
      </Suspense>
    </StudentShell>
  );
}
