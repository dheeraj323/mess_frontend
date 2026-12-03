'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import QRCode from 'react-qr-code';
import { StudentShell } from '@/components/shells/StudentShell';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useUserStore } from '@/store/useUserStore';
import {
  formatDisplayDate,
  formatDisplayDateTime,
  formatTimeDisplay,
} from '@/lib/mealService';
import {
  Clock,
  CheckCircle2,
  ShieldAlert,
  Sun,
  Copy,
  Check,
  ArrowRight,
  Loader2,
  AlertTriangle,
  RefreshCw,
  QrCode,
} from 'lucide-react';

const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/$/, '');

interface ActiveBooking {
  mealBookingId: number;
  bookingRef: string;
  mealId: number;
  userId: number;
  activeMealDate: string;
  tokenStatus: 'unused' | 'used' | 'expired';
  tokenHash: string | null;
  mealType: string | null;
  mealStartAt: string | null;
  mealEndAt: string | null;
  price: string | null;
  createdAt: string;
}

export default function StudentQrPage() {
  const { user, isSynced } = useUserStore();
  const [bookings, setBookings] = useState<ActiveBooking[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedPin, setCopiedPin] = useState(false);
  const [isBright, setIsBright] = useState(false);

  const userId = user?.user_id ?? user?.userId ?? user?.id;

  const fetchActiveBookings = useCallback(async () => {
    if (!userId) {
      setError('User not found. Please sign in again.');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/user/meal-bookings/active?userId=${userId}`);
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to load active bookings');
      }
      const list = data.bookings || [];
      setBookings(list);
      setSelectedIdx((prev) => (prev < list.length ? prev : 0));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load your meal pass.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!isSynced) return;
    const timer = setTimeout(() => {
      void fetchActiveBookings();
    }, 0);
    return () => clearTimeout(timer);
  }, [isSynced, fetchActiveBookings]);

  const booking = bookings[selectedIdx] ?? null;
  const tokenHash = booking?.tokenHash ?? null;
  const shortCode = tokenHash ? tokenHash.slice(0, 6).toUpperCase() : null;
  const mealLabel = booking?.mealType
    ? booking.mealType.charAt(0).toUpperCase() + booking.mealType.slice(1).toLowerCase()
    : 'Meal';
  const servingTime = booking?.mealStartAt ? formatTimeDisplay(booking.mealStartAt) : '';
  const tokenStatus = booking?.tokenStatus ?? 'unused';

  const handleCopy = () => {
    if (tokenHash) {
      navigator.clipboard?.writeText?.(tokenHash);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCopyPin = () => {
    if (shortCode) {
      navigator.clipboard?.writeText?.(shortCode);
      setCopiedPin(true);
      setTimeout(() => setCopiedPin(false), 2000);
    }
  };

  const refreshAction = (
    <Button
      variant="outline"
      size="sm"
      onClick={fetchActiveBookings}
      disabled={isLoading}
      leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />}
    >
      Refresh
    </Button>
  );

  if (!isSynced || isLoading) {
    return (
      <StudentShell title="QR Pass" subtitle="Loading your digital meal pass for today.">
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="w-7 h-7 text-slate-400 animate-spin" />
          <p className="text-xs text-slate-500 font-medium">Loading active passes...</p>
        </div>
      </StudentShell>
    );
  }

  if (error) {
    return (
      <StudentShell title="QR Pass" action={refreshAction}>
        <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-xl p-8 text-center space-y-4">
          <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto" />
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-900">Unable to Load Meal Pass</h2>
            <p className="text-xs text-slate-500">{error}</p>
          </div>
          <div className="flex items-center justify-center gap-2">
            <Button variant="primary" size="sm" onClick={fetchActiveBookings}>
              Try Again
            </Button>
            <Link href="/dashboard/student">
              <Button variant="outline" size="sm">Home</Button>
            </Link>
          </div>
        </div>
      </StudentShell>
    );
  }

  if (bookings.length === 0) {
    return (
      <StudentShell
        title="QR Pass"
        subtitle="Your active dining credentials for today appear here."
        action={refreshAction}
      >
        <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-xl p-8 text-center space-y-4">
          <div className="w-12 h-12 bg-slate-100 border border-slate-200 rounded-full flex items-center justify-center mx-auto text-slate-500">
            <QrCode className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-900">No Active Pass for Today</h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              You don&apos;t have any meal bookings scheduled for today. Book an open meal session to generate your QR pass.
            </p>
          </div>
          <div className="flex items-center justify-center gap-2 pt-1">
            <Link href="/dashboard/student/book">
              <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Book a Meal
              </Button>
            </Link>
            <Link href="/dashboard/student/history">
              <Button variant="outline" size="sm">View History</Button>
            </Link>
          </div>
        </div>
      </StudentShell>
    );
  }

  return (
    <StudentShell
      title="QR Pass"
      subtitle="Scan at the mess turnstile or provide your 6-character PIN to gate staff."
      action={refreshAction}
    >
      <div className="space-y-5">
        {/* Meal Switcher (when student has multiple bookings today) */}
        {bookings.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {bookings.map((b, idx) => {
              const label = b.mealType
                ? b.mealType.charAt(0).toUpperCase() + b.mealType.slice(1).toLowerCase()
                : `Pass ${idx + 1}`;
              const isSelected = idx === selectedIdx;
              return (
                <button
                  key={b.mealBookingId}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Primary QR Ticket Card */}
          <div className="lg:col-span-7">
            <div
              className={`bg-white border border-slate-200 rounded-xl overflow-hidden transition-all ${
                isBright ? 'ring-2 ring-amber-400' : ''
              }`}
            >
              {/* Ticket Header */}
              <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    {tokenStatus === 'unused' && (
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300" aria-live="polite">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                        Active Pass
                      </span>
                    )}
                    {tokenStatus === 'used' && (
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Entry Approved
                      </span>
                    )}
                    {tokenStatus === 'expired' && (
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-red-300">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        Expired
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-white mt-1">
                    {mealLabel}
                    {servingTime ? ` · ${servingTime}` : ''}
                  </h2>
                </div>

                <div className="text-right">
                  <span className="text-[11px] text-slate-400 block">Pass ID</span>
                  <span className="text-xs font-mono font-semibold text-white">
                    {booking?.bookingRef || `#BK-${booking?.mealBookingId}`}
                  </span>
                </div>
              </div>

              {/* Ticket Body */}
              {tokenStatus === 'unused' && tokenHash && (
                <div className="p-6 bg-slate-50/70 flex flex-col items-center space-y-5">
                  <div
                    className={`p-5 bg-white border border-slate-200 rounded-xl shadow-xs flex flex-col items-center ${
                      isBright ? 'brightness-110' : ''
                    }`}
                  >
                    <QRCode
                      value={tokenHash}
                      size={220}
                      style={{ height: 'auto', maxWidth: '100%', width: '220px' }}
                      viewBox="0 0 256 256"
                    />

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between w-full gap-3">
                      <span className="text-[11px] font-mono text-slate-600 truncate max-w-[160px]">
                        {tokenHash.slice(0, 18)}…
                      </span>
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                        title="Copy full token hash"
                      >
                        {copied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="text-emerald-700">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy hash</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsBright(!isBright)}
                    className={`w-full max-w-xs h-10 rounded-lg border text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                      isBright
                        ? 'bg-amber-50 text-amber-800 border-amber-300'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <Sun className="w-4 h-4" />
                    <span>{isBright ? 'Brightness boosted' : 'Boost screen brightness'}</span>
                  </button>
                </div>
              )}

              {tokenStatus === 'used' && (
                <div className="p-8 text-center space-y-4">
                  <div className="w-12 h-12 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <Badge variant="primary" size="sm">Entry Approved</Badge>
                    <h3 className="text-base font-bold text-slate-900">{mealLabel} Pass Redeemed</h3>
                    <p className="text-xs text-slate-500 max-w-xs mx-auto">
                      This single-use pass has already been verified at the mess counter.
                    </p>
                  </div>
                  <Link href="/dashboard/student" className="inline-block">
                    <Button variant="outline" size="sm">Back to Home</Button>
                  </Link>
                </div>
              )}

              {tokenStatus === 'expired' && (
                <div className="p-8 text-center space-y-4">
                  <div className="w-12 h-12 bg-red-50 border border-red-200 text-red-600 rounded-full flex items-center justify-center mx-auto">
                    <ShieldAlert className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <Badge variant="error" size="sm">Expired</Badge>
                    <h3 className="text-base font-bold text-slate-900">Pass No Longer Valid</h3>
                    <p className="text-xs text-slate-500 max-w-xs mx-auto">
                      The serving window for this meal has ended.
                    </p>
                  </div>
                  <Link href="/dashboard/student/book" className="inline-block">
                    <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                      Book Upcoming Meal
                    </Button>
                  </Link>
                </div>
              )}

              {tokenStatus === 'unused' && !tokenHash && (
                <div className="p-8 text-center space-y-4">
                  <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto" />
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-slate-900">QR Token Pending</h3>
                    <p className="text-xs text-slate-500">
                      Your booking is confirmed, but the QR code is still syncing. Refresh to check again.
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={fetchActiveBookings}>
                    Refresh Pass
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Right: Gate PIN & Session Metadata */}
          <div className="lg:col-span-5 space-y-4">
            {tokenStatus === 'unused' && shortCode && (
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">Gate Entry PIN</span>
                  <Badge variant="neutral" size="sm">Manual fallback</Badge>
                </div>
                <div className="flex items-center justify-between gap-3 bg-slate-50 border border-slate-200/80 rounded-lg px-4 py-3">
                  <span className="text-2xl font-mono font-bold text-slate-900 tracking-[0.2em]">
                    {shortCode}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyPin}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0"
                  >
                    {copiedPin ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedPin ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-500">
                  Share this 6-character PIN with counter staff if camera scanning is unavailable.
                </p>
              </div>
            )}

            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 text-xs">
              <h3 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100">
                Pass Details
              </h3>

              <div className="space-y-2.5">
                {booking?.activeMealDate && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Serving Date</span>
                    <span className="font-semibold text-slate-900">
                      {formatDisplayDate(booking.activeMealDate)}
                    </span>
                  </div>
                )}

                {booking?.mealStartAt && booking?.mealEndAt && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      Serving Window
                    </span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {formatTimeDisplay(booking.mealStartAt)} – {formatTimeDisplay(booking.mealEndAt)}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Dining Hall</span>
                  <span className="font-semibold text-slate-900">
                    {user?.hostel || 'Main Mess Hall'}
                  </span>
                </div>

                {booking?.createdAt && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Booked On</span>
                    <span className="font-medium text-slate-700">
                      {formatDisplayDateTime(booking.createdAt)}
                    </span>
                  </div>
                )}
              </div>

              {booking && (
                <div className="pt-3 border-t border-slate-100">
                  <Link
                    href={`/dashboard/student/booking-details?mealBookingId=${booking.mealBookingId}&mealId=${booking.mealId}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    <span>View full booking receipt</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </StudentShell>
  );
}
