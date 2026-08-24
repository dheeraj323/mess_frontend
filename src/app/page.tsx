'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  QrCode,
  Utensils,
  BarChart3,
  Users,
  ShieldCheck,
  Clock,
  MapPin,
  CheckCircle2,
  Calendar,
  CreditCard,
  ChefHat,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { todayMeals } from '@/data/mockData';

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      {/* Top Header Navigation */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 text-white rounded-lg flex items-center justify-center font-bold">
              <Utensils className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-slate-900 text-base tracking-tight leading-none block">
                MessPass
              </span>
              <span className="text-[11px] font-medium text-slate-500 leading-none block mt-0.5">
                Campus Dining Management
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600">
            <Link href="/student/dashboard" className="hover:text-blue-600 transition-colors">
              Student Portal
            </Link>
            <Link href="/staff/scanner" className="hover:text-blue-600 transition-colors">
              Staff Gate Terminal
            </Link>
            <Link href="/admin/dashboard" className="hover:text-blue-600 transition-colors">
              Admin Console
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/student/login">
              <Button variant="outline" size="sm">
                Sign In
              </Button>
            </Link>
            <Link href="/student/dashboard">
              <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Open Student App
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-slate-100 border border-slate-200 rounded-md text-xs font-medium text-slate-700">
                <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>Operating at Visvesvaraya, Sarojini & Bhabha Mess Halls</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight leading-tight">
                Hostel meal booking and digital entry passes for campus dining.
              </h1>

              <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                MessPass replaces paper meal coupons with verifiable QR passes. Students reserve daily meals in advance, kitchen staff manage exact headcount, and turnstiles validate passes instantly.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link href="/student/dashboard">
                  <Button variant="primary" size="lg" leftIcon={<Utensils className="w-4 h-4" />}>
                    Student Meal Booking
                  </Button>
                </Link>
                <Link href="/staff/scanner">
                  <Button variant="secondary" size="lg" leftIcon={<QrCode className="w-4 h-4" />}>
                    Staff Turnstile Terminal
                  </Button>
                </Link>
                <Link href="/admin/dashboard">
                  <Button variant="outline" size="lg" leftIcon={<BarChart3 className="w-4 h-4" />}>
                    Warden Overview
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right Asymmetric Information Panel */}
            <div className="lg:col-span-5">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Today's Active Schedule
                  </span>
                  <Badge variant="secondary">Station A Open</Badge>
                </div>

                <div className="space-y-2.5">
                  {todayMeals.map((meal) => (
                    <div
                      key={meal.id}
                      className="p-3 bg-white border border-slate-200 rounded-lg flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{meal.type}</span>
                          <span className="text-slate-400">·</span>
                          <span className="text-slate-500">{meal.startTime} - {meal.endTime}</span>
                        </div>
                        <p className="text-slate-500 text-[11px] mt-0.5 truncate max-w-[200px]">
                          {meal.menuItems.slice(0, 2).join(', ')}
                        </p>
                      </div>
                      <span className="font-bold text-slate-900 shrink-0">₹{meal.price}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                  <span>Booking Cut-off Rule</span>
                  <span className="font-semibold text-slate-700">45 minutes prior to session</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Campus Dining Operations */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-12">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            How MessPass coordinates campus meal operations
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            A three-way system ensuring students get served on time while kitchen teams minimize food wastage through accurate advance headcount.
          </p>
        </div>

        {/* 3 Role Sections in Editorial Two-Column Format */}
        <div className="space-y-8">
          {/* 1. Student Section */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8">
            <div className="grid md:grid-cols-12 gap-8 items-start">
              <div className="md:col-span-5 space-y-3">
                <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">1. Resident Student Portal</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Hostel residents can reserve breakfast, lunch, snacks, or dinner up to 48 hours in advance, view daily menus, and store dynamic QR tokens on their phone.
                </p>
                <div className="pt-2">
                  <Link href="/student/dashboard">
                    <Button variant="outline" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                      Explore Student Interface
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="md:col-span-7 bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3 text-xs">
                <p className="font-semibold text-slate-700 uppercase tracking-wider text-[11px]">Key Resident Features</p>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="bg-white p-3 rounded-md border border-slate-200 space-y-1">
                    <p className="font-bold text-slate-900">Flexible Daily Booking</p>
                    <p className="text-slate-500 text-[11px]">Book individual sessions or opt for semester monthly passes with roll-over allowance.</p>
                  </div>
                  <div className="bg-white p-3 rounded-md border border-slate-200 space-y-1">
                    <p className="font-bold text-slate-900">One-Tap Pass Generation</p>
                    <p className="text-slate-500 text-[11px]">Scannable high-contrast QR code generated instantly upon meal confirmation.</p>
                  </div>
                  <div className="bg-white p-3 rounded-md border border-slate-200 space-y-1">
                    <p className="font-bold text-slate-900">Dietary & Menu Details</p>
                    <p className="text-slate-500 text-[11px]">Full breakdown of thali items, allergens, and special Sunday feast menus.</p>
                  </div>
                  <div className="bg-white p-3 rounded-md border border-slate-200 space-y-1">
                    <p className="font-bold text-slate-900">Cancellation Window</p>
                    <p className="text-slate-500 text-[11px]">Cancel before the 45-minute cut-off for automated hostel wallet refund.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Staff Turnstile Terminal Section */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8">
            <div className="grid md:grid-cols-12 gap-8 items-start">
              <div className="md:col-span-5 space-y-3">
                <div className="w-8 h-8 bg-emerald-50 text-emerald-700 rounded-lg flex items-center justify-center">
                  <QrCode className="w-4 h-4" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">2. Gate Turnstile Verification</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Mess hall staff use an offline-capable camera terminal to scan student QR codes at the entry turnstiles, preventing duplicate entries and unauthorized dining.
                </p>
                <div className="pt-2">
                  <Link href="/staff/scanner">
                    <Button variant="outline" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                      Open Staff Terminal
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="md:col-span-7 bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3 text-xs">
                <p className="font-semibold text-slate-700 uppercase tracking-wider text-[11px]">Verification Controls</p>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="bg-white p-3 rounded-md border border-slate-200 space-y-1">
                    <p className="font-bold text-slate-900">Rapid Scan Latency</p>
                    <p className="text-slate-500 text-[11px]">Sub-second cryptographic verification to prevent queue bottlenecks during peak meal hours.</p>
                  </div>
                  <div className="bg-white p-3 rounded-md border border-slate-200 space-y-1">
                    <p className="font-bold text-slate-900">Clear Access Modals</p>
                    <p className="text-slate-500 text-[11px]">High-contrast visual feedback clearly indicating valid pass vs duplicate token reuse.</p>
                  </div>
                  <div className="bg-white p-3 rounded-md border border-slate-200 space-y-1">
                    <p className="font-bold text-slate-900">Manual Code Fallback</p>
                    <p className="text-slate-500 text-[11px]">Numerical code lookup for students with damaged phone screens or low battery.</p>
                  </div>
                  <div className="bg-white p-3 rounded-md border border-slate-200 space-y-1">
                    <p className="font-bold text-slate-900">Session Audit Logs</p>
                    <p className="text-slate-500 text-[11px]">Timestamped record of all successful admissions and denied entry attempts.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Administration & Wastage Analytics */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8">
            <div className="grid md:grid-cols-12 gap-8 items-start">
              <div className="md:col-span-5 space-y-3">
                <div className="w-8 h-8 bg-slate-100 text-slate-700 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-4 h-4" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">3. Wardens & Kitchen Administration</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Mess managers and chief wardens monitor headcounts in real-time, adjust meal pricing, track daily food surplus/wastage, and generate monthly accounting audits.
                </p>
                <div className="pt-2">
                  <Link href="/admin/dashboard">
                    <Button variant="outline" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                      Open Admin Console
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="md:col-span-7 bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3 text-xs">
                <p className="font-semibold text-slate-700 uppercase tracking-wider text-[11px]">Administrative Tools</p>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="bg-white p-3 rounded-md border border-slate-200 space-y-1">
                    <p className="font-bold text-slate-900">Demand Forecasting</p>
                    <p className="text-slate-500 text-[11px]">Accurate headcount predictions provided to kitchen contractors prior to prep time.</p>
                  </div>
                  <div className="bg-white p-3 rounded-md border border-slate-200 space-y-1">
                    <p className="font-bold text-slate-900">Menu & Price Controls</p>
                    <p className="text-slate-500 text-[11px]">Manage rotating weekly meal menus, special guest charges, and rebate policies.</p>
                  </div>
                  <div className="bg-white p-3 rounded-md border border-slate-200 space-y-1">
                    <p className="font-bold text-slate-900">Student Account Ledger</p>
                    <p className="text-slate-500 text-[11px]">Reconcile hostel dues, digital payment receipts, and monthly mess rebates.</p>
                  </div>
                  <div className="bg-white p-3 rounded-md border border-slate-200 space-y-1">
                    <p className="font-bold text-slate-900">Wastage Reports</p>
                    <p className="text-slate-500 text-[11px]">Compare prepared food portions against actual turnstile attendance to curb excess.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pb-8 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 bg-blue-600 text-white rounded-md flex items-center justify-center font-bold">
                <Utensils className="w-3.5 h-3.5" />
              </div>
              <span className="font-bold text-slate-900 text-sm">
                MessPass · University Campus Dining System
              </span>
            </div>

            <div className="flex items-center gap-6 text-xs text-slate-600 font-medium">
              <Link href="/student/dashboard" className="hover:text-slate-900">Student Portal</Link>
              <Link href="/staff/scanner" className="hover:text-slate-900">Turnstile Scanner</Link>
              <Link href="/admin/dashboard" className="hover:text-slate-900">Admin Console</Link>
              <Link href="/admin/reports" className="hover:text-slate-900">Reports</Link>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>Institutional dining deployment for hostel campus residents.</p>
            <p>© 2026 Campus Hostel Mess Administration. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}


