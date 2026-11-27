'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { StudentShell } from '@/components/shells/StudentShell';
import { Card, CardContent, CardFooter } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useUserStore } from '@/store/useUserStore';
import {
  getMealSettingById,
  MealSetting,
  parseMealItems,
  formatDisplayDateTime,
  formatTimeDisplay,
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
  Check,
} from 'lucide-react';

type PaymentStep =
  | 'summary'             // Step 1 & 2: Review details & confirm booking
  | 'creating_order'      // Step 3 & 4: Call /payments/create-order
  | 'razorpay_checkout'   // Step 5: Razorpay modal open
  | 'verifying'           // Step 6: Call /payments/verify
  | 'success'             // Step 7: Verification success screen
  | 'order_error'         // Order creation failed
  | 'payment_error'       // Razorpay checkout failed/cancelled
  | 'verification_error'; // Payment received but verification failed

export default function MealSettingDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryDate = searchParams?.get('date');
  const mealId = (params?.mealId as string) || '2';

  const { user } = useUserStore();
  const rawUserId = user?.user_id || user?.userId || user?.id;
  const currentUserId = rawUserId ? Number(rawUserId) : NaN;

  const [meal, setMeal] = useState<MealSetting | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // State machine for payment flow
  const [step, setStep] = useState<PaymentStep>('summary');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Order & verification response data
  const [orderData, setOrderData] = useState<CreateOrderResponseData | null>(null);
  const [verifyResult, setVerifyResult] = useState<VerifyPaymentResponse | null>(null);

  // Fetch meal details on load (GET /user/meal-settings/{mealId})
  useEffect(() => {
    async function loadMealDetails() {
      setIsLoading(true);
      setFetchError(null);
      try {
        const data = await getMealSettingById(mealId);
        if (data) {
          setMeal(data);
        } else {
          throw new Error('Meal details not found.');
        }
      } catch (err: any) {
        console.warn(`[MealDetailsPage] Backend fetch failed for #${mealId}:`, err);
        
      } finally {
        setIsLoading(false);
      }
    }
    loadMealDetails();
  }, [mealId]);

  // Handler: Proceed To Payment (Step 2 -> Step 3)
  const handleProceedToPayment = async () => {
    if (!meal) return;
    setErrorMessage(null);
    setStep('creating_order');

    const expectedPrice = typeof meal.price === 'number' ? meal.price : parseFloat(String(meal.price || 0));

    try {
      // Step 3: POST /payments/create-order
      const orderRes = await createRazorpayOrder({
        userId: currentUserId,
        mealId: meal.meal_id ?? meal.mealId ?? meal.id ?? mealId,
        expectedPrice,
      });

      if (orderRes.success && orderRes.data) {
        setOrderData(orderRes.data);
        // Step 5: Launch Razorpay Checkout
        await launchRazorpayCheckout(orderRes.data, expectedPrice);
      } else {
        throw new Error(orderRes.error || orderRes.message || 'Failed to create payment order.');
      }
    } catch (err: any) {
      console.error('[Payment Flow] Order Creation Error:', err);
      setErrorMessage(err.message || 'Order creation failed.');
      setStep('order_error');
    }
  };

  // Helper: Open Razorpay Popup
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
      name: 'Hostel Mess Meal Booking',
      description: `Meal Pass for ${String(meal?.meal_type || meal?.mealType || 'Meal').toUpperCase()}`,
      order_id: order.gatewayOrderId,
      prefill: {
        name: user?.name || '',
        email: user?.email || '',
        contact: user?.phoneNumber || '',
      },
      theme: {
        color: '#2563eb',
      },
      handler: async function (response: any) {
        // Step 6: Payment Success in Razorpay -> Immediate Backend Verification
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
        } catch (verifyErr: any) {
          console.error('[Payment Flow] Verification Error:', verifyErr);
          setErrorMessage(verifyErr.message || 'Payment verification failed on backend.');
          setStep('verification_error');
        }
      },
      modal: {
        ondismiss: function () {
          console.log('[Razorpay] Checkout modal dismissed by user');
          setErrorMessage('Payment cancelled. You can retry payment when ready.');
          setStep('payment_error');
        },
      },
    };

    try {
      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (resp: any) {
        console.error('[Razorpay Payment Failed]:', resp);
        const failureReason = resp?.error?.description || 'Payment transaction failed.';
        setErrorMessage(failureReason);
        setStep('payment_error');
      });
      rzp.open();
    } catch (err: any) {
      console.error('[Razorpay Launch Error]:', err);
      setErrorMessage(err.message || 'Unable to open Razorpay payment modal.');
      setStep('payment_error');
    }
  };

  if (isLoading) {
    return (
      <StudentShell title="Meal Details" showBack>
        <div className="max-w-xl mx-auto space-y-4">
          <Card className="p-6">
            <div className="animate-pulse space-y-4">
              <div className="h-6 bg-slate-200 rounded w-1/3" />
              <div className="h-4 bg-slate-200 rounded w-1/2" />
              <div className="h-24 bg-slate-100 rounded-xl" />
              <div className="h-10 bg-slate-200 rounded-lg" />
            </div>
          </Card>
        </div>
      </StudentShell>
    );
  }

  if (fetchError || !meal) {
    return (
      <StudentShell title="Meal Details" showBack>
        <div className="max-w-xl mx-auto space-y-4">
          <Card className="p-6 text-center space-y-3 border-red-200 bg-red-50/30">
            <AlertTriangle className="w-8 h-8 text-red-500 mx-auto" />
            <h3 className="text-base font-bold text-slate-900">Meal Details Unavailable</h3>
            <p className="text-xs text-slate-600">{fetchError || 'Could not load details for this meal.'}</p>
            <Link href="/dashboard/student">
              <Button size="sm" variant="outline" leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Return to Dashboard
              </Button>
            </Link>
          </Card>
        </div>
      </StudentShell>
    );
  }

  const mealTypeRaw = String(meal.meal_type || meal.mealType || 'Meal');
  const mealType = mealTypeRaw.charAt(0).toUpperCase() + mealTypeRaw.slice(1);
  const numericPrice = typeof meal.price === 'number' ? meal.price : parseFloat(String(meal.price || 0));
  const price = numericPrice.toFixed(2);
  const items = parseMealItems(meal.meal_items ?? meal.mealItems);
  const bookingStart = meal.booking_start_at || meal.bookingStartAt;
  const bookingEnd = meal.booking_end_at || meal.bookingEndAt;
  const mealStart = meal.meal_start_at || meal.mealStartAt;
  const mealEnd = meal.meal_end_at || meal.mealEndAt;
  const mealDateStr = queryDate || getMealDateFormatted(meal);

  return (
    <StudentShell title={`${mealType} Booking`} showBack>
      <div className="max-w-xl mx-auto space-y-4 pb-12">
        {/* STEP 7: VERIFICATION SUCCESS SCREEN */}
        {step === 'success' ? (
          <Card className="overflow-hidden border-2 border-emerald-500 shadow-md p-0">
            <div className="bg-emerald-600 text-white p-6 text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-white/20 text-white flex items-center justify-center mx-auto shadow-xs">
                <CheckCircle2 className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-black tracking-tight">Payment Successful</h2>
              <p className="text-xs font-semibold text-emerald-100 uppercase tracking-wider">
                Meal Booked Successfully
              </p>
            </div>

            <CardContent className="p-6 space-y-4 text-xs">
              <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-2xl space-y-2">
                <div className="flex justify-between items-center pb-2 border-b border-emerald-200/60">
                  <span className="text-slate-500 font-semibold">Meal Type:</span>
                  <span className="font-bold text-slate-900 text-sm">{mealType}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-semibold">Booking ID:</span>
                  <span className="font-mono font-bold text-slate-900">
                    #{verifyResult?.mealBookingId || 'BK-101'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-semibold">Payment ID:</span>
                  <span className="font-mono font-bold text-slate-900">
                    #{verifyResult?.paymentId || orderData?.paymentId || 'PAY-101'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-semibold">Meal Serving Date:</span>
                  <span className="font-bold text-slate-900">{formatDisplayDate(mealDateStr)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-semibold">Serving Window:</span>
                  <span className="font-semibold text-slate-900">{formatWindowDisplay(mealStart, mealEnd)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-semibold">Booking Created Time:</span>
                  <span className="font-semibold text-slate-900">{formatDisplayDateTime(new Date())}</span>
                </div>
                <div className="flex justify-between items-center pt-1 border-t border-emerald-200/60">
                  <span className="text-slate-500 font-semibold">Token Status:</span>
                  <Badge variant="secondary" size="sm" className="font-bold">
                    <Check className="w-3 h-3 mr-1" />
                    Active
                  </Badge>
                </div>
              </div>
            </CardContent>

            <CardFooter className="bg-slate-50 p-4 border-t border-slate-200 flex flex-col gap-2">
              <Link
                href={`/dashboard/student/booking-details?mealBookingId=${verifyResult?.mealBookingId || '1'}&mealId=${mealId}`}
                className="w-full"
              >
                <Button fullWidth variant="primary" size="lg" leftIcon={<Eye className="w-4 h-4" />}>
                  View Booking Details
                </Button>
              </Link>
              <Link href="/dashboard/student" className="w-full">
                <Button fullWidth variant="outline" size="md">
                  Return to Dashboard
                </Button>
              </Link>
            </CardFooter>
          </Card>
        ) : (
          /* STEP 1-6: MEAL DETAILS, CONFIRMATION & PAYMENT STATES */
          <Card className="overflow-hidden border-t-4 border-t-emerald-600 shadow-md p-0">
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-700 to-teal-800 text-white p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-200 block">
                  Meal Setting #{mealId}
                </span>
                <h2 className="text-xl font-black capitalize tracking-tight text-white">{mealType}</h2>
              </div>
              <div className="text-right">
                <div className="text-2xl font-black text-white bg-white/15 px-3 py-1 rounded-xl">₹{price}</div>
                <span className="text-[10px] text-emerald-100 font-medium">Per Dining Pass</span>
              </div>
            </div>

            <CardContent className="p-5 space-y-5">
              {/* Serving Window & Dates */}
              <div className="p-3.5 bg-emerald-50/70 border border-emerald-200/80 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    Serving Window: {formatWindowDisplay(mealStart, mealEnd)}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <Calendar className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    Booking Window: {formatWindowDisplay(bookingStart, bookingEnd)}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <Calendar className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Meal Serving Date: {formatDisplayDate(mealDateStr)}</span>
                </div>
              </div>

              {/* Menu Items */}
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                  Included Items ({items.length})
                </span>
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  {items.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {items.map((item, index) => (
                        <div key={index} className="flex items-center gap-2 text-xs text-slate-800 font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic">No menu items listed.</p>
                  )}
                </div>
              </div>

              {/* STEP 2: MEAL SUMMARY CARD */}
              <div className="p-4 bg-gradient-to-r from-emerald-700 to-teal-800 text-white rounded-xl space-y-3">
                <div className="flex items-center justify-between border-b border-white/15 pb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-200">Meal Summary</span>
                  <Badge className="bg-white/15 text-white border-white/20 font-semibold" size="sm">
                    Instant Digital Pass
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-xs text-emerald-100">
                  <span>Meal Type: <strong className="text-white font-bold">{mealType}</strong></span>
                  <span>Price: <strong className="text-white text-base font-extrabold">₹{price}</strong></span>
                </div>
              </div>

              {/* ORDER CREATION FAILURE DISPLAY */}
              {step === 'order_error' && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl space-y-2 text-xs text-red-700">
                  <div className="flex items-center gap-2 font-bold text-red-800">
                    <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
                    <span>Order Creation Failed</span>
                  </div>
                  <p className="break-words font-medium">{errorMessage || 'Unable to create payment order.'}</p>
                </div>
              )}

              {/* PAYMENT FAILURE DISPLAY */}
              {step === 'payment_error' && (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-2 text-xs text-amber-800">
                  <div className="flex items-center gap-2 font-bold text-amber-900">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Payment Failed</span>
                  </div>
                  <p className="break-words font-medium">{errorMessage || 'Razorpay payment was not completed.'}</p>
                </div>
              )}

              {/* VERIFICATION FAILURE DISPLAY */}
              {step === 'verification_error' && (
                <div className="p-4 bg-orange-50 border border-orange-300 rounded-xl space-y-2 text-xs text-orange-900">
                  <div className="flex items-center gap-2 font-bold text-orange-900">
                    <AlertTriangle className="w-4 h-4 text-orange-600 shrink-0" />
                    <span>Payment Received - Booking Confirmation Pending</span>
                  </div>
                  <p className="leading-relaxed">
                    {errorMessage || 'Payment was processed by gateway, but backend confirmation is taking longer.'}
                  </p>
                  <p className="font-semibold text-[11px] text-orange-800 pt-1">
                    Please contact mess administration if your booking pass is not visible in your history within a few minutes.
                  </p>
                </div>
              )}

              {/* Security guarantee footer */}
              <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-3 font-medium">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Secure payment powered by Razorpay gateway integration.</span>
              </div>
            </CardContent>

            {/* ACTION BUTTONS & STATES */}
            <CardFooter className="bg-slate-50 p-4 border-t border-slate-200 flex flex-col gap-2">
              {step === 'creating_order' || step === 'razorpay_checkout' || step === 'verifying' ? (
                <Button fullWidth variant="primary" size="lg" disabled className="bg-emerald-600 font-bold h-12">
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  {step === 'creating_order'
                    ? 'Creating Payment Order...'
                    : step === 'razorpay_checkout'
                    ? 'Razorpay Checkout Open...'
                    : 'Verifying Payment & Issuing Pass...'}
                </Button>
              ) : step === 'order_error' ? (
                <Button
                  fullWidth
                  variant="primary"
                  size="lg"
                  onClick={handleProceedToPayment}
                  rightIcon={<RefreshCw className="w-4 h-4" />}
                  className="bg-emerald-600 hover:bg-emerald-700 font-bold h-12"
                >
                  Try Again
                </Button>
              ) : step === 'payment_error' ? (
                <Button
                  fullWidth
                  variant="primary"
                  size="lg"
                  onClick={handleProceedToPayment}
                  rightIcon={<CreditCard className="w-4 h-4" />}
                  className="bg-emerald-600 hover:bg-emerald-700 font-bold h-12"
                >
                  Retry Payment
                </Button>
              ) : step === 'verification_error' ? (
                <Link href="/dashboard/student" className="w-full">
                  <Button fullWidth variant="outline" size="lg">
                    Return to Dashboard
                  </Button>
                </Link>
              ) : (
                /* STEP 2: DEFAULT PROCEED TO PAYMENT CTA */
                <Button
                  fullWidth
                  variant="primary"
                  size="lg"
                  onClick={handleProceedToPayment}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                  className="bg-emerald-600 hover:bg-emerald-700 font-bold h-12 shadow-sm"
                >
                  Proceed To Payment (₹{price})
                </Button>
              )}

              {step === 'summary' && (
                <Link href="/dashboard/student" className="w-full">
                  <Button fullWidth variant="outline" size="md" leftIcon={<ArrowLeft className="w-4 h-4" />}>
                    Back to Dashboard
                  </Button>
                </Link>
              )}
            </CardFooter>
          </Card>
        )}
      </div>
    </StudentShell>
  );
}
