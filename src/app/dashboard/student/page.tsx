'use client';

import React from 'react';
import Link from 'next/link';
import { StudentShell } from '@/components/shells/StudentShell';
import { currentStudent, todayMeals, mockBookings } from '@/data/mockData';
import {
  QrCode,
  Clock,
  ArrowRight,
  CheckCircle2,
  Users,
  Bell,
  ChevronRight,
  Check,
  AlertTriangle,
  CalendarCheck,
} from 'lucide-react';

export default function StudentDashboardPage() {
  // Main daily meals excluding snacks
  const displayMeals = todayMeals.filter((m) => m.type !== 'Snack');

  // Filter bookings for current student on today's date
  const studentBookings = mockBookings.filter(
    (b) => b.studentId === currentStudent.id && b.date === '2026-08-25'
  );

  // Next meal is Lunch (index 1)
  const nextMeal = displayMeals[1];
  const nextMealBooking = studentBookings.find((b) => b.mealType === nextMeal.type);
  const isNextMealBooked =
    nextMealBooking?.status === 'Booked' || nextMealBooking?.status === 'Consumed';

  const today = new Date();
  const dateStr = today.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  });

  const bookedCount = studentBookings.filter(
    (b) => (b.status === 'Booked' || b.status === 'Consumed') && b.mealType !== 'Snack'
  ).length;

  return (
    <StudentShell title="Home">
      <div className="max-w-lg mx-auto px-1 space-y-6 pb-10">

        {/* 1. Greeting */}
        <div className="flex items-end justify-between pt-1">
          <div>
            <p className="text-[13px] text-slate-500 font-medium mb-0.5">Good morning</p>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight leading-none">
              {currentStudent.name.split(' ')[0]}
            </h1>
          </div>
          <span className="text-[12px] text-slate-400 font-medium pb-0.5">{dateStr}</span>
        </div>

        {/* 2. Today booking status pills */}
        <div className="flex items-center gap-2">
          <CalendarCheck className="w-4 h-4 text-slate-400 shrink-0" />
          <span className="text-[12px] text-slate-500 font-medium mr-1">Today</span>
          {displayMeals.map((meal) => {
            const booking = studentBookings.find((b) => b.mealType === meal.type);
            const isDone = booking?.status === 'Consumed' || booking?.status === 'Booked';
            return (
              <span
                key={meal.id}
                className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                  isDone
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 text-slate-500 border border-slate-200'
                }`}
              >
                {isDone && <Check className="w-2.5 h-2.5" />}
                {meal.type}
              </span>
            );
          })}
          <span className="ml-auto text-[11px] text-slate-400 font-medium whitespace-nowrap">
            {bookedCount}/{displayMeals.length} booked
          </span>
        </div>

        {/* 3. Next Meal card */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          {/* Solid header bar */}
          <div className="bg-blue-600 px-4 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-blue-200 uppercase tracking-wider">
                Next Meal
              </span>
              <span className="w-1 h-1 rounded-full bg-blue-400" />
              <span className="text-[11px] font-bold text-white uppercase tracking-wider">
                {nextMeal.type}
              </span>
            </div>
            <div className="flex items-center gap-1 text-blue-100 text-[11px] font-medium">
              <Clock className="w-3 h-3" />
              {nextMeal.startTime} – {nextMeal.endTime}
            </div>
          </div>

          {/* Body */}
          <div className="px-4 py-4 space-y-3">
            <div>
              <h2 className="text-[17px] font-bold text-slate-900 leading-snug">
                {nextMeal.title}
              </h2>
              <p className="text-[12px] text-slate-500 mt-1 leading-relaxed">
                {nextMeal.menuItems.join(' · ')}
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-1.5 text-[11px] text-amber-700 font-medium">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                Booking closes in 45 min
              </div>
              {isNextMealBooked ? (
                <Link href="/dashboard/student/qr">
                  <button className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-[13px] font-semibold px-4 py-2 rounded-lg transition-colors shrink-0">
                    <QrCode className="w-4 h-4" />
                    Show QR Pass
                  </button>
                </Link>
              ) : (
                <Link href={`/dashboard/student/book?meal=${nextMeal.type}`}>
                  <button className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-[13px] font-semibold px-4 py-2 rounded-lg transition-colors shrink-0">
                    Book Lunch
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* 4. Today's Meals Timeline */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[13px] font-bold text-slate-800 uppercase tracking-wider">
              Today&apos;s meals
            </h2>
            <Link
              href="/dashboard/student/history"
              className="text-[12px] text-blue-600 font-semibold hover:underline flex items-center gap-0.5"
            >
              History <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm divide-y divide-slate-100">
            {displayMeals.map((meal, idx) => {
              const booking = studentBookings.find((b) => b.mealType === meal.type);
              const isBooked = booking?.status === 'Booked';
              const isConsumed = booking?.status === 'Consumed';
              const isNext = meal.id === nextMeal.id;

              return (
                <div
                  key={meal.id}
                  className={`flex items-center gap-3 px-4 py-3.5 ${
                    isConsumed ? 'opacity-60' : ''
                  } ${isNext ? 'bg-blue-50/50' : ''}`}
                >
                  {/* Status dot */}
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 mt-0.5 self-start ${
                      isConsumed
                        ? 'bg-emerald-500'
                        : isNext
                        ? 'bg-blue-600 animate-pulse'
                        : 'bg-slate-300'
                    }`}
                  />

                  {/* Meal info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className={`text-[13px] font-bold ${isConsumed ? 'text-slate-500' : 'text-slate-900'}`}>
                        {meal.type}
                      </span>
                      <span className="text-[11px] text-slate-400 font-medium">
                        {meal.startTime} – {meal.endTime}
                      </span>
                    </div>
                    <p className={`text-[12px] mt-0.5 truncate ${isConsumed ? 'text-slate-400' : 'text-slate-600'}`}>
                      {meal.title}
                    </p>
                  </div>

                  {/* Action */}
                  <div className="shrink-0">
                    {isConsumed ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                        <CheckCircle2 className="w-3 h-3" />
                        Consumed
                      </span>
                    ) : isBooked ? (
                      <Link href="/dashboard/student/qr">
                        <button className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors">
                          <QrCode className="w-3.5 h-3.5" />
                          View Pass
                        </button>
                      </Link>
                    ) : (
                      <Link href={`/dashboard/student/book?meal=${meal.type}`}>
                        <button className="inline-flex items-center gap-1 text-[12px] font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 px-3 py-1.5 rounded-lg transition-colors">
                          Book
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 5. Info Footer */}
        <div className="space-y-2">
          <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-[12px] text-slate-600 shadow-sm">
            <Users className="w-4 h-4 text-slate-400 shrink-0" />
            <span>
              <span className="font-semibold text-slate-700">Dining hall</span>
              {' · '}Low crowd · 28% capacity
            </span>
          </div>
          <div className="flex items-start gap-2.5 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[12px] text-slate-600">
            <Bell className="w-4 h-4 text-slate-400 shrink-0 mt-px" />
            <p>
              <span className="font-semibold text-slate-700">Notice:</span>{' '}
              Night canteen open until 11:30 PM during end-semester exams.
            </p>
          </div>
        </div>

      </div>
    </StudentShell>
  );
}




