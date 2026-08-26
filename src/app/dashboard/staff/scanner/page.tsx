'use client';

import React, { useState } from 'react';
import { StaffShell } from '@/components/shells/StaffShell';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Avatar } from '@/components/ui/Avatar';
import { currentStudent } from '@/data/mockData';
import {
  QrCode,
  Zap,
  ZapOff,
  CheckCircle2,
  XCircle,
  Loader2,
  ShieldCheck,
  CameraOff,
  WifiOff,
  KeyRound,
} from 'lucide-react';

export type CameraState =
  | 'loading'
  | 'ready'
  | 'permission_denied'
  | 'qr_detected'
  | 'verifying'
  | 'network_error';

export type InvalidReason =
  | 'already_used'
  | 'expired'
  | 'wrong_date'
  | 'wrong_meal'
  | 'payment_unsuccessful'
  | 'booking_cancelled'
  | 'invalid_token';

export default function StaffScannerPage() {
  const [cameraState, setCameraState] = useState<CameraState>('ready');
  const [flashlightOn, setFlashlightOn] = useState(false);
  const [manualCode, setManualCode] = useState('');

  // Result Modal State
  const [resultModalOpen, setResultModalOpen] = useState(false);
  const [scanResultType, setScanResultType] = useState<'valid' | 'invalid'>('valid');
  const [invalidReason, setInvalidReason] = useState<InvalidReason>('already_used');

  const triggerMockScan = (type: 'valid' | 'invalid', reason?: InvalidReason) => {
    setCameraState('qr_detected');
    setTimeout(() => {
      setCameraState('verifying');
      setTimeout(() => {
        setScanResultType(type);
        if (reason) setInvalidReason(reason);
        setResultModalOpen(true);
        setCameraState('ready');
      }, 400);
    }, 300);
  };

  const handleManualVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    triggerMockScan('valid');
  };

  const invalidDetails: Record<
    InvalidReason,
    { title: string; subtitle: string; explanation: string; tag: string }
  > = {
    already_used: {
      title: 'Pass Already Consumed',
      subtitle: 'Duplicate Entry Attempt',
      explanation: 'This single-use meal pass was already validated today at 08:14 AM on Station A.',
      tag: 'ALREADY USED',
    },
    expired: {
      title: 'Meal Session Expired',
      subtitle: 'Session Time Passed',
      explanation: 'Breakfast session ended at 09:30 AM. Pass is no longer valid for entry.',
      tag: 'EXPIRED',
    },
    wrong_date: {
      title: 'Pass Date Mismatch',
      subtitle: 'Advance Booking',
      explanation: 'This pass is booked for tomorrow (26 Aug 2026). Cannot be used today.',
      tag: 'WRONG DATE',
    },
    wrong_meal: {
      title: 'Meal Session Mismatch',
      subtitle: 'Incorrect Meal Session',
      explanation: 'Pass is issued for Dinner. Current active mess session is Lunch.',
      tag: 'WRONG MEAL',
    },
    payment_unsuccessful: {
      title: 'Payment Pending / Failed',
      subtitle: 'Unpaid Booking',
      explanation: 'Student transaction is marked as Pending or Failed in Mess Database.',
      tag: 'UNPAID',
    },
    booking_cancelled: {
      title: 'Booking Cancelled',
      subtitle: 'Cancelled Pass',
      explanation: 'Student cancelled this booking prior to session cut-off. Refunded.',
      tag: 'CANCELLED',
    },
    invalid_token: {
      title: 'Invalid QR Signature',
      subtitle: 'Corrupted / Fake Pass',
      explanation: 'QR Code signature could not be verified by campus cryptography server.',
      tag: 'INVALID SIGNATURE',
    },
  };

  return (
    <StaffShell title="Gate Terminal A" subtitle="Visvesvaraya Mess · Gate 1 Entry">
      <div className="space-y-6 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {/* Left Column: Camera Viewport */}
          <div className="bg-white text-slate-900 p-5 border border-slate-200 shadow-sm rounded-xl text-center space-y-4">
            {/* Viewfinder Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                <span className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                  {cameraState === 'ready' && 'CAMERA SCANNER ACTIVE'}
                  {cameraState === 'loading' && 'INITIALIZING...'}
                  {cameraState === 'permission_denied' && 'ACCESS BLOCKED'}
                  {cameraState === 'qr_detected' && 'QR CODE DETECTED'}
                  {cameraState === 'verifying' && 'VERIFYING SIGNATURE...'}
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

              {cameraState === 'loading' && (
                <div className="space-y-2 text-center">
                  <Loader2 className="w-6 h-6 text-emerald-600 animate-spin mx-auto" />
                  <p className="text-xs text-slate-500">Connecting sensor...</p>
                </div>
              )}

              {cameraState === 'ready' && (
                <div className="text-center space-y-3">
                  <QrCode className="w-16 h-16 text-slate-400 mx-auto" />
                  <p className="text-xs text-slate-500 font-medium">
                    Align student QR pass inside frame
                  </p>
                </div>
              )}

              {cameraState === 'permission_denied' && (
                <div className="space-y-2 text-center p-4">
                  <CameraOff className="w-8 h-8 text-red-500 mx-auto" />
                  <p className="text-xs font-bold text-slate-900">Camera Access Denied</p>
                  <p className="text-[11px] text-slate-500">Allow camera permission in browser.</p>
                </div>
              )}

              {cameraState === 'qr_detected' && (
                <div className="space-y-2 text-center">
                  <ShieldCheck className="w-10 h-10 text-emerald-600 mx-auto" />
                  <p className="text-xs font-bold text-emerald-600">QR Code Detected</p>
                </div>
              )}

              {cameraState === 'verifying' && (
                <div className="space-y-2 text-center">
                  <Loader2 className="w-8 h-8 text-emerald-600 animate-spin mx-auto" />
                  <p className="text-xs font-bold text-slate-900">Verifying Token...</p>
                </div>
              )}

              {cameraState === 'network_error' && (
                <div className="space-y-2 text-center p-4">
                  <WifiOff className="w-8 h-8 text-red-500 mx-auto" />
                  <p className="text-xs font-bold text-slate-900">Gateway Timeout</p>
                  <Button size="sm" variant="danger" onClick={() => setCameraState('ready')}>
                    Retry Link
                  </Button>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
              <span>Turnstile: Station A</span>
              <span className="font-mono text-emerald-700 font-semibold">120 scans/hr</span>
            </div>
          </div>

          {/* Right Column: Manual Lookup & Simulation Controls */}
          <div className="space-y-4">
            {/* Manual Code Input */}
            <div className="p-4 bg-white border border-slate-200 shadow-sm rounded-xl space-y-2.5 text-left">
              <div className="flex items-center gap-2 text-slate-900">
                <KeyRound className="w-4 h-4 text-slate-500" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Manual Code Lookup
                </h4>
              </div>
              <form onSubmit={handleManualVerify} className="flex gap-2">
                <Input
                  placeholder="Enter Code (e.g. QR-LUNCH-882194)"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  className="font-mono text-xs uppercase bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-emerald-500"
                />
                <Button type="submit" variant="secondary" size="md">
                  Verify
                </Button>
              </form>
            </div>

            {/* Test Triggers */}
            <div className="p-4 bg-white border border-slate-200 shadow-sm rounded-xl space-y-3 text-left">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Gate Simulation Triggers
                </h4>
                <Badge variant="outline" size="sm">
                  Test Mode
                </Badge>
              </div>

              <div className="space-y-2.5">
                <Button
                  fullWidth
                  variant="secondary"
                  size="md"
                  leftIcon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                  onClick={() => triggerMockScan('valid')}
                >
                  Simulate VALID Pass (Admit Student)
                </Button>

                <div className="pt-2 border-t border-slate-100">
                  <span className="text-[11px] font-semibold text-red-600 block mb-2">
                    Simulate DENIED Reasons:
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        'already_used',
                        'expired',
                        'wrong_date',
                        'wrong_meal',
                        'payment_unsuccessful',
                        'booking_cancelled',
                        'invalid_token',
                      ] as InvalidReason[]
                    ).map((r) => (
                      <button
                        key={r}
                        onClick={() => triggerMockScan('invalid', r)}
                        className="p-2 text-left bg-slate-50 border border-slate-200 hover:border-red-300 hover:bg-red-50 rounded-lg text-xs font-semibold text-red-600 transition-colors capitalize cursor-pointer"
                      >
                        {r.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RESULT MODAL (VALID / INVALID) */}
      <Modal
        isOpen={resultModalOpen}
        onClose={() => setResultModalOpen(false)}
        maxWidth="md"
      >
        {scanResultType === 'valid' ? (
          /* VALID RESULT VIEW (ACCESS GRANTED) */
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

            {/* Student Details Card */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3 text-left">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
                <Avatar
                  src={currentStudent.avatarUrl}
                  name={currentStudent.name}
                  size="md"
                  status="active"
                />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{currentStudent.name}</h3>
                  <p className="text-xs font-mono text-blue-600">{currentStudent.rollNumber}</p>
                  <p className="text-[11px] text-slate-500">{currentStudent.hostel} · Room {currentStudent.roomNumber}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Meal Session</span>
                  <span className="font-semibold text-slate-900">Lunch Deluxe Thali</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Token Code</span>
                  <span className="font-mono font-semibold text-blue-600">QR-LUNCH-882194</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Payment</span>
                  <span className="font-semibold text-emerald-700">Monthly Pass (Paid)</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Status</span>
                  <span className="font-semibold text-emerald-700">Validated</span>
                </div>
              </div>
            </div>

            <Button
              fullWidth
              variant="secondary"
              size="md"
              leftIcon={<QrCode className="w-4 h-4" />}
              onClick={() => setResultModalOpen(false)}
            >
              Scan Next Student
            </Button>
          </div>
        ) : (
          /* INVALID RESULT VIEW (ACCESS DENIED) */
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
                Reason: {invalidDetails[invalidReason].explanation}
              </p>
            </div>

            {/* Details Box */}
            <div className="p-4 bg-red-50/50 border border-red-200 rounded-lg space-y-2 text-left text-xs">
              <div className="flex justify-between text-red-950 font-bold pb-2 border-b border-red-200">
                <span>Denial Category:</span>
                <span className="font-mono">{invalidDetails[invalidReason].tag}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Student Roll:</span>
                <span className="font-bold text-slate-900 font-mono">2024CS1042</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Turnstile Action:</span>
                <span className="font-bold text-red-600">Turn Away at Turnstile</span>
              </div>
            </div>

            <Button
              fullWidth
              variant="danger"
              size="md"
              leftIcon={<QrCode className="w-4 h-4" />}
              onClick={() => setResultModalOpen(false)}
            >
              Scan Next Pass
            </Button>
          </div>
        )}
      </Modal>
    </StaffShell>
  );
}


