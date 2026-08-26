'use client';

import React from 'react';
import Link from 'next/link';
import { Utensils, ArrowLeft, LayoutDashboard, QrCode, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Typography } from '@/components/ui/Typography';
import { Container } from '@/components/ui/Container';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between font-sans text-slate-900">
      {/* Navigation Header */}
      <header className="bg-white border-b border-slate-200 py-4">
        <Container maxWidth="7xl" className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 text-white rounded-lg flex items-center justify-center font-bold shadow-xs">
              <Utensils className="w-4 h-4" />
            </div>
            <div>
              <Typography variant="h6" color="primary" className="leading-none block font-bold">
                MessPass
              </Typography>
              <Typography variant="caption" color="muted" className="text-[11px] leading-none block mt-0.5 font-mono">
                Campus Dining System
              </Typography>
            </div>
          </Link>
          <Link href="/">
            <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}>
              Return Home
            </Button>
          </Link>
        </Container>
      </header>

      {/* Main 404 Content */}
      <main className="flex-1 flex items-center justify-center py-16 px-4">
        <Container maxWidth="md" className="text-center space-y-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 font-mono text-xl font-bold">
            404
          </div>

          <div className="space-y-2 max-w-lg mx-auto">
            <Typography variant="h2" color="primary" className="font-bold tracking-tight">
              Page Not Located
            </Typography>
            <Typography variant="body" color="muted" className="leading-relaxed">
              The requested mess hall route or digital pass directory does not exist or has been relocated.
            </Typography>
          </div>

          {/* Quick Direct Routing Options */}
          <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl mx-auto text-left">
            <Link
              href="/dashboard/student"
              className="p-4 bg-white border border-slate-200 rounded-lg hover:border-blue-300 hover:shadow-xs transition-all group"
            >
              <div className="flex items-center gap-2 mb-1.5 text-blue-600">
                <LayoutDashboard className="w-4 h-4" />
                <span className="text-xs font-bold text-slate-900 group-hover:text-blue-600">Student Portal</span>
              </div>
              <p className="text-[12px] text-slate-500">View active pass, book upcoming sessions.</p>
            </Link>

            <Link
              href="/dashboard/staff/scanner"
              className="p-4 bg-white border border-slate-200 rounded-lg hover:border-blue-300 hover:shadow-xs transition-all group"
            >
              <div className="flex items-center gap-2 mb-1.5 text-blue-600">
                <QrCode className="w-4 h-4" />
                <span className="text-xs font-bold text-slate-900 group-hover:text-blue-600">Gate Terminal</span>
              </div>
              <p className="text-[12px] text-slate-500">Scan student QR code entry passes.</p>
            </Link>

            <Link
              href="/dashboard/admin"
              className="p-4 bg-white border border-slate-200 rounded-lg hover:border-blue-300 hover:shadow-xs transition-all group"
            >
              <div className="flex items-center gap-2 mb-1.5 text-blue-600">
                <ShieldCheck className="w-4 h-4" />
                <span className="text-xs font-bold text-slate-900 group-hover:text-blue-600">Warden Console</span>
              </div>
              <p className="text-[12px] text-slate-500">Manage headcount & meal schedules.</p>
            </Link>
          </div>

          <div className="pt-4">
            <Link href="/">
              <Button variant="primary" size="md" leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Back to Homepage
              </Button>
            </Link>
          </div>
        </Container>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-500 font-mono">
        <Container maxWidth="7xl" className="flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Visvesvaraya, Sarojini & Bhabha Mess Halls</span>
          <span>© 2026 MessPass Campus Infrastructure</span>
        </Container>
      </footer>
    </div>
  );
}
