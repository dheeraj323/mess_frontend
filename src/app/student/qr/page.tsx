'use client';

import React, { useState } from 'react';
import { StudentShell } from '@/components/shells/StudentShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { currentStudent, mockQRToken } from '@/data/mockData';
import { Clock, CheckCircle2, ShieldAlert, AlertTriangle, XCircle } from 'lucide-react';

export default function StudentQrPage() {
  const [activeState, setActiveState] = useState<'valid' | 'used' | 'expired' | 'cancelled'>('valid');

  return (
    <StudentShell title="Digital Meal Pass QR" showBack>
      <div className="space-y-4 text-center max-w-md mx-auto">
        {/* Interactive QR State Switcher Tabs */}
        <div className="p-2 bg-gray-100 rounded-xl space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 block">
            Preview QR State Variations:
          </span>
          <div className="grid grid-cols-4 gap-1">
            <button
              onClick={() => setActiveState('valid')}
              className={`py-1.5 px-1 text-xs font-semibold rounded-lg transition-all ${
                activeState === 'valid' ? 'bg-emerald-600 text-white shadow' : 'bg-white text-gray-700'
              }`}
            >
              Valid
            </button>
            <button
              onClick={() => setActiveState('used')}
              className={`py-1.5 px-1 text-xs font-semibold rounded-lg transition-all ${
                activeState === 'used' ? 'bg-amber-600 text-white shadow' : 'bg-white text-gray-700'
              }`}
            >
              Used
            </button>
            <button
              onClick={() => setActiveState('expired')}
              className={`py-1.5 px-1 text-xs font-semibold rounded-lg transition-all ${
                activeState === 'expired' ? 'bg-red-600 text-white shadow' : 'bg-white text-gray-700'
              }`}
            >
              Expired
            </button>
            <button
              onClick={() => setActiveState('cancelled')}
              className={`py-1.5 px-1 text-xs font-semibold rounded-lg transition-all ${
                activeState === 'cancelled' ? 'bg-gray-600 text-white shadow' : 'bg-white text-gray-700'
              }`}
            >
              Cancelled
            </button>
          </div>
        </div>

        {/* VALID STATE */}
        {activeState === 'valid' && (
          <Card variant="qrPass" className="space-y-4 p-4 sm:p-5">
            <div className="flex items-center justify-between border-b border-gray-200 pb-3">
              <div className="text-left">
                <Badge variant="primary" size="sm">
                  {mockQRToken.mealType} Pass
                </Badge>
                <h3 className="text-base font-bold text-gray-900 mt-1">{currentStudent.name}</h3>
                <p className="text-xs text-gray-500">{currentStudent.rollNumber} • {currentStudent.hostel}</p>
              </div>
              <Badge variant="secondary" icon={<Clock className="w-3 h-3" />}>
                14:32 Left
              </Badge>
            </div>

            {/* Large High-Contrast Scannable QR Container */}
            <div className="p-4 sm:p-6 bg-white border-2 border-gray-900 rounded-2xl flex flex-col items-center justify-center space-y-3 shadow-inner my-2">
              <div className="relative p-4 bg-white border border-gray-900 rounded-xl shadow-sm">
                <svg
                  className="w-56 h-56 sm:w-64 sm:h-64 text-gray-900"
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
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="px-3 py-1 bg-blue-600 text-white text-xs font-bold rounded-md shadow-lg border border-white">
                    VALID PASS
                  </div>
                </div>
              </div>

              <div className="text-center space-y-1">
                <span className="text-xs font-mono font-bold text-gray-900 tracking-widest uppercase bg-gray-50 px-3 py-1 rounded-md border border-gray-300">
                  {mockQRToken.tokenCode}
                </span>
                <p className="text-xs font-semibold text-emerald-700 flex items-center justify-center gap-1.5 pt-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Show QR code to Mess Staff at Station A for entry
                </p>
              </div>
            </div>

            {/* Badges: Payment Status, Booking Status */}
            <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-gray-200">
              <div className="p-2 bg-gray-50 rounded-lg">
                <span className="text-gray-500 block text-[10px]">Payment Status</span>
                <span className="font-semibold text-emerald-700">Paid Online</span>
              </div>
              <div className="p-2 bg-gray-50 rounded-lg">
                <span className="text-gray-500 block text-[10px]">Booking Status</span>
                <span className="font-semibold text-blue-700">Confirmed</span>
              </div>
            </div>
          </Card>
        )}

        {/* USED STATE */}
        {activeState === 'used' && (
          <Card className="border-2 border-amber-500 bg-amber-50/50 p-6 space-y-4">
            <div className="w-14 h-14 bg-amber-600 text-white rounded-full flex items-center justify-center mx-auto shadow-md">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <Badge variant="warning">PASS ALREADY USED</Badge>
              <h3 className="text-lg font-bold text-amber-900">Token Scanned Previously</h3>
              <p className="text-xs text-amber-800">
                This QR pass was scanned at Station A on 25 Aug 2026 at 12:45 PM. Single entry allowed.
              </p>
            </div>
          </Card>
        )}

        {/* EXPIRED STATE */}
        {activeState === 'expired' && (
          <Card className="border-2 border-red-500 bg-red-50/50 p-6 space-y-4">
            <div className="w-14 h-14 bg-red-600 text-white rounded-full flex items-center justify-center mx-auto shadow-md">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <Badge variant="error">TOKEN EXPIRED</Badge>
              <h3 className="text-lg font-bold text-red-900">Meal Session Ended</h3>
              <p className="text-xs text-red-700">
                This QR pass expired at 02:30 PM. Session is closed.
              </p>
            </div>
          </Card>
        )}

        {/* CANCELLED STATE */}
        {activeState === 'cancelled' && (
          <Card className="border-2 border-gray-400 bg-gray-50 p-6 space-y-4">
            <div className="w-14 h-14 bg-gray-600 text-white rounded-full flex items-center justify-center mx-auto shadow-md">
              <XCircle className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <Badge variant="neutral">BOOKING CANCELLED</Badge>
              <h3 className="text-lg font-bold text-gray-900">Pass Cancelled & Refunded</h3>
              <p className="text-xs text-gray-600">
                This meal booking was cancelled before session cut-off. Refund processed to original payment method.
              </p>
            </div>
          </Card>
        )}
      </div>
    </StudentShell>
  );
}
