'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { StudentShell } from '@/components/shells/StudentShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useUserStore } from '@/store/useUserStore';
import {
  getMealSettingById,
  checkMealBookingStatus,
  isMealActive,
  MealSetting,
  parseMealItems,
  formatDisplayDateTime,
  formatDisplayDate,
  formatWindowDisplay,
  getMealDateFormatted,
} from '@/lib/mealService';
import {
  loadRazorpayScript,
  createRazorpayOrder,
  verifyRazorpayPayment,
  CreateOrderResponseData,
  VerifyPaymentResponse,
} from '@/lib/paymentService';
import {
  Clock,
  Calendar,
  CheckCircle2,
  ArrowLeft,
  ShieldCheck,
  ArrowRight,
  AlertTriangle,
  CreditCard,
  RefreshCw,
  Eye,
  QrCode,
  MapPin,
} from 'lucide-react';

type PaymentStep =
  | 'summary'
  | 'already_booked'
  | 'creating_order'
  | 'razorpay_checkout'
  | 'verifying'
  | 'success'
  | 'order_error'
  | 'payment_error'
  | 'verification_error';

export default function StudentMealCheckoutPage() {
  const params = useParams();
  const mealId = (params?.mealId as string) || '';

  const { user, isSynced } = useUserStore();
  const rawUserId = user?.user_id || user?.userId || user?.id;
  const currentUserId = rawUserId ? Number(rawUserId) : NaN;

  const [meal, setMeal] = useState<MealSetting | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [existingBookingId, setExistingBookingId] = useState<string | number | null>(null);

  const [step, setStep] = useState<PaymentStep>('summary');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [orderData, setOrderData] = useState<CreateOrderResponseData | null>(null);
  const [verifyResult, setVerifyResult] = useState<VerifyPaymentResponse | null>(null);

  useEffect(() => {
    if (!mealId) {
      const timer = setTimeout(() => {
        setFetchError('Missing meal ID.');
        setIsLoading(false);
      }, 0);
      return () => clearTimeout(timer);
    }

    let cancelled = false;
    async function loadMealDetails() {
      setIsLoading(true);
      setFetchError(null);
      try {
        const data = await getMealSettingById(mealId);
        if (!data) {
          throw new Error('Meal details not found.');
        }
        if (cancelled) return;
        setMeal(data);

        if (currentUserId && !isNaN(currentUserId)) {
          const mealDate = getMealDateFormatted(data);
          const id = data.meal_id ?? data.mealId ?? data.id ?? mealId;
          const statusRes = await checkMealBookingStatus(currentUserId, id, mealDate);
          if (!cancelled && statusRes.success && statusRes.isBooked) {
            const bId =
              statusRes.booking?.mealBookingId ??
              statusRes.booking?.meal_booking_id ??
              statusRes.booking?.bookingId ??
              statusRes.booking?.id ??
              null;
            setExistingBookingId(bId);
            setStep('already_booked');
          }
        }
      } catch (err: unknown) {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : 'Could not load details for this meal.';
          console.warn(`[StudentMealCheckout] Fetch failed for #${mealId}:`, err);
          setFetchError(msg);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    if (isSynced) {
      loadMealDetails();
    }
    return () => {
      cancelled = true;
    };
  }, [mealId, currentUserId, isSynced]);

  const handleProceedToPayment = async () => {
    if (!meal) return;
    setErrorMessage(null);
    setStep('creating_order');

    const expectedPrice =
      typeof meal.price === 'number' ? meal.price : parseFloat(String(meal.price || 0));

    try {
      const orderRes = await createRazorpayOrder({
        userId: currentUserId,
        mealId: meal.meal_id ?? meal.mealId ?? meal.id ?? mealId,
        expectedPrice,
      });

      if (orderRes.success && orderRes.data) {
        setOrderData(orderRes.data);
        await launchRazorpayCheckout(orderRes.data, expectedPrice);
      } else {
        throw new Error(orderRes.error || orderRes.message || 'Failed to create payment order.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Order creation failed.';
      if (msg.toLowerCase().includes('already booked')) {
        setStep('already_booked');
        return;
      }
      console.error('[Payment Flow] Order Creation Error:', err);
      setErrorMessage(msg);
      setStep('order_error');
    }
  };

  const launchRazorpayCheckout = async (
    order: CreateOrderResponseData,
    expectedPrice: number
  ) => {
    const isScriptLoaded = await loadRazorpayScript();
    if (!isScriptLoaded) {
      setErrorMessage('Failed to load Razorpay Checkout SDK. Please check your internet connection.');
      setStep('payment_error');
      return;
    }

    setStep('razorpay_checkout');
    const razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_demoKey';

    const options = {
      key: razorpayKey,
      amount: order.amountInPaise,
      currency: order.currency || 'INR',
      name: 'MessPass',
      description: `Meal Pass · ${String(meal?.meal_type || meal?.mealType || 'Meal').toUpperCase()}`,
      order_id: order.gatewayOrderId,
      prefill: {
        name: user?.name || '',
        email: user?.email || '',
        contact: user?.phoneNumber || '',
      },
      theme: {
        color: '#059669',
      },
      handler: async function (response: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) {
        setStep('verifying');
        try {
          const verifyRes = await verifyRazorpayPayment({
            userId: currentUserId,
            mealId: meal?.meal_id ?? meal?.mealId ?? meal?.id ?? mealId,
            gatewayOrderId: response.razorpay_order_id,
            gatewayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
            expectedPrice,
          });

          if (verifyRes.success) {
            setVerifyResult(verifyRes);
            setStep('success');
          } else {
            throw new Error(verifyRes.message || verifyRes.error || 'Payment verification failed.');
          }
        } catch (verifyErr: unknown) {
          const msg = verifyErr instanceof Error ? verifyErr.message : 'Payment verification failed on backend.';
          console.error('[Payment Flow] Verification Error:', verifyErr);
          setErrorMessage(msg);
          setStep('verification_error');
        }
      },
      modal: {
        ondismiss: function () {
          setErrorMessage('Payment was cancelled before completion. You can retry whenever ready.');
          setStep('payment_error');
        },
      },
    };

    try {
      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (resp: { error?: { description?: string } }) {
        const failureReason = resp?.error?.description || 'Payment transaction failed.';
        setErrorMessage(failureReason);
        setStep('payment_error');
      });
      rzp.open();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to open Razorpay payment modal.';
      setErrorMessage(msg);
      setStep('payment_error');
    }
  };

  if (!isSynced || isLoading) {
    return (
      <StudentShell
        title="Meal Checkout"
        showBack
        backHref="/dashboard/student/book"
        backLabel="Back to Meal Schedule"
      >
        <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 animate-pulse space-y-4">
          <div className="h-6 bg-slate-200 rounded w-1/3" />
          <div className="h-4 bg-slate-200 rounded w-1/2" />
          <div className="h-28 bg-slate-100 rounded-lg" />
          <div className="h-10 bg-slate-200 rounded-lg" />
        </div>
      </StudentShell>
    );
  }

  if (fetchError || !meal) {
    return (
      <StudentShell
        title="Meal Checkout"
        showBack
        backHref="/dashboard/student/book"
        backLabel="Back to Meal Schedule"
      >
        <div className="max-w-lg bg-white border border-red-200 rounded-xl p-6 text-center space-y-3">
          <AlertTriangle className="w-8 h-8 text-red-500 mx-auto" />
          <h2 className="text-base font-bold text-slate-900">Meal Details Unavailable</h2>
          <p className="text-xs text-slate-600">
            {fetchError || 'Could not load details for this meal.'}
          </p>
          <div className="pt-1 flex items-center justify-center gap-2">
            <Link href="/dashboard/student/book">
              <Button size="sm" variant="outline" leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}>
                Browse Meals
              </Button>
            </Link>
            <Link href="/dashboard/student">
              <Button size="sm" variant="primary">Dashboard</Button>
            </Link>
          </div>
        </div>
      </StudentShell>
    );
  }

  const mealTypeRaw = String(meal.meal_type || meal.mealType || 'Meal');
  const mealType = mealTypeRaw.charAt(0).toUpperCase() + mealTypeRaw.slice(1);
  const numericPrice =
    typeof meal.price === 'number' ? meal.price : parseFloat(String(meal.price || 0));
  const price = numericPrice.toFixed(2);
  const items = parseMealItems(meal.meal_items ?? meal.mealItems);
  const bookingStart = meal.booking_start_at || meal.bookingStartAt;
  const bookingEnd = meal.booking_end_at || meal.bookingEndAt;
  const mealStart = meal.meal_start_at || meal.mealStartAt;
  const mealEnd = meal.meal_end_at || meal.mealEndAt;
  const mealDateStr = getMealDateFormatted(meal);
  const windowOpen = isMealActive(meal);

  return (
    <StudentShell
      title={`${mealType} Pass Checkout`}
      subtitle={`Serving on ${formatDisplayDate(mealDateStr)}`}
      showBack
      backHref="/dashboard/student/book"
      backLabel="Back to Meal Schedule"
    >
      {step === 'success' ? (
        <div className="max-w-lg bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <Badge variant="primary" size="sm">Confirmed</Badge>
              <h2 className="text-lg font-bold text-slate-900 mt-1">Meal Pass Issued</h2>
            </div>
          </div>

          <div className="p-6 space-y-4 text-xs">
            <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-4 space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Meal Session</span>
                <span className="font-bold text-slate-900">{mealType}</span>
              </div>
              {verifyResult?.mealBookingId && (
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Booking ID</span>
                  <span className="font-mono font-semibold text-slate-900">
                    #BK-{verifyResult.mealBookingId}
                  </span>
                </div>
              )}
              {(verifyResult?.paymentId || orderData?.paymentId) && (
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Payment ID</span>
                  <span className="font-mono font-semibold text-slate-900">
                    #{verifyResult?.paymentId || orderData?.paymentId}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Serving Date</span>
                <span className="font-semibold text-slate-900">{formatDisplayDate(mealDateStr)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Serving Window</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {formatWindowDisplay(mealStart, mealEnd)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Booked At</span>
                <span className="font-medium text-slate-700">{formatDisplayDateTime(new Date())}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <Link href="/dashboard/student/qr" className="flex-1">
                <Button fullWidth variant="primary" size="md" leftIcon={<QrCode className="w-4 h-4" />}>
                  Open QR Pass
                </Button>
              </Link>
              {verifyResult?.mealBookingId && (
                <Link
                  href={`/dashboard/student/booking-details?mealBookingId=${verifyResult.mealBookingId}&mealId=${mealId}`}
                  className="flex-1"
                >
                  <Button fullWidth variant="outline" size="md" leftIcon={<Eye className="w-4 h-4" />}>
                    View Receipt
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      ) : step === 'already_booked' ? (
        <div className="max-w-lg bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {mealType} Pass Already Booked
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                You already have a booking for {mealType} on {formatDisplayDate(mealDateStr)}. Duplicate booking is not allowed.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <Link href="/dashboard/student/qr" className="flex-1">
              <Button fullWidth variant="primary" size="md" leftIcon={<QrCode className="w-4 h-4" />}>
                Open QR Pass
              </Button>
            </Link>
            {existingBookingId ? (
              <Link
                href={`/dashboard/student/booking-details?mealBookingId=${existingBookingId}&mealId=${mealId}`}
                className="flex-1"
              >
                <Button fullWidth variant="outline" size="md" leftIcon={<Eye className="w-4 h-4" />}>
                  Booking Details
                </Button>
              </Link>
            ) : (
              <Link href="/dashboard/student/history" className="flex-1">
                <Button fullWidth variant="outline" size="md">
                  View History
                </Button>
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Meal Details & Menu */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Meal Session #{mealId}
                </p>
                <h2 className="text-lg font-bold text-slate-900 mt-0.5">{mealType}</h2>
              </div>
              <Badge variant={windowOpen ? 'primary' : 'neutral'} size="md">
                {windowOpen ? 'Booking Open' : 'Window Closed'}
              </Badge>
            </div>

            <div className="bg-slate-50 border border-slate-200/70 rounded-lg p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Serving Date
                </span>
                <span className="font-semibold text-slate-900">{formatDisplayDate(mealDateStr)}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  Serving Window
                </span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {formatWindowDisplay(mealStart, mealEnd)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  Booking Window
                </span>
                <span className="font-medium text-slate-700 tabular-nums">
                  {formatWindowDisplay(bookingStart, bookingEnd)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  Venue
                </span>
                <span className="font-medium text-slate-800">{user?.hostel || 'Main Mess Hall'}</span>
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Included Items ({items.length})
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
          </div>

          {/* Right: Order Summary & Payment CTA */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 pb-3 border-b border-slate-100">
              Payment Summary
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>{mealType} Dining Pass</span>
                <span className="font-medium text-slate-900 tabular-nums">₹{price}</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Platform Fee</span>
                <span className="font-medium text-slate-900 tabular-nums">₹0.00</span>
              </div>
              <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">Total Payable</span>
                <span className="text-xl font-bold text-slate-900 tabular-nums">₹{price}</span>
              </div>
            </div>

            {/* Error States */}
            {step === 'order_error' && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg space-y-1 text-xs text-red-700">
                <div className="flex items-center gap-1.5 font-bold">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>Order Creation Failed</span>
                </div>
                <p className="break-words">{errorMessage}</p>
              </div>
            )}

            {step === 'payment_error' && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg space-y-1 text-xs text-amber-800">
                <div className="flex items-center gap-1.5 font-bold">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>Payment Not Completed</span>
                </div>
                <p className="break-words">{errorMessage}</p>
              </div>
            )}

            {step === 'verification_error' && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg space-y-1 text-xs text-amber-900">
                <div className="flex items-center gap-1.5 font-bold">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>Confirmation Pending</span>
                </div>
                <p className="leading-relaxed">
                  {errorMessage || 'Payment was processed, but pass verification is still syncing. Check Booking History shortly.'}
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-2.5 pt-1">
              {step === 'creating_order' || step === 'razorpay_checkout' || step === 'verifying' ? (
                <Button fullWidth variant="primary" size="lg" disabled isLoading>
                  {step === 'creating_order'
                    ? 'Creating Payment Order...'
                    : step === 'razorpay_checkout'
                      ? 'Completing Checkout...'
                      : 'Verifying Payment...'}
                </Button>
              ) : step === 'order_error' || step === 'payment_error' ? (
                <Button
                  fullWidth
                  variant="primary"
                  size="lg"
                  onClick={handleProceedToPayment}
                  leftIcon={step === 'order_error' ? <RefreshCw className="w-4 h-4" /> : <CreditCard className="w-4 h-4" />}
                >
                  {step === 'order_error' ? 'Try Again' : 'Retry Payment'}
                </Button>
              ) : step === 'verification_error' ? (
                <Link href="/dashboard/student/history" className="block">
                  <Button fullWidth variant="outline" size="lg">
                    Check Booking History
                  </Button>
                </Link>
              ) : !windowOpen ? (
                <Button fullWidth variant="secondary" size="lg" disabled>
                  Booking Window Closed
                </Button>
              ) : (
                <Button
                  fullWidth
                  variant="primary"
                  size="lg"
                  onClick={handleProceedToPayment}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Pay ₹{price} with Razorpay
                </Button>
              )}

              <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>256-bit secured Razorpay checkout</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </StudentShell>
  );
}
