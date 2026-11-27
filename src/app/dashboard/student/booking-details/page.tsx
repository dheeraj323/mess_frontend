'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter, useParams } from 'next/navigation';
import { StudentShell } from '@/components/shells/StudentShell';
import { Card, CardContent, CardFooter } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';
import {
  getBookingDetails,
  getMealSettingById,
  BookingInfo,
  MealSetting,
  parseMealItems,
  formatDisplayDateTime,
  formatTimeDisplay,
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
} from 'lucide-react';

function BookingDetailsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const params = useParams();

  const routeId = params?.id as string | undefined;
  const bookingIdParam = searchParams.get('mealBookingId') || searchParams.get('bookingId') || searchParams.get('id') || routeId;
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
      } catch (err: any) {
        console.warn('[BookingDetails] Error fetching details:', err);
        setError(err.message || 'Unable to load booking details.');
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [bookingIdParam, mealIdParam]);

  if (isLoading) {
    return <LoadingState message="Fetching complete booking details..." />;
  }

  if (error || (!booking && !meal)) {
    return (
      <div className="max-w-xl mx-auto space-y-4">
        <Card className="p-6 text-center space-y-3 border-amber-200 bg-amber-50/30">
          <AlertCircle className="w-8 h-8 text-amber-600 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">Booking Details Unavailable</h3>
          <p className="text-xs text-slate-600">
            {error || 'Could not locate booking records for the requested pass ID.'}
          </p>
          <Link href="/dashboard/student">
            <Button size="sm" variant="outline" leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Return to Dashboard
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  const mealType = (booking?.mealType || booking?.meal_type || meal?.meal_type || meal?.mealType || 'Meal').toUpperCase();
  const bookingRef = booking?.bookingRef || `BK-${booking?.bookingId || bookingIdParam || ''}`;
  const status = booking?.status || 'Booked';
  const qrToken = booking?.qrToken || '';
  const amountPaid = booking?.amountPaid || meal?.price || '0.00';
  const bookingDate = booking?.mealDate || booking?.date || '';
  const bookingTime = booking?.bookedAt || booking?.created_at || '';
  const paymentStatus = booking?.paymentStatus || 'Completed (Paid via Gateway)';
  const items = parseMealItems(meal?.meal_items ?? meal?.mealItems);
  const mealStart = meal?.meal_start_at || meal?.mealStartAt;
  const mealEnd = meal?.meal_end_at || meal?.mealEndAt;

  return (
    <div className="max-w-xl mx-auto space-y-4 pb-10">
      <Card className="border-t-4 border-t-emerald-600 shadow-md p-0 overflow-hidden">
        {/* Top Banner */}
        <div className="bg-gradient-to-r from-emerald-700 to-teal-800 text-white p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-200 block">Ref: {bookingRef}</span>
            <h2 className="text-xl font-extrabold tracking-tight text-white">{mealType} Meal Pass</h2>
          </div>
          <Badge className="bg-white/15 text-white border-white/20 font-bold">
            <CheckCircle2 className="w-3 h-3 text-emerald-300 mr-1 inline" />
            {status}
          </Badge>
        </div>

        <CardContent className="p-5 space-y-5">
          {/* QR Code / Digital Token Display */}
          {qrToken && (
            <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl text-center space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                Digital Entry Pass QR & Token
              </span>

              {/* QR Box Visual */}
              <div className="mx-auto w-44 h-44 bg-white border-2 border-slate-900 rounded-xl p-3 shadow-inner flex flex-col items-center justify-center relative">
                <QRCode
                  value={qrToken}
                  size={148}
                  style={{ height: 'auto', maxWidth: '100%', width: '148px' }}
                  viewBox="0 0 256 256"
                />
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-1">
                <div className="px-4 py-2 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
                  <span className="text-[10px] text-emerald-700 block font-black uppercase tracking-wider">Gate Entry PIN</span>
                  <span className="text-xl font-mono font-black text-emerald-900 tracking-widest">
                    {qrToken.slice(0, 6).toUpperCase()}
                  </span>
                </div>
                <div className="px-3.5 py-2 bg-slate-100 border border-slate-200 rounded-xl text-center">
                  <span className="text-[10px] text-slate-500 block font-medium">Full Token</span>
                  <span className="text-xs font-mono font-semibold text-slate-700 truncate max-w-[180px] block">
                    {qrToken.slice(0, 16)}…
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-slate-500 font-medium">
                Scan this QR code or provide your 6-character PIN at the gate scanner.
              </p>
            </div>
          )}

          {/* Detailed Info Grid */}
          <div className="space-y-3 text-xs">
            <h3 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] border-b border-slate-200 pb-1">
              Booking Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {bookingDate && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <div className="flex items-center gap-1.5 text-slate-500 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Meal Serving Date</span>
                  </div>
                  <div className="font-bold text-slate-900">{formatDisplayDate(bookingDate)}</div>
                </div>
              )}

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <div className="flex items-center gap-1.5 text-slate-500 font-medium">
                  <Clock className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Meal Serving Window</span>
                </div>
                <div className="font-bold text-slate-900">
                  {mealStart && mealEnd ? formatWindowDisplay(mealStart, mealEnd) : 'Scheduled Session'}
                </div>
              </div>

              {bookingTime && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <div className="flex items-center gap-1.5 text-slate-500 font-medium">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    <span>Booking Created Time</span>
                  </div>
                  <div className="font-bold text-slate-900">{formatDisplayDateTime(bookingTime)}</div>
                </div>
              )}

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <div className="flex items-center gap-1.5 text-slate-500 font-medium">
                  <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Payment Status</span>
                </div>
                <div className="font-bold text-emerald-700">{paymentStatus}</div>
              </div>
            </div>

            {/* Price & Venue details */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
                <div>
                  <span className="font-bold text-slate-900 block">Main Mess Dining Hall</span>
                  <span className="text-[11px] text-slate-500">Hostel Dining Block • Ground Floor</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Amount Paid</span>
                <span className="text-base font-extrabold text-slate-900">₹{amountPaid}</span>
              </div>
            </div>

            {/* Menu Included */}
            {items.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                  Menu Items Included
                </span>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900">
                  {items.join(' • ')}
                </div>
              </div>
            )}
          </div>
        </CardContent>

        <CardFooter className="bg-slate-50 p-4 border-t border-slate-200 flex flex-col gap-2">
          <Link href="/dashboard/student" className="w-full">
            <Button fullWidth variant="primary" leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Back to Meal Dashboard
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}

export default function BookingDetailsPage() {
  return (
    <StudentShell title="Booking Details" showBack>
      <Suspense fallback={<LoadingState message="Loading details..." />}>
        <BookingDetailsContent />
      </Suspense>
    </StudentShell>
  );
}
