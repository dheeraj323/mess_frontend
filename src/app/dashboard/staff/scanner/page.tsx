'use client';

import React, { useState } from 'react';
import { StaffShell } from '@/components/shells/StaffShell';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import {
  QrCode,
  Zap,
  ZapOff,
  CheckCircle2,
  XCircle,
  Loader2,
  ShieldCheck,
  WifiOff,
  KeyRound,
} from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export type CameraState =
  | 'ready'
  | 'verifying'
  | 'network_error';

export type InvalidReason =
  | 'already_used'
  | 'expired'
  | 'wrong_date'
  | 'payment_unsuccessful'
  | 'invalid_token';

interface VerifiedStudent {
  userId: number;
  name: string | null;
  rollNumber: string | null;
  phoneNumber: string | null;
}

interface VerifiedBooking {
  mealBookingId: number;
  bookingRef: string;
  mealType: string | null;
  mealStartAt: string | null;
  mealEndAt: string | null;
  activeMealDate: string;
}

export default function StaffScannerPage() {
  const [cameraState, setCameraState] = useState<CameraState>('ready');
  const [flashlightOn, setFlashlightOn] = useState(false);
  const [manualCode, setManualCode] = useState('');

  // Result modal state
  const [resultModalOpen, setResultModalOpen] = useState(false);
  const [scanResultType, setScanResultType] = useState<'valid' | 'invalid'>('valid');
  const [invalidReason, setInvalidReason] = useState<InvalidReason>('invalid_token');
  const [verifiedStudent, setVerifiedStudent] = useState<VerifiedStudent | null>(null);
  const [verifiedBooking, setVerifiedBooking] = useState<VerifiedBooking | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const invalidDetails: Record<
    InvalidReason,
    { title: string; explanation: string; tag: string }
  > = {
    already_used: {
      title: 'Pass Already Consumed',
      explanation: 'This single-use meal pass was already validated today.',
      tag: 'ALREADY USED',
    },
    expired: {
      title: 'Meal Session Expired',
      explanation: 'The meal serving window has ended. This pass is no longer valid.',
      tag: 'EXPIRED',
    },
    wrong_date: {
      title: 'Pass Date Mismatch',
      explanation: 'This pass is booked for a different date and cannot be used today.',
      tag: 'WRONG DATE',
    },
    payment_unsuccessful: {
      title: 'Payment Pending / Failed',
      explanation: 'The student\'s transaction is marked as Pending or Failed in Mess Database.',
      tag: 'UNPAID',
    },
    invalid_token: {
      title: 'Invalid QR Signature',
      explanation: 'QR Code could not be verified. The token does not exist in the system.',
      tag: 'INVALID SIGNATURE',
    },
  };

  const handleManualVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const tokenHash = manualCode.trim();
    if (!tokenHash) return;
    await verifyToken(tokenHash);
  };

  const verifyToken = async (tokenHash: string) => {
    setCameraState('verifying');
    setVerifyError(null);
    setVerifiedStudent(null);
    setVerifiedBooking(null);

    try {
      const res = await fetch(`${API_URL}/user/meal-bookings/verify-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tokenHash }),
      });

      const data = await res.json();
      setCameraState('ready');

      if (!res.ok || !data.success) {
        setVerifyError(data.message || 'Verification failed');
        setScanResultType('invalid');
        setInvalidReason('invalid_token');
        setResultModalOpen(true);
        return;
      }

      if (data.valid) {
        setScanResultType('valid');
        setVerifiedStudent(data.student || null);
        setVerifiedBooking(data.booking || null);
      } else {
        setScanResultType('invalid');
        const reason = (data.reason as InvalidReason) || 'invalid_token';
        setInvalidReason(reason);
      }

      setResultModalOpen(true);
    } catch (err: any) {
      setCameraState('network_error');
      setVerifyError(err.message || 'Network error');
    }
  };

  const formatMealLabel = (booking: VerifiedBooking | null) => {
    if (!booking) return 'Meal';
    const type = booking.mealType || 'Meal';
    return type.charAt(0).toUpperCase() + type.slice(1).toLowerCase();
  };

  return (
    <StaffShell title="Gate Terminal A" subtitle="Visvesvaraya Mess · Gate 1 Entry">
      <div className="space-y-6 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {/* Left Column: Viewfinder area */}
          <div className="bg-white text-slate-900 p-5 border border-slate-200 shadow-sm rounded-xl text-center space-y-4">
            {/* Viewfinder Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${cameraState === 'verifying' ? 'bg-amber-400 animate-pulse' : cameraState === 'network_error' ? 'bg-red-500' : 'bg-emerald-500'}`} />
                <span className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                  {cameraState === 'ready' && 'MANUAL ENTRY READY'}
                  {cameraState === 'verifying' && 'VERIFYING TOKEN...'}
                  {cameraState === 'network_error' && 'CONNECTION ERROR'}
                </span>
              </div>
              <button
                onClick={() => setFlashlightOn(!flashlightOn)}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  flashlightOn ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                }`}
                title="Toggle Torch"
              >
                {flashlightOn ? <Zap className="w-4 h-4" /> : <ZapOff className="w-4 h-4" />}
              </button>
            </div>

            {/* Viewport Frame */}
            <div className="relative w-56 h-56 sm:w-64 sm:h-64 mx-auto border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center bg-slate-50 overflow-hidden">
              {flashlightOn && <div className="absolute inset-0 bg-yellow-400/20 pointer-events-none" />}

              {cameraState === 'ready' && (
                <div className="text-center space-y-3">
                  <QrCode className="w-16 h-16 text-slate-400 mx-auto" />
                  <p className="text-xs text-slate-500 font-medium px-4">
                    Enter the token hash from the student&apos;s QR pass below
                  </p>
                </div>
              )}

              {cameraState === 'verifying' && (
                <div className="space-y-2 text-center">
                  <Loader2 className="w-8 h-8 text-emerald-600 animate-spin mx-auto" />
                  <p className="text-xs font-bold text-slate-900">Verifying Token...</p>
                  <p className="text-[11px] text-slate-500">Checking campus database</p>
                </div>
              )}

              {cameraState === 'network_error' && (
                <div className="space-y-2 text-center p-4">
                  <WifiOff className="w-8 h-8 text-red-500 mx-auto" />
                  <p className="text-xs font-bold text-slate-900">Gateway Timeout</p>
                  <Button size="sm" variant="danger" onClick={() => setCameraState('ready')}>
                    Retry
                  </Button>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
              <span>Turnstile: Station A</span>
              <span className="font-mono text-emerald-700 font-semibold">Gate Terminal</span>
            </div>
          </div>

          {/* Right Column: Manual Code Input */}
          <div className="space-y-4">
            <div className="p-4 bg-white border border-slate-200 shadow-sm rounded-xl space-y-2.5 text-left">
              <div className="flex items-center gap-2 text-slate-900">
                <KeyRound className="w-4 h-4 text-slate-500" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Manual Token Verification
                </h4>
              </div>
              <p className="text-[11px] text-slate-500">
                Enter the full token hash from the student&apos;s QR page or ask them to copy it.
              </p>
              <form onSubmit={handleManualVerify} className="flex gap-2">
                <Input
                  placeholder="Paste token hash here..."
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  className="font-mono text-xs bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-emerald-500"
                />
                <Button
                  type="submit"
                  variant="secondary"
                  size="md"
                  disabled={cameraState === 'verifying' || !manualCode.trim()}
                >
                  {cameraState === 'verifying' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    'Verify'
                  )}
                </Button>
              </form>
              {verifyError && (
                <p className="text-xs text-red-600 font-medium">{verifyError}</p>
              )}
            </div>

            {/* Info box */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-left">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  How to Verify
                </h4>
              </div>
              <ol className="text-[11px] text-slate-600 space-y-1 list-decimal list-inside">
                <li>Ask the student to open their <strong>QR Pass</strong> page</li>
                <li>Have them tap the <strong>copy</strong> button on their token</li>
                <li>Paste the token hash in the field above and tap <strong>Verify</strong></li>
                <li>Green result = admit. Red result = deny entry.</li>
              </ol>
            </div>
          </div>
        </div>
      </div>

      {/* RESULT MODAL */}
      <Modal isOpen={resultModalOpen} onClose={() => setResultModalOpen(false)} maxWidth="md">
        {scanResultType === 'valid' ? (
          /* VALID — ACCESS GRANTED */
          <div className="text-center space-y-4 py-2">
            <div className="w-14 h-14 bg-emerald-600 text-white rounded-full flex items-center justify-center mx-auto shadow-xs">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <span className="px-3 py-0.5 bg-emerald-50 text-emerald-800 font-bold text-xs rounded-md uppercase border border-emerald-200 inline-block">
                PASS VALIDATED · ADMISSION GRANTED
              </span>
              <h2 className="text-xl font-bold text-slate-900 pt-1">Entry Permitted</h2>
              <p className="text-xs text-slate-500">Verified at Station A Gate Turnstile</p>
            </div>

            {/* Student & booking info */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3 text-left">
              {verifiedStudent && (
                <div className="pb-3 border-b border-slate-200">
                  <h3 className="text-sm font-bold text-slate-900">{verifiedStudent.name || 'Student'}</h3>
                  <p className="text-xs font-mono text-blue-600">{verifiedStudent.rollNumber || '—'}</p>
                  {verifiedStudent.phoneNumber && (
                    <p className="text-[11px] text-slate-500">{verifiedStudent.phoneNumber}</p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Meal Session</span>
                  <span className="font-semibold text-slate-900">{formatMealLabel(verifiedBooking)}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Booking Ref</span>
                  <span className="font-mono font-semibold text-blue-600">{verifiedBooking?.bookingRef || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Meal Date</span>
                  <span className="font-semibold text-slate-900">{verifiedBooking?.activeMealDate || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Status</span>
                  <span className="font-semibold text-emerald-700">Validated ✓</span>
                </div>
              </div>
            </div>

            <Button
              fullWidth
              variant="secondary"
              size="md"
              leftIcon={<QrCode className="w-4 h-4" />}
              onClick={() => { setResultModalOpen(false); setManualCode(''); }}
            >
              Scan Next Student
            </Button>
          </div>
        ) : (
          /* INVALID — ACCESS DENIED */
          <div className="text-center space-y-4 py-2">
            <div className="w-14 h-14 bg-red-600 text-white rounded-full flex items-center justify-center mx-auto shadow-xs">
              <XCircle className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <span className="px-3 py-0.5 bg-red-50 text-red-800 font-bold text-xs rounded-md uppercase border border-red-200 inline-block">
                ACCESS DENIED · DO NOT ADMIT
              </span>
              <h2 className="text-xl font-bold text-slate-900 pt-1">
                {invalidDetails[invalidReason].title}
              </h2>
              <p className="text-xs text-red-600">
                {invalidDetails[invalidReason].explanation}
              </p>
            </div>

            <div className="p-4 bg-red-50/50 border border-red-200 rounded-lg space-y-2 text-left text-xs">
              <div className="flex justify-between text-red-950 font-bold pb-2 border-b border-red-200">
                <span>Denial Category:</span>
                <span className="font-mono">{invalidDetails[invalidReason].tag}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Turnstile Action:</span>
                <span className="font-bold text-red-600">Turn Away at Gate</span>
              </div>
            </div>

            <Button
              fullWidth
              variant="danger"
              size="md"
              leftIcon={<QrCode className="w-4 h-4" />}
              onClick={() => { setResultModalOpen(false); setManualCode(''); }}
            >
              Scan Next Pass
            </Button>
          </div>
        )}
      </Modal>
    </StaffShell>
  );
}
