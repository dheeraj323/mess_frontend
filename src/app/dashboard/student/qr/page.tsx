'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import QRCode from 'react-qr-code';
import { StudentShell } from '@/components/shells/StudentShell';
import { Button } from '@/components/ui/Button';
import { useUserStore } from '@/store/useUserStore';
import {
  formatDisplayDate,
  formatDisplayDateTime,
  formatWindowDisplay,
  formatTimeDisplay,
} from '@/lib/mealService';
import {
  Clock,
  Calendar,
  CheckCircle2,
  ShieldAlert,
  XCircle,
  Sun,
  Copy,
  Check,
  ArrowRight,
  Loader2,
  AlertTriangle,
} from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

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

function formatTimeFromDatetime(dt: string | null | undefined): string {
  if (!dt) return '';
  return formatTimeDisplay(dt);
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

  const userId = user?.user_id ?? user?.userId ?? (user as any)?.id;

  useEffect(() => {
    if (!isSynced) return;
    if (!userId) {
      setError('User not found. Please sign in again.');
      setIsLoading(false);
      return;
    }

    async function fetchActiveBookings() {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch(`${API_URL}/user/meal-bookings/active?userId=${userId}`);
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.message || 'Failed to load active bookings');
        }
        setBookings(data.bookings || []);
      } catch (err: any) {
        setError(err.message || 'Failed to load your meal pass.');
      } finally {
        setIsLoading(false);
      }
    }

    fetchActiveBookings();
  }, [userId, isSynced]);

  const booking = bookings[selectedIdx] ?? null;
  const tokenHash = booking?.tokenHash ?? null;
  const shortCode = tokenHash ? tokenHash.slice(0, 6).toUpperCase() : null;
  const mealLabel = booking?.mealType
    ? booking.mealType.charAt(0).toUpperCase() + booking.mealType.slice(1).toLowerCase()
    : 'Meal';
  const servingTime = booking?.mealStartAt ? formatTimeFromDatetime(booking.mealStartAt) : '';
  const headerLabel = servingTime ? `${mealLabel.toUpperCase()} · ${servingTime}` : mealLabel.toUpperCase();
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

  if (!isSynced || isLoading) {
    return (
      <StudentShell title="Digital Meal Credential" showBack>
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="w-8 h-8 text-slate-400 animate-spin" />
          <p className="text-sm text-slate-500 font-medium">Loading your meal pass...</p>
        </div>
      </StudentShell>
    );
  }

  if (error) {
    return (
      <StudentShell title="Digital Meal Credential" showBack>
        <div className="max-w-md mx-auto py-12 text-center space-y-4">
          <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">Unable to load meal pass</h3>
          <p className="text-sm text-slate-500">{error}</p>
          <Link href="/dashboard/student">
            <Button variant="outline" size="md">Return to Dashboard</Button>
          </Link>
        </div>
      </StudentShell>
    );
  }

  if (bookings.length === 0) {
    return (
      <StudentShell title="Digital Meal Credential" showBack>
        <div className="max-w-md mx-auto py-12 text-center space-y-4">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto">
            <ShieldAlert className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-base font-bold text-slate-900">No Active Meal Pass for Today</h3>
          <p className="text-sm text-slate-500">
            You don&apos;t have any meal bookings for today. Book a meal to get your digital pass.
          </p>
          <Link href="/dashboard/student/book">
            <Button variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Book a Meal Pass
            </Button>
          </Link>
        </div>
      </StudentShell>
    );
  }

  return (
    <StudentShell title="Digital Meal Credential" showBack>
      <div className="space-y-5 max-w-md mx-auto pb-12">

        {/* Meal selector tabs (if multiple bookings today) */}
        {bookings.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {bookings.map((b, idx) => (
              <button
                key={b.mealBookingId}
                onClick={() => setSelectedIdx(idx)}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  idx === selectedIdx
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-300 hover:border-slate-500'
                }`}
              >
                {b.mealType ? b.mealType.charAt(0).toUpperCase() + b.mealType.slice(1).toLowerCase() : `Pass ${idx + 1}`}
              </button>
            ))}
          </div>
        )}

        {/* DIGITAL MEAL ACCESS CREDENTIAL CARD */}
        <div
          className={`bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden transition-all ${
            isBright ? 'ring-4 ring-amber-400/50 bg-amber-50/20' : ''
          }`}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-700 to-teal-800 text-white px-5 py-4 space-y-3">
            <div className="flex items-center justify-between">
              {tokenStatus === 'unused' && (
                <div className="flex items-center gap-2">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75" />
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-400" />
                  </span>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-200" aria-live="polite">
                    PASS ACTIVE
                  </span>
                </div>
              )}
              {tokenStatus === 'used' && (
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                  <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-200">
                    ENTRY APPROVED
                  </span>
                </div>
              )}
              {tokenStatus === 'expired' && (
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-red-300" />
                  <span className="text-xs font-extrabold uppercase tracking-wider text-red-200">
                    PASS EXPIRED
                  </span>
                </div>
              )}
              <span className="text-[11px] font-mono text-white bg-white/15 border border-white/20 px-2.5 py-1 rounded-md">
                Main Mess Gate
              </span>
            </div>

            <div className="pt-1 border-t border-white/15 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-white tracking-tight leading-none">
                  {headerLabel}
                </h2>
                <p className="text-xs text-emerald-100 mt-1 font-medium">Entry: Main Mess Hall</p>
              </div>
              <div className="text-right">
                <span className="text-[11px] text-emerald-200 block font-mono">Meal Pass ID</span>
                <span className="text-xs font-bold text-white font-mono">{booking?.bookingRef || `#BK-${booking?.mealBookingId}`}</span>
              </div>
            </div>
          </div>

          {/* QR Code — ACTIVE / UNUSED */}
          {tokenStatus === 'unused' && tokenHash && (
            <div className="p-6 bg-slate-50 flex flex-col items-center justify-center space-y-4">
              {/* Real QR Code */}
              <div className={`p-4 bg-white border border-slate-300 rounded-2xl shadow-sm flex flex-col items-center ${isBright ? 'brightness-110' : ''}`}>
                <QRCode
                  value={tokenHash}
                  size={224}
                  style={{ height: 'auto', maxWidth: '100%', width: '224px' }}
                  viewBox="0 0 256 256"
                />

                {/* Token code + copy */}
                <div className="mt-3 flex items-center justify-between w-full pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-mono font-bold text-slate-800 truncate max-w-[160px]">
                      {tokenHash.slice(0, 16)}…
                    </span>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                      title="Copy full token hash"
                    >
                      {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                  <span className="text-[11px] font-mono text-slate-500">Full Hash</span>
                </div>
              </div>

              {/* 6-Character Quick Verification PIN */}
              {shortCode && (
                <div className="w-full bg-white border-2 border-emerald-500/50 rounded-2xl p-4 shadow-sm flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 block">
                      Gate Entry PIN
                    </span>
                    <div className="text-2xl font-mono font-black text-slate-900 tracking-widest mt-0.5">
                      {shortCode}
                    </div>
                    <span className="text-[10px] text-slate-500 block">
                      Tell or show this 6-char PIN to staff
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyPin}
                    className="flex items-center gap-1.5 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0"
                  >
                    {copiedPin ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-emerald-700" />}
                    <span>{copiedPin ? 'Copied' : 'Copy PIN'}</span>
                  </button>
                </div>
              )}

              {/* Scanning instructions */}
              <div className="text-center space-y-1">
                <span className="text-xs font-extrabold uppercase tracking-widest text-slate-900 block">
                  READY FOR VERIFICATION
                </span>
                <p className="text-xs text-slate-600 font-medium">
                  Scan the QR code at the counter, or provide your 6-character PIN above
                </p>
              </div>

              {/* Meal Serving Date & Window */}
              <div className="w-full bg-white border border-slate-200 rounded-xl p-3.5 space-y-2 shadow-xs">
                {booking?.activeMealDate && (
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                      MEAL SERVING DATE
                    </span>
                    <span className="text-xs font-bold text-slate-900 font-mono">
                      {formatDisplayDate(booking.activeMealDate)}
                    </span>
                  </div>
                )}
                {booking?.mealStartAt && booking?.mealEndAt && (
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block font-mono">
                        SERVING WINDOW
                      </span>
                      <div className="text-sm font-extrabold text-slate-900 font-mono leading-none mt-0.5 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-emerald-600" />
                        {formatTimeDisplay(booking.mealStartAt)}
                      </div>
                    </div>
                    <div className="text-right border-l border-slate-100 pl-4">
                      <span className="text-[10px] text-slate-400 font-medium block">Until</span>
                      <span className="text-sm font-bold text-slate-800 font-mono">{formatTimeDisplay(booking.mealEndAt)}</span>
                    </div>
                  </div>
                )}
                {booking?.createdAt && (
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Booked On:</span>
                    <span className="font-semibold text-slate-700">{formatDisplayDateTime(booking.createdAt)}</span>
                  </div>
                )}
              </div>

              {/* Brightness toggle */}
              <button
                type="button"
                onClick={() => setIsBright(!isBright)}
                className={`w-full h-11 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  isBright
                    ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <Sun className="w-4 h-4" />
                <span>{isBright ? '☀ Brightness boosted' : '☀ Max brightness'}</span>
              </button>
            </div>
          )}

          {/* USED STATE */}
          {tokenStatus === 'used' && (
            <div className="p-8 bg-emerald-50/70 text-center space-y-4">
              <div className="w-14 h-14 bg-emerald-600 text-white rounded-full flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 block">
                  ENTRY APPROVED
                </span>
                <h3 className="text-lg font-extrabold text-slate-900">{mealLabel} pass accepted</h3>
                <p className="text-xs text-slate-600 max-w-xs mx-auto">
                  Your meal pass was validated at the mess counter. Single-use only.
                </p>
              </div>
              <div className="pt-3 border-t border-emerald-200/80">
                <Link href="/dashboard/student">
                  <Button variant="primary" size="md">Return to Dashboard</Button>
                </Link>
              </div>
            </div>
          )}

          {/* EXPIRED STATE */}
          {tokenStatus === 'expired' && (
            <div className="p-8 bg-red-50/70 text-center space-y-4">
              <div className="w-14 h-14 bg-red-600 text-white rounded-full flex items-center justify-center mx-auto shadow-sm">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-red-700 block">
                  PASS EXPIRED
                </span>
                <h3 className="text-lg font-extrabold text-slate-900">This meal pass is no longer valid</h3>
                <p className="text-xs text-slate-600 max-w-xs mx-auto">
                  The serving window for this meal has ended.
                </p>
              </div>
              <div className="pt-3 border-t border-red-200/80">
                <Link href="/dashboard/student/book">
                  <Button variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
                    Get a new meal pass
                  </Button>
                </Link>
              </div>
            </div>
          )}

          {/* No token hash yet (booking exists but QR not generated) */}
          {tokenStatus === 'unused' && !tokenHash && (
            <div className="p-8 bg-amber-50/70 text-center space-y-4">
              <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
              <h3 className="text-base font-bold text-slate-900">QR Code Not Available</h3>
              <p className="text-xs text-slate-500">
                Your booking is confirmed but the QR token hasn&apos;t been generated yet. Please try refreshing.
              </p>
              <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
                Refresh
              </Button>
            </div>
          )}
        </div>

        {/* Link to booking details */}
        {booking && (
          <div className="text-center">
            <Link
              href={`/dashboard/student/booking-details?mealBookingId=${booking.mealBookingId}`}
              className="text-xs text-blue-600 hover:underline font-medium"
            >
              View full booking details →
            </Link>
          </div>
        )}
      </div>
    </StudentShell>
  );
}
