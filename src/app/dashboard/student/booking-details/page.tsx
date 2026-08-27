'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { StudentShell } from '@/components/shells/StudentShell';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/Card';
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
} from '@/lib/mealService';
import { mockBookings, todayMeals } from '@/data/mockData';
import {
  Calendar,
  Clock,
  QrCode,
  ArrowLeft,
  MapPin,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  Hash,
  ShieldCheck,
} from 'lucide-react';

function BookingDetailsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const bookingIdParam = searchParams.get('mealBookingId') || searchParams.get('bookingId') || searchParams.get('id');
  const mealIdParam = searchParams.get('mealId');

  const [booking, setBooking] = useState<BookingInfo | null>(null);
  const [meal, setMeal] = useState<MealSetting | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        let bookingData: BookingInfo | null = null;
        if (bookingIdParam) {
          bookingData = await getBookingDetails(bookingIdParam);
        }

        // Fallback to mock data matching bookingIdParam if API returned null or was not found
        if (!bookingData) {
          const matchedMock = mockBookings.find(
            (b) => String(b.id) === String(bookingIdParam) || String(b.mealId) === String(mealIdParam)
          ) || mockBookings[0];

          bookingData = {
            bookingId: matchedMock.id,
            bookingRef: matchedMock.bookingRef,
            studentName: matchedMock.studentName,
            mealType: matchedMock.mealType,
            mealDate: matchedMock.date,
            status: matchedMock.status,
            qrToken: matchedMock.qrToken,
            amountPaid: matchedMock.amountPaid,
            bookedAt: matchedMock.bookedAt,
            paymentStatus: 'Completed',
          };
        }
        setBooking(bookingData);

        // Fetch single meal details if mealId is present
        const effectiveMealId = mealIdParam || bookingData?.mealId || '2';
        try {
          const mealData = await getMealSettingById(effectiveMealId);
          setMeal(mealData);
        } catch {
          const fallbackMeal = todayMeals.find((m) => String(m.id) === String(effectiveMealId)) || todayMeals[0];
          setMeal({
            meal_id: fallbackMeal.id,
            meal_type: fallbackMeal.type.toLowerCase(),
            price: fallbackMeal.price,
            meal_items: fallbackMeal.menuItems,
            meal_start_at: `${fallbackMeal.date} 07:30:00`,
            meal_end_at: `${fallbackMeal.date} 09:30:00`,
          });
        }
      } catch (err) {
        console.warn('[BookingDetails] Error fetching details:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [bookingIdParam, mealIdParam]);

  if (isLoading) {
    return <LoadingState message="Fetching complete booking details..." />;
  }

  const mealType = (booking?.mealType || meal?.meal_type || meal?.mealType || 'Meal').toUpperCase();
  const bookingRef = booking?.bookingRef || `BK-${booking?.bookingId || bookingIdParam || '101'}`;
  const status = booking?.status || 'Booked';
  const qrToken = booking?.qrToken || `QR-PASS-${bookingIdParam || '88102'}`;
  const amountPaid = booking?.amountPaid || meal?.price || '40.00';
  const bookingDate = booking?.mealDate || booking?.date || new Date().toISOString().split('T')[0];
  const bookingTime = booking?.bookedAt || booking?.created_at || 'Today, 08:30 AM';
  const paymentStatus = booking?.paymentStatus || 'Completed (Paid via UPI)';
  const items = parseMealItems(meal?.meal_items ?? meal?.mealItems ?? ['Bread', 'Butter', 'Tea']);
  const mealStart = meal?.meal_start_at || meal?.mealStartAt;
  const mealEnd = meal?.meal_end_at || meal?.mealEndAt;

  return (
    <div className="max-w-xl mx-auto space-y-4 pb-10">
      <Card className="border-t-4 border-t-emerald-600 shadow-md p-0 overflow-hidden">
        {/* Top Banner */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Ref: {bookingRef}</span>
            <h2 className="text-xl font-extrabold tracking-tight text-white">{mealType} Meal Pass</h2>
          </div>
          <Badge variant={status === 'Booked' ? 'secondary' : status === 'Consumed' ? 'neutral' : 'outline'}>
            <CheckCircle2 className="w-3 h-3 text-emerald-600 mr-1 inline" />
            {status}
          </Badge>
        </div>

        <CardContent className="p-5 space-y-5">
          {/* QR Code / Digital Token Display */}
          <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl text-center space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
              Digital Entry Pass QR & Token
            </span>

            {/* QR Mock Visual Box */}
            <div className="mx-auto w-40 h-40 bg-white border-2 border-slate-900 rounded-xl p-3 shadow-inner flex flex-col items-center justify-center relative">
              <QrCode className="w-32 h-32 text-slate-900" />
              <div className="absolute inset-0 bg-blue-500/5 rounded-xl pointer-events-none" />
            </div>

            <div className="inline-block px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-lg">
              <span className="text-[11px] text-slate-500 block font-medium">Token Code</span>
              <span className="text-sm font-mono font-bold text-blue-700 tracking-wider">{qrToken}</span>
            </div>

            <p className="text-[11px] text-slate-500 font-medium">
              Show this QR code or token code at the mess counter scanner for instant validation.
            </p>
          </div>

          {/* Detailed Info Grid */}
          <div className="space-y-3 text-xs">
            <h3 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] border-b border-slate-200 pb-1">
              Booking Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <div className="flex items-center gap-1.5 text-slate-500 font-medium">
                  <Calendar className="w-3.5 h-3.5 text-blue-600" />
                  <span>Booking Date</span>
                </div>
                <div className="font-bold text-slate-900">{bookingDate}</div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <div className="flex items-center gap-1.5 text-slate-500 font-medium">
                  <Clock className="w-3.5 h-3.5 text-blue-600" />
                  <span>Meal Serving Time</span>
                </div>
                <div className="font-bold text-slate-900">
                  {mealStart && mealEnd ? `${formatTimeDisplay(mealStart)} – ${formatTimeDisplay(mealEnd)}` : '07:00 AM - 09:00 AM'}
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <div className="flex items-center gap-1.5 text-slate-500 font-medium">
                  <Clock className="w-3.5 h-3.5 text-blue-600" />
                  <span>Booking Created Time</span>
                </div>
                <div className="font-bold text-slate-900">{formatDisplayDateTime(bookingTime)}</div>
              </div>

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
                  <span className="text-[11px] text-slate-500">Station A • Ground Floor</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Amount Paid</span>
                <span className="text-base font-extrabold text-slate-900">₹{amountPaid}</span>
              </div>
            </div>

            {/* Menu Included */}
            <div className="space-y-1.5 pt-1">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                Menu Items Included
              </span>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900">
                {items.join(' • ')}
              </div>
            </div>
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
