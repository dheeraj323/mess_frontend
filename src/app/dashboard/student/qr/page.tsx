'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { StudentShell } from '@/components/shells/StudentShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { mockQRToken } from '@/data/mockData';
import {
  Clock,
  CheckCircle2,
  ShieldAlert,
  AlertTriangle,
  XCircle,
  QrCode,
  RotateCw,
  Sun,
  Copy,
  Check,
  ArrowRight,
  ShieldCheck,
  Settings2,
} from 'lucide-react';

export default function StudentQrPage() {
  const [activeState, setActiveState] = useState<'valid' | 'used' | 'expired' | 'cancelled'>('valid');
  const [copied, setCopied] = useState(false);
  const [isBright, setIsBright] = useState(false);
  const [refreshCountdown, setRefreshCountdown] = useState(45);
  const [remainingSeconds, setRemainingSeconds] = useState(872); // 14m 32s
  const [showDevMode, setShowDevMode] = useState(false);

  // Auto-refresh security token countdown
  useEffect(() => {
    if (activeState !== 'valid') return;
    const timer = setInterval(() => {
      setRefreshCountdown((prev) => (prev <= 1 ? 45 : prev - 1));
      setRemainingSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [activeState]);

  const handleCopyCode = () => {
    navigator.clipboard?.writeText?.(mockQRToken.tokenCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Format remaining seconds into MM:SS
  const formatCountdown = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins}:${s < 10 ? '0' : ''}${s}`;
  };

  // Calculate absolute expiry time dynamically (e.g. 2:42 PM)
  const getAbsoluteExpiryTime = (secsRemaining: number) => {
    const expiryDate = new Date(Date.now() + secsRemaining * 1000);
    return expiryDate.toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const absoluteExpiry = getAbsoluteExpiryTime(remainingSeconds);

  return (
    <StudentShell title="Digital Meal Credential" showBack>
      <div className="space-y-5 max-w-md mx-auto pb-12">
        
        {/* ========================================================================= */}
        {/* DIGITAL MEAL ACCESS CREDENTIAL CARD */}
        {/* ========================================================================= */}
        <div
          className={`bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden transition-all ${
            isBright ? 'ring-4 ring-amber-400/50 bg-amber-50/20' : ''
          }`}
        >
          {/* 1. Header: Pass Status, Meal & Entry Gate */}
          <div className="bg-slate-900 text-white px-5 py-4 space-y-3">
            <div className="flex items-center justify-between">
              {activeState === 'valid' && (
                <div className="flex items-center gap-2">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
                  </span>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400" aria-live="polite">
                    PASS ACTIVE
                  </span>
                </div>
              )}

              {activeState === 'used' && (
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
                    ENTRY APPROVED
                  </span>
                </div>
              )}

              {activeState === 'expired' && (
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-red-400" />
                  <span className="text-xs font-extrabold uppercase tracking-wider text-red-400">
                    PASS EXPIRED
                  </span>
                </div>
              )}

              {activeState === 'cancelled' && (
                <div className="flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-slate-400" />
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    PASS CANCELLED
                  </span>
                </div>
              )}

              <span className="text-[11px] font-mono text-slate-300 bg-slate-800 border border-slate-700 px-2.5 py-1 rounded-md">
                Main Mess Gate
              </span>
            </div>

            <div className="pt-1 border-t border-slate-800 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-white tracking-tight leading-none">
                  LUNCH · 12:30 PM
                </h2>
                <p className="text-xs text-slate-400 mt-1 font-medium">
                  Entry: Main Mess Hall
                </p>
              </div>
              <div className="text-right">
                <span className="text-[11px] text-slate-400 block font-mono">Meal Pass ID</span>
                <span className="text-xs font-bold text-slate-200 font-mono">#MP-2026-LUNCH</span>
              </div>
            </div>
          </div>

          {/* 2. QR Code & Central Scanning Area */}
          {activeState === 'valid' && (
            <div className="p-6 bg-slate-50 flex flex-col items-center justify-center space-y-4">
              
              {/* Primary QR Code Container */}
              <div className="p-4 bg-white border border-slate-300 rounded-2xl shadow-sm flex flex-col items-center">
                <svg
                  className="w-56 h-56 sm:w-64 sm:h-64 text-slate-950"
                  viewBox="0 0 100 100"
                  fill="currentColor"
                  aria-label="Scannable Digital Meal Pass QR Code"
                >
                  <path d="M0,0 H30 V30 H0 Z M5,5 V25 H25 V5 Z M10,10 H20 V20 H10 Z" />
                  <path d="M70,0 H100 V30 H70 Z M75,5 V25 H95 V5 Z M80,10 H90 V20 H80 Z" />
                  <path d="M0,70 H30 V100 H0 Z M5,75 V95 H25 V75 Z M10,80 H20 V90 H10 Z" />
                  <rect x="35" y="5" width="8" height="8" />
                  <rect x="50" y="10" width="12" height="6" />
                  <rect x="10" y="35" width="10" height="10" />
                  <rect x="30" y="30" width="15" height="15" />
                  <rect x="55" y="35" width="10" height="10" />
                  <rect x="75" y="40" width="20" height="8" />
                  <rect x="40" y="55" width="8" height="15" />
                  <rect x="60" y="60" width="15" height="15" />
                  <rect x="35" y="80" width="12" height="12" />
                  <rect x="80" y="75" width="15" height="15" />
                </svg>

                {/* Secondary QR Identifier with Accessible Copy Action */}
                <div className="mt-3 flex items-center justify-between w-full pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-mono font-bold text-slate-800">
                      {mockQRToken.tokenCode}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-600 transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 cursor-pointer"
                      title="Copy QR identifier code"
                      aria-label="Copy QR Identifier Code"
                    >
                      {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>

                  <span className="text-[11px] font-mono text-slate-500 flex items-center gap-1">
                    <RotateCw className="w-3 h-3 text-blue-600 animate-spin" style={{ animationDuration: '6s' }} />
                    <span>QR refreshes in {refreshCountdown}s</span>
                  </span>
                </div>
              </div>

              {/* Clear Scanning Instructions */}
              <div className="text-center space-y-1">
                <span className="text-xs font-extrabold uppercase tracking-widest text-slate-900 block">
                  READY TO SCAN
                </span>
                <p className="text-xs text-slate-600 font-medium">
                  Hold this code at the turnstile scanner
                </p>
              </div>

              {/* 3. Prominent Validity Countdown Block */}
              <div className="w-full bg-white border border-slate-200 rounded-xl p-3.5 flex items-center justify-between shadow-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block font-mono">
                    VALID FOR
                  </span>
                  <div className="text-xl font-extrabold text-slate-900 font-mono leading-none mt-0.5">
                    {formatCountdown(remainingSeconds)} <span className="text-xs font-sans font-semibold text-slate-500">remaining</span>
                  </div>
                </div>

                <div className="text-right border-l border-slate-100 pl-4">
                  <span className="text-[10px] text-slate-400 font-medium block">Expires At</span>
                  <span className="text-xs font-bold text-slate-800 font-mono">Valid until {absoluteExpiry}</span>
                </div>
              </div>

              {/* 4. Brightness Optimization Button */}
              <button
                type="button"
                onClick={() => setIsBright(!isBright)}
                className={`w-full h-11 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  isBright
                    ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                } focus-visible:outline-2 focus-visible:outline-blue-600`}
                aria-label="Toggle screen max brightness for scanning"
              >
                <Sun className="w-4 h-4" />
                <span>{isBright ? '☀ Brightness boosted' : '☀ Max brightness'}</span>
              </button>
            </div>
          )}

          {/* SCANNED / SUCCESS APPROVED STATE */}
          {activeState === 'used' && (
            <div className="p-8 bg-emerald-50/70 text-center space-y-4">
              <div className="w-14 h-14 bg-emerald-600 text-white rounded-full flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 block">
                  ENTRY APPROVED
                </span>
                <h3 className="text-lg font-extrabold text-slate-900">Lunch pass accepted</h3>
                <p className="text-xs text-slate-600 max-w-xs mx-auto">
                  Verified at Main Mess on 25 Aug 2026 at 12:45 PM. Single meal entry permitted.
                </p>
              </div>
              <div className="pt-3 border-t border-emerald-200/80">
                <Link href="/dashboard/student">
                  <Button variant="primary" size="md">
                    Return to Dashboard
                  </Button>
                </Link>
              </div>
            </div>
          )}

          {/* EXPIRED STATE */}
          {activeState === 'expired' && (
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
                  Lunch session closed at 02:30 PM cutoff. Pass validity window has ended.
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

          {/* CANCELLED STATE */}
          {activeState === 'cancelled' && (
            <div className="p-8 bg-slate-100/80 text-center space-y-4">
              <div className="w-14 h-14 bg-slate-700 text-white rounded-full flex items-center justify-center mx-auto shadow-sm">
                <XCircle className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block">
                  PASS CANCELLED
                </span>
                <h3 className="text-lg font-extrabold text-slate-900">Meal Booking Cancelled</h3>
                <p className="text-xs text-slate-600 max-w-xs mx-auto">
                  This pass was cancelled prior to cutoff. Refund credited to campus wallet.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200">
                <Link href="/dashboard/student/book">
                  <Button variant="outline" size="md">
                    Book another meal
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* ========================================================================= */}
        {/* QA / DEVELOPER MODE (Hidden behind toggle for production users) */}
        {/* ========================================================================= */}
        <div className="pt-4 border-t border-slate-200 text-center">
          <button
            type="button"
            onClick={() => setShowDevMode(!showDevMode)}
            className="text-[11px] font-mono text-slate-400 hover:text-slate-600 inline-flex items-center gap-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <Settings2 className="w-3.5 h-3.5" />
            <span>{showDevMode ? 'Hide QA / Dev Controls' : 'QA / Dev Mode'}</span>
          </button>

          {showDevMode && (
            <div className="mt-3 p-3 bg-white border border-slate-200 rounded-xl shadow-xs space-y-2 text-left animate-fadeIn">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Simulate Gate Pass State:
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Testing Only</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                <button
                  onClick={() => setActiveState('valid')}
                  className={`py-1.5 px-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    activeState === 'valid' ? 'bg-blue-600 text-white shadow-xs font-bold' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  Active
                </button>
                <button
                  onClick={() => setActiveState('used')}
                  className={`py-1.5 px-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    activeState === 'used' ? 'bg-emerald-600 text-white shadow-xs font-bold' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  Approved
                </button>
                <button
                  onClick={() => setActiveState('expired')}
                  className={`py-1.5 px-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    activeState === 'expired' ? 'bg-red-600 text-white shadow-xs font-bold' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  Expired
                </button>
                <button
                  onClick={() => setActiveState('cancelled')}
                  className={`py-1.5 px-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    activeState === 'cancelled' ? 'bg-slate-800 text-white shadow-xs font-bold' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  Cancelled
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </StudentShell>
  );
}
