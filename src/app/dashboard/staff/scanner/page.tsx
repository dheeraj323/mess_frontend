'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { StaffShell } from '@/components/shells/StaffShell';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { useUserStore } from '@/store/useUserStore';
import { formatDisplayDate, formatTimeDisplay } from '@/lib/mealService';
import {
  QrCode,
  Camera,
  CameraOff,
  Zap,
  ZapOff,
  XCircle,
  Loader2,
  WifiOff,
  SwitchCamera,
  Hash,
  ChevronRight,
  ShieldAlert,
  BadgeCheck,
  History,
  ArrowRight,
} from 'lucide-react';

const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/$/, '');

type MobileTab = 'camera' | 'manual';
type CameraState = 'idle' | 'requesting' | 'active' | 'denied' | 'verifying' | 'network_error';
type InvalidReason = 'already_used' | 'expired' | 'wrong_date' | 'payment_unsuccessful' | 'invalid_token';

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

interface RecentScanEntry {
  id: string;
  valid: boolean;
  label: string;
  sublabel: string;
  time: string;
}

const INVALID_COPY: Record<InvalidReason, { title: string; desc: string; tag: string }> = {
  already_used: {
    title: 'Pass Already Used',
    desc: 'This single-use pass was already consumed earlier today.',
    tag: 'ALREADY USED',
  },
  expired: {
    title: 'Session Expired',
    desc: 'The meal window has closed. This pass can no longer be accepted.',
    tag: 'EXPIRED',
  },
  wrong_date: {
    title: 'Wrong Date',
    desc: 'This pass is booked for a different date.',
    tag: 'DATE MISMATCH',
  },
  payment_unsuccessful: {
    title: 'Payment Not Confirmed',
    desc: 'Transaction is pending or failed. Student must complete payment.',
    tag: 'UNPAID',
  },
  invalid_token: {
    title: 'Unrecognised Pass',
    desc: 'Token or PIN not found in the system.',
    tag: 'INVALID',
  },
};

export default function StaffScannerPage() {
  const storeUser = useUserStore((state) => state.user);

  const [mobileTab, setMobileTab] = useState<MobileTab>('camera');
  const [cameraState, setCameraState] = useState<CameraState>('idle');
  const [flashOn, setFlashOn] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [manualCode, setManualCode] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [resultType, setResultType] = useState<'valid' | 'invalid'>('valid');
  const [invalidReason, setInvalidReason] = useState<InvalidReason>('invalid_token');
  const [serverErrorDesc, setServerErrorDesc] = useState<string | null>(null);
  const [student, setStudent] = useState<VerifiedStudent | null>(null);
  const [booking, setBooking] = useState<VerifiedBooking | null>(null);
  const [netError, setNetError] = useState<string | null>(null);
  const [recentScans, setRecentScans] = useState<RecentScanEntry[]>([]);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef('');
  const verifyingRef = useRef(false);
  const scannerActiveRef = useRef(false);
  const modalOpenRef = useRef(false);
  const scanFrameRef = useRef<() => Promise<void>>(async () => {});

  useEffect(() => {
    modalOpenRef.current = modalOpen;
  }, [modalOpen]);

  const recordRecentScan = useCallback((entry: RecentScanEntry) => {
    setRecentScans((prev) => [entry, ...prev].slice(0, 5));
  }, []);

  const verifyToken = useCallback(
    async (hash: string) => {
      if (verifyingRef.current) return;
      verifyingRef.current = true;
      setCameraState('verifying');
      setNetError(null);
      setServerErrorDesc(null);
      setStudent(null);
      setBooking(null);

      try {
        const res = await fetch(`${API_URL}/user/meal-bookings/verify-token`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tokenHash: hash }),
        });
        const data = await res.json();

        setCameraState(scannerActiveRef.current ? 'active' : 'idle');

        const timeLabel = new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        });

        if (!res.ok || !data.success) {
          const msg = data.message || 'Verification failed';
          setResultType('invalid');
          setInvalidReason('invalid_token');
          setServerErrorDesc(msg);
          setModalOpen(true);
          recordRecentScan({
            id: `${Date.now()}`,
            valid: false,
            label: hash.slice(0, 8).toUpperCase(),
            sublabel: msg,
            time: timeLabel,
          });
          return;
        }

        if (data.valid) {
          const verifiedStudent = (data.student ?? null) as VerifiedStudent | null;
          const verifiedBooking = (data.booking ?? null) as VerifiedBooking | null;
          setResultType('valid');
          setStudent(verifiedStudent);
          setBooking(verifiedBooking);
          recordRecentScan({
            id: `${Date.now()}`,
            valid: true,
            label: verifiedStudent?.name || verifiedBooking?.bookingRef || 'Student',
            sublabel: `${verifiedBooking?.mealType ? verifiedBooking.mealType : 'Meal'} · ${verifiedStudent?.rollNumber || verifiedBooking?.bookingRef || ''}`,
            time: timeLabel,
          });
        } else {
          const reason = (data.reason as InvalidReason) ?? 'invalid_token';
          setResultType('invalid');
          setInvalidReason(reason);
          recordRecentScan({
            id: `${Date.now()}`,
            valid: false,
            label: hash.slice(0, 8).toUpperCase(),
            sublabel: INVALID_COPY[reason]?.title || 'Access Denied',
            time: timeLabel,
          });
        }
        setModalOpen(true);
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : 'Network error';
        setCameraState('network_error');
        setNetError(msg);
      } finally {
        verifyingRef.current = false;
        setTimeout(() => {
          lastRef.current = '';
        }, 4000);
      }
    },
    [recordRecentScan]
  );

  const scanFrame = useCallback(async () => {
    if (!scannerActiveRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2 || modalOpenRef.current || verifyingRef.current) {
      rafRef.current = requestAnimationFrame(() => void scanFrameRef.current());
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      rafRef.current = requestAnimationFrame(() => void scanFrameRef.current());
      return;
    }

    ctx.drawImage(video, 0, 0);
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const jsQR = (await import('jsqr')).default;
    const code = jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' });

    if (code?.data && code.data !== lastRef.current && !verifyingRef.current) {
      lastRef.current = code.data;
      await verifyToken(code.data);
    }

    if (scannerActiveRef.current) {
      rafRef.current = requestAnimationFrame(() => void scanFrameRef.current());
    }
  }, [verifyToken]);

  useEffect(() => {
    scanFrameRef.current = scanFrame;
  }, [scanFrame]);

  const stopCamera = useCallback(() => {
    scannerActiveRef.current = false;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraState('idle');
    setFlashOn(false);
    lastRef.current = '';
  }, []);

  const startCameraWithFacing = useCallback(
    async (targetFacing: 'environment' | 'user') => {
      if (typeof window !== 'undefined' && !window.isSecureContext) {
        setCameraState('denied');
        setNetError('Camera requires HTTPS or localhost.');
        return;
      }

      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraState('denied');
        setNetError('Your browser does not support camera access.');
        return;
      }

      setCameraState('requesting');
      setNetError(null);

      let stream: MediaStream | null = null;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: targetFacing } },
          audio: false,
        });
      } catch (e: unknown) {
        const err = e as { name?: string; message?: string };
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          setCameraState('denied');
          setNetError('Camera permission denied. Allow camera access in browser settings.');
          return;
        }
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        } catch (e2: unknown) {
          const err2 = e2 as { name?: string; message?: string };
          setCameraState(err2.name === 'NotAllowedError' ? 'denied' : 'idle');
          setNetError(err2.message ?? 'Could not access camera.');
          return;
        }
      }

      if (!stream) return;
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        try {
          await videoRef.current.play();
        } catch {
          /* autoplay may be deferred */
        }
      }

      scannerActiveRef.current = true;
      setCameraState('active');
      rafRef.current = requestAnimationFrame(scanFrame);
    },
    [scanFrame]
  );

  const startCamera = useCallback(() => {
    void startCameraWithFacing(facingMode);
  }, [facingMode, startCameraWithFacing]);

  const toggleFlash = useCallback(async () => {
    const next = !flashOn;
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    try {
      const caps = track.getCapabilities() as MediaTrackCapabilities & { torch?: boolean };
      if (caps?.torch) {
        await track.applyConstraints({
          advanced: [{ torch: next } as MediaTrackConstraintSet],
        });
        setFlashOn(next);
      }
    } catch {
      /* torch unsupported on device */
    }
  }, [flashOn]);

  const flipCamera = useCallback(() => {
    const nextFacing = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextFacing);
    stopCamera();
    void startCameraWithFacing(nextFacing);
  }, [facingMode, startCameraWithFacing, stopCamera]);

  useEffect(() => () => stopCamera(), [stopCamera]);

  const closeModal = () => {
    setModalOpen(false);
    setManualCode('');
    lastRef.current = '';
  };

  const handleManual = async (e: React.FormEvent) => {
    e.preventDefault();
    const h = manualCode.trim();
    if (h) await verifyToken(h);
  };

  const isScanning = cameraState === 'active' || cameraState === 'requesting';
  const mealLabel = (b: VerifiedBooking | null) => {
    if (!b?.mealType) return 'Meal';
    return b.mealType.charAt(0).toUpperCase() + b.mealType.slice(1).toLowerCase();
  };

  return (
    <StaffShell
      title="Gate Scanner"
      subtitle={`${storeUser?.hostel || 'Main Mess Hall'} · Scan student QR passes or enter 6-character PINs`}
      action={
        <Link href="/dashboard/staff/history">
          <Button variant="outline" size="sm" leftIcon={<History className="w-3.5 h-3.5" />}>
            Scan Logs
          </Button>
        </Link>
      }
    >
      {/* Mobile-only Tab Switcher */}
      <div className="lg:hidden flex gap-1 mb-4 p-1 bg-slate-100 rounded-xl border border-slate-200">
        <button
          type="button"
          onClick={() => setMobileTab('camera')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            mobileTab === 'camera'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Camera className="w-3.5 h-3.5" />
          <span>Camera Scan</span>
        </button>
        <button
          type="button"
          onClick={() => {
            stopCamera();
            setMobileTab('manual');
          }}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            mobileTab === 'manual'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Hash className="w-3.5 h-3.5" />
          <span>Manual PIN</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Camera Viewfinder (7 cols) */}
        <div
          className={`lg:col-span-7 rounded-xl overflow-hidden border border-slate-200 bg-slate-900 ${
            mobileTab === 'manual' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* Status & Controls Bar */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  cameraState === 'active'
                    ? 'bg-emerald-400'
                    : cameraState === 'verifying'
                      ? 'bg-amber-400'
                      : cameraState === 'denied' || cameraState === 'network_error'
                        ? 'bg-red-400'
                        : 'bg-slate-500'
                }`}
              />
              <span className="text-xs font-medium text-slate-300">
                {cameraState === 'idle' && 'Camera standby'}
                {cameraState === 'requesting' && 'Starting camera…'}
                {cameraState === 'active' && 'Scanning active'}
                {cameraState === 'verifying' && 'Verifying pass…'}
                {cameraState === 'denied' && 'Camera permission required'}
                {cameraState === 'network_error' && 'Connection error'}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {isScanning && (
                <button
                  type="button"
                  onClick={flipCamera}
                  className="p-1.5 rounded-lg bg-white/10 text-slate-200 hover:bg-white/20 transition-colors cursor-pointer"
                  title="Switch camera"
                  aria-label="Switch camera"
                >
                  <SwitchCamera className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={toggleFlash}
                disabled={!isScanning}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  flashOn
                    ? 'bg-amber-400 text-slate-900'
                    : 'bg-white/10 text-slate-300 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed'
                }`}
                title="Toggle flashlight"
                aria-label="Toggle flashlight"
              >
                {flashOn ? <Zap className="w-4 h-4" /> : <ZapOff className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Video Viewport */}
          <div className="relative aspect-[4/3] sm:aspect-video w-full bg-slate-950 flex items-center justify-center overflow-hidden">
            <video
              ref={videoRef}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-200 ${
                cameraState === 'active' ? 'opacity-100' : 'opacity-0'
              }`}
              playsInline
              muted
            />
            <canvas ref={canvasRef} className="hidden" />

            {cameraState === 'active' && (
              <div className="relative w-52 h-52 sm:w-60 sm:h-60 pointer-events-none">
                <span className="absolute top-0 left-0 w-7 h-7 border-t-2 border-l-2 border-emerald-400 rounded-tl-md" />
                <span className="absolute top-0 right-0 w-7 h-7 border-t-2 border-r-2 border-emerald-400 rounded-tr-md" />
                <span className="absolute bottom-0 left-0 w-7 h-7 border-b-2 border-l-2 border-emerald-400 rounded-bl-md" />
                <span className="absolute bottom-0 right-0 w-7 h-7 border-b-2 border-r-2 border-emerald-400 rounded-br-md" />
              </div>
            )}

            {cameraState === 'verifying' && (
              <div className="absolute inset-0 bg-slate-950/80 flex flex-col items-center justify-center gap-2.5 z-10">
                <Loader2 className="w-7 h-7 text-emerald-400 animate-spin" />
                <p className="text-xs font-medium text-slate-200">Checking pass validity…</p>
              </div>
            )}

            {cameraState === 'idle' && (
              <div className="text-center space-y-2.5 px-6">
                <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto">
                  <Camera className="w-6 h-6 text-slate-400" />
                </div>
                <p className="text-sm font-semibold text-slate-200">Camera Ready</p>
                <p className="text-xs text-slate-400">
                  Start the camera to scan student QR codes at the gate.
                </p>
              </div>
            )}

            {cameraState === 'requesting' && (
              <div className="text-center space-y-2.5">
                <Loader2 className="w-7 h-7 text-emerald-400 animate-spin mx-auto" />
                <p className="text-xs font-medium text-slate-200">Requesting camera access…</p>
              </div>
            )}

            {cameraState === 'denied' && (
              <div className="text-center space-y-2.5 px-6 max-w-sm">
                <CameraOff className="w-7 h-7 text-red-400 mx-auto" />
                <p className="text-sm font-semibold text-white">Camera Access Denied</p>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {netError ?? 'Allow camera permissions in your browser settings, or use Manual PIN entry.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCameraState('idle');
                    setNetError(null);
                  }}
                  className="text-xs font-semibold text-emerald-400 hover:underline cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            {cameraState === 'network_error' && (
              <div className="text-center space-y-2.5 px-6 max-w-sm">
                <WifiOff className="w-7 h-7 text-red-400 mx-auto" />
                <p className="text-sm font-semibold text-white">Verification Server Unreachable</p>
                <p className="text-xs text-slate-400">{netError}</p>
                <button
                  type="button"
                  onClick={() => setCameraState(scannerActiveRef.current ? 'active' : 'idle')}
                  className="text-xs font-semibold text-emerald-400 hover:underline cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}
          </div>

          {/* Camera Toggle Footer */}
          <div className="p-4 border-t border-white/10">
            {!isScanning ? (
              <Button
                fullWidth
                variant="primary"
                size="lg"
                onClick={startCamera}
                disabled={cameraState === 'verifying'}
                leftIcon={<Camera className="w-4 h-4" />}
              >
                Start Camera
              </Button>
            ) : (
              <Button
                fullWidth
                variant="secondary"
                size="lg"
                onClick={stopCamera}
                leftIcon={<CameraOff className="w-4 h-4" />}
                className="bg-white/10 hover:bg-white/20 text-white border-white/15"
              >
                Stop Camera
              </Button>
            )}
          </div>
        </div>

        {/* Right: Manual PIN Entry & Recent Scans (5 cols) */}
        <div
          className={`lg:col-span-5 space-y-4 ${
            mobileTab === 'camera' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* Manual Lookup Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Manual PIN / Token Lookup</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Enter the student&apos;s 6-character gate PIN or full token hash.
              </p>
            </div>

            <form onSubmit={handleManual} className="space-y-3">
              <Input
                placeholder="e.g. A3F9C2"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value.toUpperCase())}
                className="font-mono text-sm tracking-wider font-semibold"
                maxLength={64}
              />
              <Button
                type="submit"
                fullWidth
                variant="primary"
                size="lg"
                disabled={cameraState === 'verifying' || !manualCode.trim()}
                isLoading={cameraState === 'verifying'}
                rightIcon={<ChevronRight className="w-4 h-4" />}
              >
                Verify Pass
              </Button>
            </form>

            {netError && (
              <p className="text-xs text-red-700 font-medium bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {netError}
              </p>
            )}
          </div>

          {/* Recent Shift Scans */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Recent Scans (This Session)</h3>
              <Link
                href="/dashboard/staff/history"
                className="text-xs font-semibold text-emerald-700 hover:underline inline-flex items-center gap-1"
              >
                <span>All logs</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {recentScans.length === 0 ? (
              <p className="text-xs text-slate-500 py-3">
                No passes scanned yet in this session.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentScans.map((entry) => (
                  <div key={entry.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">{entry.label}</p>
                      <p className="text-[11px] text-slate-500 truncate">{entry.sublabel}</p>
                    </div>
                    <div className="text-right shrink-0 space-y-1">
                      <Badge variant={entry.valid ? 'primary' : 'error'} size="sm">
                        {entry.valid ? 'Admitted' : 'Denied'}
                      </Badge>
                      <span className="block text-[10px] text-slate-400 tabular-nums">
                        {entry.time}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Verification Result Modal */}
      <Modal isOpen={modalOpen} onClose={closeModal} maxWidth="sm">
        {resultType === 'valid' ? (
          <div className="space-y-4">
            <div className="flex flex-col items-center text-center gap-2.5 pt-1">
              <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                <BadgeCheck className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <Badge variant="primary" size="sm">Admission Granted</Badge>
                <h2 className="text-lg font-bold text-slate-900 mt-1.5">Entry Permitted</h2>
                <p className="text-xs text-slate-500">Single-use pass validated and marked used.</p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl divide-y divide-slate-200/70 text-xs">
              {student && (
                <div className="px-4 py-3">
                  <p className="text-sm font-bold text-slate-900">{student.name ?? 'Student'}</p>
                  <p className="font-mono text-slate-500 mt-0.5">{student.rollNumber ?? '—'}</p>
                  {student.phoneNumber && (
                    <p className="text-[11px] text-slate-400 mt-0.5">{student.phoneNumber}</p>
                  )}
                </div>
              )}
              <div className="grid grid-cols-2 gap-3 p-4">
                <div>
                  <span className="text-[11px] text-slate-500 block">Meal</span>
                  <span className="font-semibold text-slate-900">{mealLabel(booking)}</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block">Booking Ref</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {booking?.bookingRef ?? '—'}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block">Serving Date</span>
                  <span className="font-semibold text-slate-900">
                    {booking?.activeMealDate ? formatDisplayDate(booking.activeMealDate) : '—'}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block">Window</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {booking?.mealStartAt && booking?.mealEndAt
                      ? `${formatTimeDisplay(booking.mealStartAt)} – ${formatTimeDisplay(booking.mealEndAt)}`
                      : 'Active'}
                  </span>
                </div>
              </div>
            </div>

            <Button
              fullWidth
              variant="primary"
              size="lg"
              onClick={closeModal}
              leftIcon={<QrCode className="w-4 h-4" />}
            >
              Scan Next Student
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-col items-center text-center gap-2.5 pt-1">
              <div className="w-12 h-12 rounded-full bg-red-50 border border-red-200 flex items-center justify-center">
                <ShieldAlert className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <Badge variant="error" size="sm">Access Denied</Badge>
                <h2 className="text-lg font-bold text-slate-900 mt-1.5">
                  {INVALID_COPY[invalidReason].title}
                </h2>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {serverErrorDesc || INVALID_COPY[invalidReason].desc}
                </p>
              </div>
            </div>

            <div className="bg-red-50/70 border border-red-200 rounded-xl divide-y divide-red-200/70 text-xs">
              <div className="flex items-center justify-between px-4 py-2.5">
                <span className="text-slate-600">Reason Code</span>
                <span className="font-mono font-bold text-red-700">
                  {INVALID_COPY[invalidReason].tag}
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-2.5">
                <span className="text-slate-600">Gate Action</span>
                <span className="font-semibold text-red-700">Do Not Admit</span>
              </div>
            </div>

            <Button
              fullWidth
              variant="default"
              size="lg"
              onClick={closeModal}
              leftIcon={<XCircle className="w-4 h-4" />}
            >
              Scan Next Pass
            </Button>
          </div>
        )}
      </Modal>
    </StaffShell>
  );
}
