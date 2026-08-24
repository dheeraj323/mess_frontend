'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
  const router = useRouter();

  // State Management
  const [cameraState, setCameraState] = useState<CameraState>('ready');
  const [flashlightOn, setFlashlightOn] = useState(false);
  const [manualCode, setManualCode] = useState('');

  // Result Modal State
  const [resultModalOpen, setResultModalOpen] = useState(false);
  const [scanResultType, setScanResultType] = useState<'valid' | 'invalid'>('valid');
  const [invalidReason, setInvalidReason] = useState<InvalidReason>('already_used');

  // Trigger Mock Scan Flow
  const triggerMockScan = (type: 'valid' | 'invalid', reason?: InvalidReason) => {
    setCameraState('qr_detected');
    setTimeout(() => {
      setCameraState('verifying');
      setTimeout(() => {
        setScanResultType(type);
        if (reason) setInvalidReason(reason);
        setResultModalOpen(true);
        setCameraState('ready');
      }, 500);
    }, 400);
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
    <StaffShell title="Live QR Scanner Terminal">
      <div className="space-y-6 pb-8">
        {/* Responsive Grid Layout (1 column on mobile, 2 columns on Tablet/Desktop md:) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {/* Left Column: Camera Viewport Container */}
          <Card className="relative overflow-hidden bg-[#0b1c30] text-white p-4 sm:p-5 border-2 border-[#006c49] shadow-floating text-center">
            {/* Viewfinder Header Controls */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-[#6cf8bb] rounded-full animate-ping" />
                <span className="text-xs font-bold tracking-wider text-white uppercase">
                  {cameraState === 'ready' && 'CAMERA ONLINE'}
                  {cameraState === 'loading' && 'HARDWARE INITIALIZING'}
                  {cameraState === 'permission_denied' && 'ACCESS BLOCKED'}
                  {cameraState === 'qr_detected' && 'QR DETECTED'}
                  {cameraState === 'verifying' && 'VERIFYING PASS...'}
                  {cameraState === 'network_error' && 'CONNECTION ERROR'}
                </span>
              </div>
              <button
                onClick={() => setFlashlightOn(!flashlightOn)}
                className={`p-2 rounded-xl transition-all ${
                  flashlightOn ? 'bg-[#6cf8bb] text-[#0b1c30] shadow' : 'bg-white/10 text-white hover:bg-white/20'
                }`}
                title="Toggle Flashlight"
              >
                {flashlightOn ? <Zap className="w-4 h-4" /> : <ZapOff className="w-4 h-4" />}
              </button>
            </div>

            {/* Camera Frame Viewport */}
            <div className="relative w-56 h-56 sm:w-64 sm:h-64 mx-auto border-2 border-dashed border-[#6cf8bb] rounded-2xl flex flex-col items-center justify-center bg-black/50 overflow-hidden my-2">
              {/* Flashlight Overlay */}
              {flashlightOn && <div className="absolute inset-0 bg-yellow-100/20 pointer-events-none" />}

              {/* State 1: Loading */}
              {cameraState === 'loading' && (
                <div className="space-y-2 text-center">
                  <Loader2 className="w-8 h-8 text-[#6cf8bb] animate-spin mx-auto" />
                  <p className="text-xs text-[#c7c4d8]">Initializing camera hardware...</p>
                </div>
              )}

              {/* State 2: Ready */}
              {cameraState === 'ready' && (
                <>
                  <div className="absolute inset-x-0 h-1 bg-[#6cf8bb] shadow-[0_0_15px_#6cf8bb] animate-pulse top-1/2 transform -translate-y-1/2" />
                  <QrCode className="w-20 h-20 text-white/20" />
                  <p className="text-xs text-[#c7c4d8] font-semibold mt-3">Position Student QR inside box</p>
                </>
              )}

              {/* State 3: Permission Denied */}
              {cameraState === 'permission_denied' && (
                <div className="space-y-2 text-center p-4">
                  <CameraOff className="w-10 h-10 text-[#ba1a1a] mx-auto" />
                  <p className="text-xs font-bold text-white">Camera Access Denied</p>
                  <p className="text-[11px] text-[#c7c4d8]">Allow browser camera permissions in settings.</p>
                </div>
              )}

              {/* State 4: QR Detected */}
              {cameraState === 'qr_detected' && (
                <div className="space-y-2 text-center animate-pulse">
                  <ShieldCheck className="w-12 h-12 text-[#6cf8bb] mx-auto" />
                  <p className="text-xs font-bold text-[#6cf8bb]">QR Code Targeted!</p>
                </div>
              )}

              {/* State 5: Verifying */}
              {cameraState === 'verifying' && (
                <div className="space-y-2 text-center">
                  <Loader2 className="w-10 h-10 text-[#6cf8bb] animate-spin mx-auto" />
                  <p className="text-xs font-bold text-white">Authenticating Pass...</p>
                </div>
              )}

              {/* State 6: Network Error */}
              {cameraState === 'network_error' && (
                <div className="space-y-2 text-center p-4">
                  <WifiOff className="w-10 h-10 text-[#ba1a1a] mx-auto" />
                  <p className="text-xs font-bold text-white">Gateway Timeout</p>
                  <Button size="sm" variant="danger" onClick={() => setCameraState('ready')}>
                    Retry Connection
                  </Button>
                </div>
              )}
            </div>

            <p className="text-xs text-[#c7c4d8] pt-1">
              Station: Main Mess Hall • Station A (Live)
            </p>
          </Card>

          {/* Right Column: Controls, Manual Entry & Simulation Triggers */}
          <div className="space-y-4">
            {/* Camera State Preview Controls */}
            <div className="p-3 bg-[#eff4ff] border border-[#c7c4d8]/60 rounded-xl space-y-1.5 text-left">
              <span className="text-[11px] font-extrabold uppercase text-[#464555] block">
                Camera Hardware States Switcher:
              </span>
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    'ready',
                    'loading',
                    'permission_denied',
                    'qr_detected',
                    'verifying',
                    'network_error',
                  ] as CameraState[]
                ).map((st) => (
                  <button
                    key={st}
                    onClick={() => setCameraState(st)}
                    className={`px-2.5 py-1 text-[11px] font-bold rounded-lg capitalize transition-all ${
                      cameraState === st ? 'bg-[#006c49] text-white shadow-sm' : 'bg-white text-[#0b1c30] hover:bg-[#eff4ff]'
                    }`}
                  >
                    {st.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Manual Token Entry Card */}
            <Card className="p-4 space-y-2 text-left">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#4f46e5]" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#464555]">
                  Manual Token Entry
                </h4>
              </div>
              <form onSubmit={handleManualVerify} className="flex gap-2">
                <Input
                  placeholder="e.g. QR-LUNCH-882194"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  className="font-mono text-xs uppercase"
                />
                <Button type="submit" variant="secondary" size="md">
                  Verify
                </Button>
              </form>
            </Card>

            {/* Interactive Mock Verification Triggers */}
            <Card className="p-4 space-y-3 bg-[#f8f9ff] border border-[#e2e8f0] text-left">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#464555]">
                  Instant Mock Verification Triggers
                </h4>
                <Badge variant="primary" size="sm">
                  Frontend Simulation
                </Badge>
              </div>

              <div className="space-y-2">
                {/* Valid Trigger */}
                <Button
                  fullWidth
                  variant="secondary"
                  size="md"
                  leftIcon={<CheckCircle2 className="w-4 h-4" />}
                  onClick={() => triggerMockScan('valid')}
                >
                  Simulate VALID Scan (MEAL ALLOWED)
                </Button>

                {/* Invalid Triggers Grid */}
                <div className="pt-2 border-t border-[#e2e8f0]">
                  <span className="text-[11px] font-bold text-[#ba1a1a] block mb-2">
                    Simulate DENIED Reasons (MEAL DENIED):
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
                        className="p-2 text-left bg-white border border-[#ba1a1a]/30 hover:bg-[#ffdad6]/40 rounded-lg text-xs font-bold text-[#93000a] transition-all capitalize"
                      >
                        🚫 {r.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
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
          /* VALID RESULT VIEW (MEAL ALLOWED) */
          <div className="text-center space-y-4 py-2">
            <div className="w-20 h-20 bg-[#006c49] text-white rounded-full flex items-center justify-center mx-auto shadow-lg animate-bounce">
              <CheckCircle2 className="w-12 h-12" />
            </div>

            <div className="space-y-1">
              <span className="px-4 py-1.5 bg-[#6cf8bb]/30 text-[#006c49] font-black text-base rounded-full tracking-wider uppercase border border-[#006c49]/30 block w-fit mx-auto shadow-sm">
                MEAL ALLOWED
              </span>
              <h2 className="text-2xl font-black text-[#006c49] pt-1">Pass Validated!</h2>
              <p className="text-xs text-[#00714d]">Entry permitted for Lunch session</p>
            </div>

            {/* Student & Pass Summary Card */}
            <div className="p-4 bg-[#f8f9ff] border border-[#006c49]/30 rounded-xl space-y-3 text-left">
              <div className="flex items-center gap-3 pb-3 border-b border-[#e2e8f0]">
                <Avatar
                  src={currentStudent.avatarUrl}
                  name={currentStudent.name}
                  size="lg"
                  status="active"
                />
                <div>
                  <h3 className="text-base font-extrabold text-[#0b1c30]">{currentStudent.name}</h3>
                  <p className="text-xs font-bold font-mono text-[#3525cd]">{currentStudent.rollNumber}</p>
                  <p className="text-[11px] text-[#777587]">{currentStudent.hostel} • Room {currentStudent.roomNumber}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[#777587] block text-[10px]">Meal Session</span>
                  <span className="font-bold text-[#0b1c30]">Lunch Deluxe Thali</span>
                </div>
                <div>
                  <span className="text-[#777587] block text-[10px]">Token Code</span>
                  <span className="font-mono font-bold text-[#3525cd]">QR-LUNCH-882194</span>
                </div>
                <div>
                  <span className="text-[#777587] block text-[10px]">Payment Status</span>
                  <span className="font-bold text-[#006c49]">Paid Online</span>
                </div>
                <div>
                  <span className="text-[#777587] block text-[10px]">Token Status</span>
                  <span className="font-bold text-[#006c49]">Active Pass</span>
                </div>
              </div>
            </div>

            <Button
              fullWidth
              variant="secondary"
              size="lg"
              leftIcon={<QrCode className="w-5 h-5" />}
              onClick={() => setResultModalOpen(false)}
            >
              Scan Next Student
            </Button>
          </div>
        ) : (
          /* INVALID RESULT VIEW (MEAL DENIED) */
          <div className="text-center space-y-4 py-2">
            <div className="w-20 h-20 bg-[#ba1a1a] text-white rounded-full flex items-center justify-center mx-auto shadow-lg animate-shake">
              <XCircle className="w-12 h-12" />
            </div>

            <div className="space-y-1">
              <span className="px-4 py-1.5 bg-[#ffdad6] text-[#ba1a1a] font-black text-base rounded-full tracking-wider uppercase border border-[#ba1a1a]/40 block w-fit mx-auto shadow-sm">
                MEAL DENIED
              </span>
              <h2 className="text-2xl font-black text-[#93000a] pt-1">
                {invalidDetails[invalidReason].title}
              </h2>
              <p className="text-xs font-bold text-[#ba1a1a]">
                Reason: {invalidDetails[invalidReason].explanation}
              </p>
            </div>

            {/* Explanation Details Box */}
            <div className="p-4 bg-[#ffdad6]/30 border border-[#ba1a1a]/30 rounded-xl space-y-2 text-left text-xs">
              <div className="flex justify-between text-[#93000a] font-bold pb-2 border-b border-[#ba1a1a]/20">
                <span>Denial Category:</span>
                <span className="font-mono">{invalidDetails[invalidReason].tag}</span>
              </div>
              <div className="flex justify-between text-[#464555]">
                <span>Student ID:</span>
                <span className="font-bold text-[#0b1c30]">2024CS1042</span>
              </div>
              <div className="flex justify-between text-[#464555]">
                <span>Station Action:</span>
                <span className="font-bold text-[#ba1a1a]">Do Not Admit to Mess Hall</span>
              </div>
            </div>

            <Button
              fullWidth
              variant="danger"
              size="lg"
              leftIcon={<QrCode className="w-5 h-5" />}
              onClick={() => setResultModalOpen(false)}
            >
              Scan Another Token
            </Button>
          </div>
        )}
      </Modal>
    </StaffShell>
  );
}
