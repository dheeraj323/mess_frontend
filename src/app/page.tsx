'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Show, useUser, useClerk } from '@clerk/nextjs';
import {
  ArrowRight,
  QrCode,
  Utensils,
  BarChart3,
  Users,
  MapPin,
  LayoutDashboard,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Typography } from '@/components/ui/Typography';
import { Container } from '@/components/ui/Container';

function UserAvatarDropdown() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initials = user
    ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() || user.primaryEmailAddress?.emailAddress?.[0]?.toUpperCase() || '?'
    : '?';

  const handleSignOut = async () => {
    setOpen(false);
    await signOut({ redirectUrl: '/login' });
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-full p-0.5 pr-2 hover:bg-slate-100 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        {user?.imageUrl ? (
          <img
            src={user.imageUrl}
            alt={user.fullName ?? 'User avatar'}
            className="w-8 h-8 rounded-full object-cover border-2 border-slate-200"
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold border-2 border-slate-200">
            {initials}
          </div>
        )}
        <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150">
          {/* User info header */}
          <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
            <div className="flex items-center gap-3">
              {user?.imageUrl ? (
                <img
                  src={user.imageUrl}
                  alt={user.fullName ?? 'User avatar'}
                  className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-xs"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold border-2 border-white shadow-xs">
                  {initials}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {user?.fullName || 'User'}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {user?.primaryEmailAddress?.emailAddress || ''}
                </p>
              </div>
            </div>
          </div>

          {/* Menu items */}
          <div className="py-1.5">
            <Link
              href="/dashboard/student"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      {/* Top Header Navigation */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-xs">
        <Container maxWidth="7xl" className="h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 text-white rounded-lg flex items-center justify-center font-bold shadow-xs">
              <Utensils className="w-4 h-4" />
            </div>
            <div>
              <Typography variant="h6" color="primary" className="leading-none block font-bold">
                MessPass
              </Typography>
              <Typography variant="caption" color="muted" className="text-[11px] leading-none block mt-0.5">
                Campus Dining Management
              </Typography>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600">
            <Link href="/dashboard/student" className="hover:text-blue-600 transition-colors">
              Student Portal
            </Link>
            <Link href="/dashboard/staff/scanner" className="hover:text-blue-600 transition-colors">
              Staff Gate Terminal
            </Link>
            <Link href="/dashboard/admin" className="hover:text-blue-600 transition-colors">
              Admin Console
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Show when="signed-out">
              <Link href="/login">
                <Button variant="outline" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link href="/login?mode=signup">
                <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                  Sign Up
                </Button>
              </Link>
            </Show>
            <Show when="signed-in">
              <UserAvatarDropdown />
            </Show>
          </div>
        </Container>
      </header>

      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <Container maxWidth="7xl" className="py-16 sm:py-20">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-slate-100 border border-slate-200 rounded-md text-xs font-medium text-slate-700">
                <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>Operating at Visvesvaraya, Sarojini & Bhabha Mess Halls</span>
              </div>

              <Typography variant="h1" color="primary" className="tracking-tight leading-tight">
                Hostel meal booking and digital entry passes for campus dining.
              </Typography>

              <Typography variant="body" color="secondary" className="leading-relaxed max-w-xl">
                MessPass replaces paper meal coupons with verifiable QR passes. Students reserve daily meals in advance, kitchen staff manage exact headcount, and turnstiles validate passes instantly.
              </Typography>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link href="/dashboard/student">
                  <Button variant="primary" size="lg" leftIcon={<Utensils className="w-4 h-4" />}>
                    Student Meal Booking
                  </Button>
                </Link>
                <Link href="/dashboard/staff/scanner">
                  <Button variant="secondary" size="lg" leftIcon={<QrCode className="w-4 h-4" />}>
                    Staff Turnstile Terminal
                  </Button>
                </Link>
                <Link href="/dashboard/admin">
                  <Button variant="outline" size="lg" leftIcon={<BarChart3 className="w-4 h-4" />}>
                    Warden Overview
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right Asymmetric Information Panel */}
            <div className="lg:col-span-5">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4 shadow-xs">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <Typography variant="label" color="muted">
                    Today's Active Schedule
                  </Typography>
                  <Badge variant="secondary">Station A Open</Badge>
                </div>

                <div className="space-y-2.5">
                  {[
                    { id: 1, type: 'Breakfast', startTime: '07:30 AM', endTime: '09:30 AM', title: 'South Indian Breakfast' },
                    { id: 2, type: 'Lunch', startTime: '12:30 PM', endTime: '02:30 PM', title: 'North Indian Deluxe Thali' },
                    { id: 3, type: 'Snack', startTime: '05:00 PM', endTime: '06:30 PM', title: 'Evening Refreshment' },
                    { id: 4, type: 'Dinner', startTime: '07:30 PM', endTime: '09:30 PM', title: 'Royal Dinner Feast' },
                  ].map((meal) => (
                    <div
                      key={meal.id}
                      className="p-3 bg-white border border-slate-200 rounded-lg flex items-center justify-between gap-3 text-xs shadow-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <Typography variant="h6" color="primary" className="font-bold">
                            {meal.type}
                          </Typography>
                          <span className="text-slate-400">·</span>
                          <Typography variant="caption" color="muted">
                            {meal.startTime} - {meal.endTime}
                          </Typography>
                        </div>
                        <Typography variant="caption" color="muted" className="mt-0.5 truncate max-w-[200px] block">
                          {meal.title}
                        </Typography>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                  <Typography variant="caption" color="muted">
                    Booking Cut-off Rule
                  </Typography>
                  <Typography variant="caption" color="secondary" className="font-semibold">
                    45 minutes prior to session
                  </Typography>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Key Campus Dining Operations */}
      <Container maxWidth="7xl" className="py-16 space-y-12">
        <div>
          <Typography variant="h2" color="primary">
            How MessPass coordinates campus meal operations
          </Typography>
          <Typography variant="body-small" color="muted" className="mt-1 max-w-2xl">
            A three-way system ensuring students get served on time while kitchen teams minimize food wastage through accurate advance headcount.
          </Typography>
        </div>

        {/* 3 Role Sections */}
        <div className="space-y-8">
          {/* 1. Student Section */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8 shadow-xs">
            <div className="grid md:grid-cols-12 gap-8 items-start">
              <div className="md:col-span-5 space-y-3">
                <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
                <Typography variant="h3" color="primary">
                  1. Resident Student Portal
                </Typography>
                <Typography variant="body-small" color="secondary" className="leading-relaxed">
                  Hostel residents can reserve breakfast, lunch, snacks, or dinner up to 48 hours in advance, view daily menus, and store dynamic QR tokens on their phone.
                </Typography>
                <div className="pt-2">
                  <Link href="/dashboard/student">
                    <Button variant="outline" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                      Explore Student Interface
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="md:col-span-7 bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3 text-xs">
                <Typography variant="label" color="muted">
                  Key Resident Features
                </Typography>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="bg-white p-3 rounded-md border border-slate-200 space-y-1">
                    <Typography variant="h6" color="primary">Flexible Daily Booking</Typography>
                    <Typography variant="caption" color="muted" className="block">Book individual sessions or opt for semester monthly passes with roll-over allowance.</Typography>
                  </div>
                  <div className="bg-white p-3 rounded-md border border-slate-200 space-y-1">
                    <Typography variant="h6" color="primary">One-Tap Pass Generation</Typography>
                    <Typography variant="caption" color="muted" className="block">Scannable high-contrast QR code generated instantly upon meal confirmation.</Typography>
                  </div>
                  <div className="bg-white p-3 rounded-md border border-slate-200 space-y-1">
                    <Typography variant="h6" color="primary">Dietary & Menu Details</Typography>
                    <Typography variant="caption" color="muted" className="block">Full breakdown of thali items, allergens, and special Sunday feast menus.</Typography>
                  </div>
                  <div className="bg-white p-3 rounded-md border border-slate-200 space-y-1">
                    <Typography variant="h6" color="primary">Cancellation Window</Typography>
                    <Typography variant="caption" color="muted" className="block">Cancel before the 45-minute cut-off for automated hostel wallet refund.</Typography>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Staff Turnstile Terminal Section */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8 shadow-xs">
            <div className="grid md:grid-cols-12 gap-8 items-start">
              <div className="md:col-span-5 space-y-3">
                <div className="w-8 h-8 bg-emerald-50 text-emerald-700 rounded-lg flex items-center justify-center">
                  <QrCode className="w-4 h-4" />
                </div>
                <Typography variant="h3" color="primary">
                  2. Gate Turnstile Verification
                </Typography>
                <Typography variant="body-small" color="secondary" className="leading-relaxed">
                  Mess hall staff use an offline-capable camera terminal to scan student QR codes at the entry turnstiles, preventing duplicate entries and unauthorized dining.
                </Typography>
                <div className="pt-2">
                  <Link href="/dashboard/staff/scanner">
                    <Button variant="outline" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                      Open Staff Terminal
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="md:col-span-7 bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3 text-xs">
                <Typography variant="label" color="muted">
                  Verification Controls
                </Typography>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="bg-white p-3 rounded-md border border-slate-200 space-y-1">
                    <Typography variant="h6" color="primary">Rapid Scan Latency</Typography>
                    <Typography variant="caption" color="muted" className="block">Sub-second cryptographic verification to prevent queue bottlenecks during peak meal hours.</Typography>
                  </div>
                  <div className="bg-white p-3 rounded-md border border-slate-200 space-y-1">
                    <Typography variant="h6" color="primary">Clear Access Modals</Typography>
                    <Typography variant="caption" color="muted" className="block">High-contrast visual feedback clearly indicating valid pass vs duplicate token reuse.</Typography>
                  </div>
                  <div className="bg-white p-3 rounded-md border border-slate-200 space-y-1">
                    <Typography variant="h6" color="primary">Manual Code Fallback</Typography>
                    <Typography variant="caption" color="muted" className="block">Numerical code lookup for students with damaged phone screens or low battery.</Typography>
                  </div>
                  <div className="bg-white p-3 rounded-md border border-slate-200 space-y-1">
                    <Typography variant="h6" color="primary">Session Audit Logs</Typography>
                    <Typography variant="caption" color="muted" className="block">Timestamped record of all successful admissions and denied entry attempts.</Typography>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Administration & Wastage Analytics */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8 shadow-xs">
            <div className="grid md:grid-cols-12 gap-8 items-start">
              <div className="md:col-span-5 space-y-3">
                <div className="w-8 h-8 bg-slate-100 text-slate-700 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-4 h-4" />
                </div>
                <Typography variant="h3" color="primary">
                  3. Wardens & Kitchen Administration
                </Typography>
                <Typography variant="body-small" color="secondary" className="leading-relaxed">
                  Mess managers and chief wardens monitor headcounts in real-time, adjust meal pricing, track daily food surplus/wastage, and generate monthly accounting audits.
                </Typography>
                <div className="pt-2">
                  <Link href="/dashboard/admin">
                    <Button variant="outline" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                      Open Admin Console
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="md:col-span-7 bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3 text-xs">
                <Typography variant="label" color="muted">
                  Administrative Tools
                </Typography>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="bg-white p-3 rounded-md border border-slate-200 space-y-1">
                    <Typography variant="h6" color="primary">Demand Forecasting</Typography>
                    <Typography variant="caption" color="muted" className="block">Accurate headcount predictions provided to kitchen contractors prior to prep time.</Typography>
                  </div>
                  <div className="bg-white p-3 rounded-md border border-slate-200 space-y-1">
                    <Typography variant="h6" color="primary">Menu & Price Controls</Typography>
                    <Typography variant="caption" color="muted" className="block">Manage rotating weekly meal menus, special guest charges, and rebate policies.</Typography>
                  </div>
                  <div className="bg-white p-3 rounded-md border border-slate-200 space-y-1">
                    <Typography variant="h6" color="primary">Student Account Ledger</Typography>
                    <Typography variant="caption" color="muted" className="block">Reconcile hostel dues, digital payment receipts, and monthly mess rebates.</Typography>
                  </div>
                  <div className="bg-white p-3 rounded-md border border-slate-200 space-y-1">
                    <Typography variant="h6" color="primary">Wastage Reports</Typography>
                    <Typography variant="caption" color="muted" className="block">Compare prepared food portions against actual turnstile attendance to curb excess.</Typography>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-12">
        <Container maxWidth="7xl">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pb-8 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 bg-blue-600 text-white rounded-md flex items-center justify-center font-bold">
                <Utensils className="w-3.5 h-3.5" />
              </div>
              <Typography variant="body-small" color="primary" className="font-bold">
                MessPass · University Campus Dining System
              </Typography>
            </div>

            <div className="flex items-center gap-6 text-xs text-slate-600 font-medium">
              <Link href="/dashboard/student" className="hover:text-slate-900">Student Portal</Link>
              <Link href="/dashboard/staff/scanner" className="hover:text-slate-900">Turnstile Scanner</Link>
              <Link href="/dashboard/admin" className="hover:text-slate-900">Admin Console</Link>
              <Link href="/dashboard/admin/reports" className="hover:text-slate-900">Reports</Link>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <Typography variant="caption" color="muted">
              Institutional dining deployment for hostel campus residents.
            </Typography>
            <Typography variant="caption" color="muted">
              © 2026 Campus Hostel Mess Administration. All rights reserved.
            </Typography>
          </div>
        </Container>
      </footer>
    </div>
  );
}
