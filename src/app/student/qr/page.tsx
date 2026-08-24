'use client';

import React, { useState } from 'react';
import { StudentShell } from '@/components/shells/StudentShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { currentStudent, mockQRToken } from '@/data/mockData';
import { QrCode, Clock, CheckCircle2, ShieldAlert, AlertTriangle, XCircle } from 'lucide-react';

export default function StudentQrPage() {
  const [activeState, setActiveState] = useState<'valid' | 'used' | 'expired' | 'cancelled'>('valid');

  return (
    <StudentShell title="Digital Meal Pass QR" showBack>
      <div className="space-y-4 text-center">
        {/* Interactive QR State Switcher Tabs */}
        <div className="p-2 bg-[#eff4ff] border border-[#c7c4d8] rounded-xl space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#464555] block">
            Preview QR State Variations:
          </span>
          <div className="grid grid-cols-4 gap-1">
            <button
              onClick={() => setActiveState('valid')}
              className={`py-1.5 px-1 text-xs font-extrabold rounded-lg transition-all ${
                activeState === 'valid' ? 'bg-[#006c49] text-white shadow' : 'bg-white text-[#0b1c30]'
              }`}
            >
              Valid
            </button>
            <button
              onClick={() => setActiveState('used')}
              className={`py-1.5 px-1 text-xs font-extrabold rounded-lg transition-all ${
                activeState === 'used' ? 'bg-[#d97706] text-white shadow' : 'bg-white text-[#0b1c30]'
              }`}
            >
              Used
            </button>
            <button
              onClick={() => setActiveState('expired')}
              className={`py-1.5 px-1 text-xs font-extrabold rounded-lg transition-all ${
                activeState === 'expired' ? 'bg-[#ba1a1a] text-white shadow' : 'bg-white text-[#0b1c30]'
              }`}
            >
              Expired
            </button>
            <button
              onClick={() => setActiveState('cancelled')}
              className={`py-1.5 px-1 text-xs font-extrabold rounded-lg transition-all ${
                activeState === 'cancelled' ? 'bg-[#777587] text-white shadow' : 'bg-white text-[#0b1c30]'
              }`}
            >
              Cancelled
            </button>
          </div>
        </div>

        {/* VALID STATE */}
        {activeState === 'valid' && (
          <Card variant="qrPass" className="space-y-4 p-4 sm:p-5">
            <div className="flex items-center justify-between border-b border-[#e2e8f0] pb-3">
              <div className="text-left">
                <Badge variant="primary" size="sm">
                  {mockQRToken.mealType} Pass
                </Badge>
                <h3 className="text-base font-extrabold text-[#0b1c30] mt-1">{currentStudent.name}</h3>
                <p className="text-xs text-[#464555]">{currentStudent.rollNumber} • {currentStudent.hostel}</p>
              </div>
              <Badge variant="secondary" icon={<Clock className="w-3 h-3" />}>
                14:32 Left
              </Badge>
            </div>

            {/* Large High-Contrast Scannable QR Container */}
            <div className="p-4 sm:p-6 bg-white border-2 border-[#0b1c30] rounded-2xl flex flex-col items-center justify-center space-y-3 shadow-inner my-2">
              <div className="relative p-4 bg-white border border-[#0b1c30] rounded-xl shadow-sm">
                <svg
                  className="w-56 h-56 sm:w-64 sm:h-64 text-[#0b1c30]"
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
                  <div className="px-3 py-1 bg-[#4f46e5] text-white text-xs font-black rounded-md shadow-lg border border-white">
                    VALID PASS
                  </div>
                </div>
              </div>

              <div className="text-center space-y-1">
                <span className="text-xs font-mono font-bold text-[#0b1c30] tracking-widest uppercase bg-[#f8f9ff] px-3 py-1 rounded-md border border-[#c7c4d8]">
                  {mockQRToken.tokenCode}
                </span>
                <p className="text-xs font-bold text-[#006c49] flex items-center justify-center gap-1.5 pt-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Show QR code to Mess Staff at Station A for entry
                </p>
              </div>
            </div>

            {/* Badges: Payment Status, Booking Status */}
            <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-[#e2e8f0]">
              <div className="p-2 bg-[#f8f9ff] rounded-lg">
                <span className="text-[#777587] block text-[10px]">Payment Status</span>
                <span className="font-bold text-[#006c49]">Wallet Paid</span>
              </div>
              <div className="p-2 bg-[#f8f9ff] rounded-lg">
                <span className="text-[#777587] block text-[10px]">Booking Status</span>
                <span className="font-bold text-[#3525cd]">Confirmed</span>
              </div>
            </div>
          </Card>
        )}

        {/* USED STATE */}
        {activeState === 'used' && (
          <Card className="border-2 border-[#d97706] bg-[#ffd4a4]/20 p-6 space-y-4">
            <div className="w-16 h-16 bg-[#d97706] text-white rounded-full flex items-center justify-center mx-auto shadow-md">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <Badge variant="warning">PASS ALREADY USED</Badge>
              <h3 className="text-xl font-bold text-[#684000]">Token Scanned Previously</h3>
              <p className="text-xs text-[#684000]">
                This QR pass was scanned at Station A on 25 Aug 2026 at 12:45 PM. Single entry allowed.
              </p>
            </div>
          </Card>
        )}

        {/* EXPIRED STATE */}
        {activeState === 'expired' && (
          <Card className="border-2 border-[#ba1a1a] bg-[#ffdad6]/20 p-6 space-y-4">
            <div className="w-16 h-16 bg-[#ba1a1a] text-white rounded-full flex items-center justify-center mx-auto shadow-md">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <Badge variant="error">TOKEN EXPIRED</Badge>
              <h3 className="text-xl font-bold text-[#93000a]">Meal Session Ended</h3>
              <p className="text-xs text-[#ba1a1a]">
                This QR pass expired at 02:30 PM. Session is closed.
              </p>
            </div>
          </Card>
        )}

        {/* CANCELLED STATE */}
        {activeState === 'cancelled' && (
          <Card className="border-2 border-[#777587] bg-[#eff4ff] p-6 space-y-4">
            <div className="w-16 h-16 bg-[#777587] text-white rounded-full flex items-center justify-center mx-auto shadow-md">
              <XCircle className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <Badge variant="neutral">BOOKING CANCELLED</Badge>
              <h3 className="text-xl font-bold text-[#0b1c30]">Pass Cancelled & Refunded</h3>
              <p className="text-xs text-[#464555]">
                This meal booking was cancelled before session cut-off. Refund credited to Mess Wallet.
              </p>
            </div>
          </Card>
        )}
      </div>
    </StudentShell>
  );
}
