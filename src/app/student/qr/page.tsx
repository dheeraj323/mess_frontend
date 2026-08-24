'use client';

import React, { useState } from 'react';
import { StudentShell } from '@/components/shells/StudentShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { currentStudent, mockQRToken } from '@/data/mockData';
import { Clock, CheckCircle2, ShieldAlert, AlertTriangle, XCircle, QrCode } from 'lucide-react';

export default function StudentQrPage() {
  const [activeState, setActiveState] = useState<'valid' | 'used' | 'expired' | 'cancelled'>('valid');

  return (
    <StudentShell title="Digital Meal Pass" showBack>
      <div className="space-y-5 max-w-md mx-auto">
        {/* Pass State Simulation Controls */}
        <div className="p-3 bg-white border border-slate-200 rounded-xl shadow-xs space-y-2">
          <span className="text-[11px] font-semibold text-slate-500 block text-center uppercase tracking-wider">
            Simulate Pass Status:
          </span>
          <div className="grid grid-cols-4 gap-1.5">
            <button
              onClick={() => setActiveState('valid')}
              className={`py-1.5 px-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeState === 'valid' ? 'bg-blue-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Valid
            </button>
            <button
              onClick={() => setActiveState('used')}
              className={`py-1.5 px-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeState === 'used' ? 'bg-amber-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Used
            </button>
            <button
              onClick={() => setActiveState('expired')}
              className={`py-1.5 px-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeState === 'expired' ? 'bg-red-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Expired
            </button>
            <button
              onClick={() => setActiveState('cancelled')}
              className={`py-1.5 px-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeState === 'cancelled' ? 'bg-slate-800 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Cancelled
            </button>
          </div>
        </div>

        {/* VALID STATE */}
        {activeState === 'valid' && (
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <Badge variant="primary" size="sm" className="mb-1">
                  {mockQRToken.mealType} Pass
                </Badge>
                <h3 className="text-base font-bold text-slate-900 leading-tight">{currentStudent.name}</h3>
                <p className="text-xs text-slate-500">{currentStudent.rollNumber} · {currentStudent.hostel}</p>
              </div>
              <div className="text-right">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  <Clock className="w-3 h-3" />
                  14:32 Left
                </span>
                <p className="text-[10px] text-slate-400 font-mono mt-1">Visvesvaraya Mess</p>
              </div>
            </div>

            {/* High-Contrast Scannable QR Container */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg flex flex-col items-center justify-center space-y-3">
              <div className="p-3 bg-white border border-slate-300 rounded-lg shadow-xs">
                <svg
                  className="w-48 h-48 sm:w-56 sm:h-56 text-slate-950"
                  viewBox="0 0 100 100"
                  fill="currentColor"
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
              </div>

              <div className="text-center space-y-1">
                <span className="text-xs font-mono font-bold text-slate-900 tracking-wider bg-white px-3 py-1 rounded border border-slate-200 inline-block">
                  {mockQRToken.tokenCode}
                </span>
                <p className="text-xs font-semibold text-emerald-700 flex items-center justify-center gap-1 pt-1">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                  Present QR at Station A turnstile scanner
                </p>
              </div>
            </div>

            {/* Pass Metadata details */}
            <div className="grid grid-cols-2 gap-2 text-xs pt-1">
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Payment</span>
                <span className="font-semibold text-slate-900">Monthly Pass (Paid)</span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Verification</span>
                <span className="font-semibold text-slate-900">Encrypted Token</span>
              </div>
            </div>
          </div>
        )}

        {/* USED STATE */}
        {activeState === 'used' && (
          <Card className="border border-amber-200 bg-amber-50 p-5 space-y-3 text-center rounded-xl">
            <div className="w-12 h-12 bg-amber-600 text-white rounded-full flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <Badge variant="warning">PASS ALREADY CONSUMED</Badge>
              <h3 className="text-base font-bold text-amber-950">Token Scanned Previously</h3>
              <p className="text-xs text-amber-800">
                This QR pass was verified at Station A on 25 Aug 2026 at 12:45 PM. Single meal entry permitted per token.
              </p>
            </div>
          </Card>
        )}

        {/* EXPIRED STATE */}
        {activeState === 'expired' && (
          <Card className="border border-red-200 bg-red-50 p-5 space-y-3 text-center rounded-xl">
            <div className="w-12 h-12 bg-red-600 text-white rounded-full flex items-center justify-center mx-auto">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <Badge variant="error">TOKEN EXPIRED</Badge>
              <h3 className="text-base font-bold text-red-950">Lunch Session Closed</h3>
              <p className="text-xs text-red-800">
                This QR pass expired at 02:30 PM cutoff time. Lunch service is now closed.
              </p>
            </div>
          </Card>
        )}

        {/* CANCELLED STATE */}
        {activeState === 'cancelled' && (
          <Card className="border border-slate-200 bg-slate-100 p-5 space-y-3 text-center rounded-xl">
            <div className="w-12 h-12 bg-slate-600 text-white rounded-full flex items-center justify-center mx-auto">
              <XCircle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <Badge variant="neutral">BOOKING CANCELLED</Badge>
              <h3 className="text-base font-bold text-slate-900">Pass Cancelled</h3>
              <p className="text-xs text-slate-600">
                This meal booking was cancelled prior to cutoff. Refund credited to campus wallet.
              </p>
            </div>
          </Card>
        )}
      </div>
    </StudentShell>
  );
}


