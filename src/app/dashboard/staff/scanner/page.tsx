'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { StaffShell } from '@/components/shells/StaffShell';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { formatDisplayDate, formatTimeDisplay } from '@/lib/mealService';
import {
  QrCode,
  Camera,
  CameraOff,
  Zap,
  ZapOff,
  CheckCircle2,
  XCircle,
  Loader2,
  WifiOff,
  SwitchCamera,
  Hash,
  ChevronRight,
  ShieldAlert,
  BadgeCheck,
} from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

type ScannerMode = 'camera' | 'manual';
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

const INVALID_COPY: Record<InvalidReason, { title: string; desc: string; tag: string }> = {
  already_used:         { title: 'Pass Already Used',       desc: 'This single-use pass was already consumed earlier today.',             tag: 'ALREADY USED' },
  expired:              { title: 'Session Expired',          desc: 'The meal window has closed. This pass can no longer be accepted.',      tag: 'EXPIRED' },
  wrong_date:           { title: 'Wrong Date',               desc: 'This pass is booked for a different date.',                            tag: 'DATE MISMATCH' },
  payment_unsuccessful: { title: 'Payment Not Confirmed',    desc: 'Transaction is pending or failed. Student must retry payment.',        tag: 'UNPAID' },
  invalid_token:        { title: 'Unrecognised QR',          desc: 'Token hash not found in the system. May be forged or expired.',       tag: 'INVALID' },
};

export default function StaffScannerPage() {
  const [mode, setMode]               = useState<ScannerMode>('camera');
  const [cameraState, setCameraState] = useState<CameraState>('idle');
  const [flashOn, setFlashOn]         = useState(false);
  const [facingMode, setFacingMode]   = useState<'environment' | 'user'>('environment');
  const [manualCode, setManualCode]   = useState('');
  const [scannerActive, setScannerActive] = useState(false);

  const [modalOpen, setModalOpen]         = useState(false);
  const [resultType, setResultType]       = useState<'valid' | 'invalid'>('valid');
  const [invalidReason, setInvalidReason] = useState<InvalidReason>('invalid_token');
  const [student, setStudent]             = useState<VerifiedStudent | null>(null);
  const [booking, setBooking]             = useState<VerifiedBooking | null>(null);
  const [netError, setNetError]           = useState<string | null>(null);

  const videoRef      = useRef<HTMLVideoElement>(null);
  const canvasRef     = useRef<HTMLCanvasElement>(null);
  const streamRef     = useRef<MediaStream | null>(null);
  const rafRef        = useRef<number | null>(null);
  const lastRef       = useRef('');
  const verifyingRef  = useRef(false);

  // ── verify ────────────────────────────────────────────────────────────────
  const verifyToken = useCallback(async (hash: string) => {
    if (verifyingRef.current) return;
    verifyingRef.current = true;
    setCameraState('verifying');
    setNetError(null);
    setStudent(null);
    setBooking(null);

    try {
      const res  = await fetch(`${API_URL}/user/meal-bookings/verify-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tokenHash: hash }),
      });
      const data = await res.json();

      setCameraState(scannerActive ? 'active' : 'idle');

      if (!res.ok || !data.success) {
        setResultType('invalid');
        setInvalidReason('invalid_token');
        setNetError(data.message || 'Verification failed');
        setModalOpen(true);
        return;
      }

      if (data.valid) {
        setResultType('valid');
        setStudent(data.student ?? null);
        setBooking(data.booking ?? null);
      } else {
        setResultType('invalid');
        setInvalidReason((data.reason as InvalidReason) ?? 'invalid_token');
      }
      setModalOpen(true);
    } catch (e: any) {
      setCameraState('network_error');
      setNetError(e.message ?? 'Network error');
    } finally {
      verifyingRef.current = false;
      setTimeout(() => { lastRef.current = ''; }, 5000);
    }
  }, [scannerActive]);

  // ── scan loop ─────────────────────────────────────────────────────────────
  const scanFrame = useCallback(async () => {
    const video  = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) {
      rafRef.current = requestAnimationFrame(scanFrame); return;
    }
    canvas.width  = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) { rafRef.current = requestAnimationFrame(scanFrame); return; }

    ctx.drawImage(video, 0, 0);
    const img  = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const jsQR = (await import('jsqr')).default;
    const code = jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' });

    if (code?.data && code.data !== lastRef.current && !verifyingRef.current) {
      lastRef.current = code.data;
      await verifyToken(code.data);
    }
    rafRef.current = requestAnimationFrame(scanFrame);
  }, [verifyToken]);

  // ── camera on/off ─────────────────────────────────────────────────────────
  const startCamera = useCallback(async () => {
    // getUserMedia requires a secure context (HTTPS or localhost)
    if (typeof window !== 'undefined' && !window.isSecureContext) {
      setCameraState('denied');
      setNetError('Camera requires HTTPS. Open the app via https:// or on localhost.');
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraState('denied');
      setNetError('Your browser does not support camera access.');
      return;
    }

    setCameraState('requesting');
    setNetError(null);

    // Try with ideal facingMode first (most permissive — works on all Android/iOS)
    const tryGetStream = async (constraints: MediaStreamConstraints) =>
      navigator.mediaDevices.getUserMedia(constraints);

    let stream: MediaStream | null = null;
    try {
      // First attempt: rear camera, no strict resolution (ideal only)
      stream = await tryGetStream({
        video: { facingMode: { ideal: facingMode } },
        audio: false,
      });
    } catch (e: any) {
      if (e.name === 'NotAllowedError' || e.name === 'PermissionDeniedError') {
        setCameraState('denied');
        setNetError('Camera permission denied. Allow camera access in browser settings.');
        return;
      }
      // Second attempt: any camera, no constraints at all
      try {
        stream = await tryGetStream({ video: true, audio: false });
      } catch (e2: any) {
        setCameraState(e2.name === 'NotAllowedError' ? 'denied' : 'idle');
        setNetError(e2.message ?? 'Could not access camera');
        return;
      }
    }

    if (!stream) return;
    streamRef.current = stream;

    if (videoRef.current) {
      videoRef.current.srcObject = stream;
      try { await videoRef.current.play(); } catch { /* autoplay may be blocked */ }
    }

    // Torch (best-effort — not all devices support it)
    if (flashOn) {
      const t = stream.getVideoTracks()[0];
      try {
        if ((t.getCapabilities() as any)?.torch)
          await (t.applyConstraints as any)({ advanced: [{ torch: true }] });
      } catch { /* ignore torch errors */ }
    }

    setCameraState('active');
    setScannerActive(true);
    rafRef.current = requestAnimationFrame(scanFrame);
  }, [facingMode, flashOn, scanFrame]);

  const stopCamera = useCallback(() => {
    if (rafRef.current)   { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraState('idle');
    setScannerActive(false);
    lastRef.current = '';
  }, []);

  const toggleFlash = useCallback(async () => {
    const next = !flashOn;
    setFlashOn(next);
    const track = streamRef.current?.getVideoTracks()[0];
    if (track && (track.getCapabilities() as any)?.torch)
      await (track.applyConstraints as any)({ advanced: [{ torch: next }] });
  }, [flashOn]);

  const flipCamera = useCallback(() => {
    stopCamera();
    setFacingMode(f => f === 'environment' ? 'user' : 'environment');
  }, [stopCamera]);

  useEffect(() => () => stopCamera(), [stopCamera]);

  const switchMode = (m: ScannerMode) => { if (m === 'manual') stopCamera(); setMode(m); };

  const closeModal = () => { setModalOpen(false); setManualCode(''); };

  const handleManual = async (e: React.FormEvent) => {
    e.preventDefault();
    const h = manualCode.trim();
    if (h) await verifyToken(h);
  };

  const isScanning = cameraState === 'active' || cameraState === 'requesting';
  const mealLabel  = (b: VerifiedBooking | null) => {
    if (!b?.mealType) return 'Meal';
    return b.mealType.charAt(0).toUpperCase() + b.mealType.slice(1).toLowerCase();
  };

  return (
    <StaffShell title="Gate Terminal A" subtitle="Visvesvaraya Mess · Gate 1 Entry">

      {/* ── Mode pill ─────────────────────────────────────────────────── */}
      <div className="flex gap-1 mb-6 p-1 bg-slate-100 rounded-xl w-fit border border-slate-200">
        {(['camera', 'manual'] as const).map(m => (
          <button
            key={m}
            onClick={() => switchMode(m)}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              mode === m ? 'bg-white text-emerald-800 shadow-xs border border-emerald-200/80 font-bold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {m === 'camera' ? <Camera className={`w-3.5 h-3.5 ${mode === m ? 'text-emerald-600' : 'text-slate-400'}`} /> : <Hash className={`w-3.5 h-3.5 ${mode === m ? 'text-emerald-600' : 'text-slate-400'}`} />}
            {m === 'camera' ? 'Camera Scan' : 'Manual Entry'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 items-start">

        {/* ── Viewfinder (3 cols) ───────────────────────────────────────── */}
        <div className="lg:col-span-3 rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-900">

          {/* Top bar */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <span className={`w-2 h-2 rounded-full shrink-0 ${
                cameraState === 'active'   ? 'bg-emerald-400 animate-pulse' :
                cameraState === 'verifying'? 'bg-amber-400 animate-pulse'   :
                cameraState === 'denied' || cameraState === 'network_error' ? 'bg-red-400' :
                'bg-slate-600'
              }`} />
              <span className="text-[11px] font-bold tracking-widest text-slate-400 uppercase">
                {cameraState === 'idle'          && 'STANDBY'}
                {cameraState === 'requesting'    && 'INITIALISING…'}
                {cameraState === 'active'        && 'LIVE · SCANNING'}
                {cameraState === 'verifying'     && 'VERIFYING TOKEN'}
                {cameraState === 'denied'        && 'PERMISSION DENIED'}
                {cameraState === 'network_error' && 'CONNECTION LOST'}
              </span>
            </div>

            <div className="flex gap-1.5">
              {isScanning && (
                <button
                  onClick={flipCamera}
                  className="p-1.5 rounded-lg bg-white/10 text-slate-300 hover:bg-white/20 transition-colors cursor-pointer"
                  title="Flip camera"
                >
                  <SwitchCamera className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={toggleFlash}
                disabled={!isScanning}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  flashOn
                    ? 'bg-amber-400 text-slate-900'
                    : 'bg-white/10 text-slate-400 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed'
                }`}
                title="Torch"
              >
                {flashOn ? <Zap className="w-4 h-4" /> : <ZapOff className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Video area */}
          <div className="relative aspect-square sm:aspect-video w-full bg-slate-950 flex items-center justify-center overflow-hidden">
            <video
              ref={videoRef}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
                cameraState === 'active' ? 'opacity-100' : 'opacity-0'
              }`}
              playsInline muted
            />
            <canvas ref={canvasRef} className="hidden" />

            {/* Corner brackets */}
            {cameraState === 'active' && (
              <div className="absolute inset-6 pointer-events-none">
                <span className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-emerald-400 rounded-tl-sm" />
                <span className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-emerald-400 rounded-tr-sm" />
                <span className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-emerald-400 rounded-bl-sm" />
                <span className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-emerald-400 rounded-br-sm" />
                <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-px bg-gradient-to-r from-transparent via-emerald-400 to-transparent animate-pulse" />
              </div>
            )}

            {/* Verifying overlay */}
            {cameraState === 'verifying' && (
              <div className="absolute inset-0 bg-slate-950/75 flex flex-col items-center justify-center gap-3 z-10 backdrop-blur-sm">
                <div className="w-14 h-14 rounded-full border-2 border-emerald-500/30 flex items-center justify-center">
                  <Loader2 className="w-7 h-7 text-emerald-400 animate-spin" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-bold text-white">Verifying…</p>
                  <p className="text-xs text-slate-400 mt-0.5">Checking campus database</p>
                </div>
              </div>
            )}

            {/* Idle / manual placeholder */}
            {(cameraState === 'idle' || mode === 'manual') && (
              <div className="text-center space-y-3 px-6">
                {mode === 'camera' ? (
                  <>
                    <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto">
                      <Camera className="w-8 h-8 text-slate-500" />
                    </div>
                    <p className="text-sm text-slate-500 font-medium">Camera is off</p>
                    <p className="text-xs text-slate-600">Press Start Camera to begin scanning</p>
                  </>
                ) : (
                  <>
                    <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto">
                      <QrCode className="w-8 h-8 text-slate-600" />
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Switch to Camera mode<br />or enter the hash manually →
                    </p>
                  </>
                )}
              </div>
            )}

            {/* Requesting */}
            {cameraState === 'requesting' && (
              <div className="text-center space-y-3">
                <Loader2 className="w-8 h-8 text-emerald-400 animate-spin mx-auto" />
                <p className="text-sm font-semibold text-white">Requesting camera…</p>
              </div>
            )}

            {/* Denied */}
            {cameraState === 'denied' && (
              <div className="text-center space-y-3 px-8">
                <CameraOff className="w-8 h-8 text-red-400 mx-auto" />
                <p className="text-sm font-bold text-white">Camera access denied</p>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {netError ?? 'Allow camera access in your browser settings, then try again.'}
                </p>
                <button
                  onClick={() => { setCameraState('idle'); setNetError(null); }}
                  className="text-xs font-semibold text-emerald-400 underline underline-offset-2 cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Network error */}
            {cameraState === 'network_error' && (
              <div className="text-center space-y-3 px-8">
                <WifiOff className="w-8 h-8 text-red-400 mx-auto" />
                <p className="text-sm font-bold text-white">Backend unreachable</p>
                <p className="text-xs text-slate-400 mb-2">{netError}</p>
                <button
                  onClick={() => setCameraState(scannerActive ? 'active' : 'idle')}
                  className="text-xs font-semibold text-emerald-400 underline underline-offset-2 cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}
          </div>

          {/* Camera toggle button */}
          {mode === 'camera' && (
            <div className="p-4 border-t border-white/10">
              {!isScanning ? (
                <button
                  onClick={startCamera}
                  disabled={cameraState === 'verifying'}
                  className="w-full flex items-center justify-center gap-2.5 h-11 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm rounded-xl transition-colors cursor-pointer shadow-xs"
                >
                  <Camera className="w-4 h-4" />
                  Start Camera
                </button>
              ) : (
                <button
                  onClick={stopCamera}
                  className="w-full flex items-center justify-center gap-2.5 h-11 bg-white/10 hover:bg-white/20 active:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed text-slate-200 font-semibold text-sm rounded-xl transition-colors cursor-pointer border border-white/10"
                >
                  <CameraOff className="w-4 h-4" />
                  Stop Camera
                </button>
              )}
            </div>
          )}
        </div>

        {/* ── Right panel (2 cols) ──────────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-4">

          {/* Manual hash / PIN entry */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Manual Entry (PIN or Token)</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Enter the student&apos;s 6-character PIN (e.g. A3F9C2) or paste full hash.
              </p>
            </div>

            <form onSubmit={handleManual} className="space-y-3">
              <Input
                placeholder="6-char PIN (e.g. A3F9C2) or token…"
                value={manualCode}
                onChange={e => setManualCode(e.target.value.toUpperCase())}
                className="font-mono text-sm tracking-wider font-bold"
                maxLength={64}
              />
              <button
                type="submit"
                disabled={cameraState === 'verifying' || !manualCode.trim()}
                className="w-full h-11 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-bold rounded-xl transition-colors cursor-pointer shadow-xs"
              >
                {cameraState === 'verifying'
                  ? <><Loader2 className="w-4 h-4 animate-spin" /><span>Verifying…</span></>
                  : <><ChevronRight className="w-4 h-4" /><span>Verify PIN / Token</span></>
                }
              </button>
            </form>

            {netError && mode === 'manual' && (
              <p className="text-xs text-red-600 font-medium bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                {netError}
              </p>
            )}
          </div>

          {/* How it works */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">How to Verify</h3>
            <ol className="space-y-2.5">
              {[
                { step: '1', text: 'Camera Scan: Start camera and point at student\'s QR pass for instant auto-scan.' },
                { step: '2', text: 'Quick PIN: Ask student for their 6-character PIN (shown under their QR code) and enter it above.' },
                { step: '3', text: 'Green result = admit. Red result = turn away at gate.' },
              ].map(({ step, text }) => (
                <li key={step} className="flex gap-3 items-start">
                  <span className="w-5 h-5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {step}
                  </span>
                  <span className="text-xs text-slate-600 leading-relaxed">{text}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Station info */}
          <div className="flex items-center justify-between text-[11px] text-slate-500 px-1 font-medium">
            <span>Turnstile · Station A</span>
            <span className="font-mono text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/80">Gate Terminal</span>
          </div>
        </div>
      </div>

      {/* ── Result modal ──────────────────────────────────────────────────── */}
      <Modal isOpen={modalOpen} onClose={closeModal} maxWidth="sm">
        {resultType === 'valid' ? (
          <div className="space-y-5">
            {/* Success header */}
            <div className="flex flex-col items-center text-center gap-3 pt-2">
              <div className="w-16 h-16 rounded-full bg-emerald-50 border-2 border-emerald-200 flex items-center justify-center">
                <BadgeCheck className="w-9 h-9 text-emerald-600" />
              </div>
              <div>
                <span className="inline-block px-2.5 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold tracking-widest rounded-full uppercase mb-2">
                  ADMISSION GRANTED
                </span>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">Entry Permitted</h2>
                <p className="text-xs text-slate-500 mt-0.5">Pass validated at Station A</p>
              </div>
            </div>

            {/* Student card */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl divide-y divide-slate-100">
              {student && (
                <div className="px-4 py-3">
                  <p className="text-sm font-bold text-slate-900">{student.name ?? 'Student'}</p>
                  <p className="text-xs font-mono text-slate-500 mt-0.5">{student.rollNumber ?? '—'}</p>
                  {student.phoneNumber && (
                    <p className="text-[11px] text-slate-400 mt-0.5">{student.phoneNumber}</p>
                  )}
                </div>
              )}
              <div className="grid grid-cols-2 gap-px">
                {[
                  { label: 'Meal', value: mealLabel(booking) },
                  { label: 'Booking Ref', value: booking?.bookingRef ?? '—' },
                  { label: 'Meal Serving Date', value: booking?.activeMealDate ? formatDisplayDate(booking.activeMealDate) : '—' },
                  { label: 'Serving Window', value: booking?.mealStartAt && booking?.mealEndAt ? `${formatTimeDisplay(booking.mealStartAt)} – ${formatTimeDisplay(booking.mealEndAt)}` : 'Active Session' },
                  { label: 'Status', value: 'Validated ✓', green: true },
                ].map(({ label, value, green }) => (
                  <div key={label} className="px-4 py-3">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</p>
                    <p className={`text-xs font-semibold mt-0.5 ${green ? 'text-emerald-700' : 'text-slate-900'}`}>{value}</p>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={closeModal}
              className="w-full h-11 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl transition-colors cursor-pointer"
            >
              <QrCode className="w-4 h-4" />
              Scan Next Student
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Denied header */}
            <div className="flex flex-col items-center text-center gap-3 pt-2">
              <div className="w-16 h-16 rounded-full bg-red-50 border-2 border-red-200 flex items-center justify-center">
                <ShieldAlert className="w-9 h-9 text-red-600" />
              </div>
              <div>
                <span className="inline-block px-2.5 py-0.5 bg-red-100 text-red-800 text-[10px] font-bold tracking-widest rounded-full uppercase mb-2">
                  ACCESS DENIED
                </span>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                  {INVALID_COPY[invalidReason].title}
                </h2>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {INVALID_COPY[invalidReason].desc}
                </p>
              </div>
            </div>

            {/* Denial detail */}
            <div className="bg-red-50 border border-red-100 rounded-xl divide-y divide-red-100">
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-xs font-semibold text-slate-600">Denial Category</span>
                <span className="font-mono text-xs font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded">
                  {INVALID_COPY[invalidReason].tag}
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-xs font-semibold text-slate-600">Gate Action</span>
                <span className="text-xs font-bold text-red-700">Turn Away</span>
              </div>
            </div>

            <button
              onClick={closeModal}
              className="w-full h-11 flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm rounded-xl transition-colors cursor-pointer"
            >
              <XCircle className="w-4 h-4" />
              Scan Next Pass
            </button>
          </div>
        )}
      </Modal>
    </StaffShell>
  );
}
