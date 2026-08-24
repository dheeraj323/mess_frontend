'use client';

import React from 'react';
import Link from 'next/link';
import { StudentShell } from '@/components/shells/StudentShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { currentStudent, todayMeals, mockBookings } from '@/data/mockData';
import {
  Utensils,
  QrCode,
  Clock,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
  Calendar,
  AlertCircle,
} from 'lucide-react';

export default function StudentDashboardPage() {
  const nextMeal = todayMeals[1]; // Lunch
  const hasBookedLunch = mockBookings.some((b) => b.mealType === 'Lunch' && b.status === 'Booked');

  const today = new Date();
  const dateStr = today.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <StudentShell title="Home">
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">{dateStr}</span>
              <span className="text-slate-300">·</span>
              <Badge variant="secondary" size="sm">Visvesvaraya Mess</Badge>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Welcome back, {currentStudent.name.split(' ')[0]}
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              {currentStudent.hostel} · Room {currentStudent.roomNumber} · Roll {currentStudent.rollNumber}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/student/qr">
              <Button variant="primary" size="md" leftIcon={<QrCode className="w-4 h-4" />}>
                Open QR Pass
              </Button>
            </Link>
          </div>
        </div>

        {/* 2-Column Overview: Pass Plan & Next Meal */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Pass Subscription Overview (Left 5 Cols) */}
          <div className="lg:col-span-5 bg-slate-900 text-white rounded-xl p-5 flex flex-col justify-between shadow-xs">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pass Subscription</span>
                <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-[11px] font-semibold rounded border border-emerald-500/30">
                  Active
                </span>
              </div>

              <div>
                <h3 className="text-xl font-bold text-white tracking-tight">{currentStudent.mealPlan}</h3>
                <p className="text-xs text-slate-400 mt-0.5">3 Meals Daily · Monthly Auto-Renew</p>
              </div>

              <div className="bg-slate-800/80 rounded-lg p-3 grid grid-cols-2 gap-2 text-xs border border-slate-700">
                <div>
                  <p className="text-slate-400 text-[11px]">Meal Balance</p>
                  <p className="text-base font-bold text-white">72 Meals Left</p>
                </div>
                <div>
                  <p className="text-slate-400 text-[11px]">Mess Warden</p>
                  <p className="font-semibold text-slate-200">Prof. K. Sharma</p>
                </div>
              </div>
            </div>

            <Link
              href="/student/profile"
              className="mt-5 flex items-center justify-between text-xs font-semibold text-slate-300 hover:text-white transition-colors pt-3 border-t border-slate-800"
            >
              <span>View subscription details & billing</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Next Meal Card (Right 7 Cols) */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Upcoming Session</span>
                <span className="inline-flex items-center gap-1.5 text-xs text-amber-800 font-semibold bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-md">
                  <Clock className="w-3.5 h-3.5" />
                  Cutoff in 45 min
                </span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <Badge variant="primary" size="sm" className="mb-1">
                    {nextMeal.type} Session
                  </Badge>
                  <h3 className="text-lg font-bold text-slate-900 tracking-tight">{nextMeal.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{nextMeal.description}</p>
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <span className="text-xl font-bold text-slate-900">₹{nextMeal.price}</span>
                  <span className="block text-[10px] text-slate-400">Included in Pass</span>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Clock className="w-4 h-4 text-slate-400" />
                <span>Serving time: {nextMeal.startTime} – {nextMeal.endTime}</span>
              </div>

              {hasBookedLunch ? (
                <Link href="/student/qr" className="w-full sm:w-auto">
                  <Button variant="secondary" size="md" leftIcon={<QrCode className="w-4 h-4" />}>
                    View Digital Pass
                  </Button>
                </Link>
              ) : (
                <Link href={`/student/book?meal=${nextMeal.type}`} className="w-full sm:w-auto">
                  <Button variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
                    Book Lunch Pass
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Today's Full Schedule Grid */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight">Today's Meal Schedule</h2>
              <p className="text-xs text-slate-500">Visvesvaraya Central Mess Hall</p>
            </div>
            <Link href="/student/history" className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1">
              Booking History <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {todayMeals.map((meal) => {
              const isBooked = mockBookings.some(
                (b) => b.mealType === meal.type && b.status === 'Booked'
              );
              const isConsumed = mockBookings.some(
                (b) => b.mealType === meal.type && b.status === 'Consumed'
              );

              return (
                <div
                  key={meal.id}
                  className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{meal.type}</p>
                        <p className="text-xs text-slate-500">{meal.startTime}–{meal.endTime}</p>
                      </div>
                      <span className="text-sm font-bold text-slate-900">₹{meal.price}</span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {meal.menuItems.join(', ')}
                    </p>
                  </div>

                  <div className="border-t border-slate-100 pt-3">
                    {isConsumed ? (
                      <div className="flex items-center justify-between text-xs font-semibold text-emerald-800 bg-emerald-50 p-2 rounded-lg border border-emerald-200">
                        <span className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Meal Consumed
                        </span>
                        <span className="text-[11px] font-mono text-emerald-700">08:14 AM</span>
                      </div>
                    ) : isBooked ? (
                      <Link href="/student/qr" className="block">
                        <Button fullWidth variant="secondary" size="sm" leftIcon={<QrCode className="w-4 h-4" />}>
                          View Digital Pass
                        </Button>
                      </Link>
                    ) : (
                      <Link href={`/student/book?meal=${meal.type}`} className="block">
                        <Button fullWidth variant="outline" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
                          Book Meal
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </StudentShell>
  );
}


