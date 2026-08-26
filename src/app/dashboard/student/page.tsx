'use client';

import React from 'react';
import Link from 'next/link';
import { StudentShell } from '@/components/shells/StudentShell';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Typography } from '@/components/ui/Typography';
import { Card } from '@/components/ui/Card';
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
      <div className="max-w-lg mx-auto px-1 page-sections pb-10">

        {/* 1. Greeting */}
        <div className="flex items-end justify-between pt-1">
          <div>
            <Typography variant="caption" color="muted" className="font-medium mb-0.5 block">
              Good morning
            </Typography>
            <Typography variant="h2" color="primary" className="tracking-tight leading-none">
              {currentStudent.name.split(' ')[0]}
            </Typography>
          </div>
          <Typography variant="caption" color="subtle" className="pb-0.5">
            {dateStr}
          </Typography>
        </div>

        {/* 2. Today booking status pills */}
        <div className="flex items-center gap-2">
          <CalendarCheck className="w-4 h-4 text-slate-400 shrink-0" />
          <Typography variant="caption" color="muted" className="font-medium mr-1">
            Today
          </Typography>
          {displayMeals.map((meal) => {
            const booking = studentBookings.find((b) => b.mealType === meal.type);
            const isDone = booking?.status === 'Consumed' || booking?.status === 'Booked';
            return (
              <Badge
                key={meal.id}
                variant={isDone ? 'secondary' : 'neutral'}
                size="sm"
              >
                {isDone && <Check className="w-2.5 h-2.5" />}
                {meal.type}
              </Badge>
            );
          })}
          <Typography variant="caption" color="subtle" className="ml-auto whitespace-nowrap">
            {bookedCount}/{displayMeals.length} booked
          </Typography>
        </div>

        {/* 3. Next Meal card */}
        <Card className="overflow-hidden p-0">
          {/* Solid header bar */}
          <div className="bg-blue-600 px-5 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Typography variant="caption" color="inverse" className="font-bold uppercase tracking-wider opacity-70">
                Next Meal
              </Typography>
              <span className="w-1 h-1 rounded-full bg-blue-400" />
              <Typography variant="caption" color="inverse" className="font-bold uppercase tracking-wider">
                {nextMeal.type}
              </Typography>
            </div>
            <div className="flex items-center gap-1 text-blue-100">
              <Clock className="w-3 h-3" />
              <Typography variant="caption" color="inverse" className="opacity-80">
                {nextMeal.startTime} – {nextMeal.endTime}
              </Typography>
            </div>
          </div>

          {/* Body */}
          <div className="px-5 py-5 space-y-3">
            <div>
              <Typography variant="h4" color="primary" className="leading-snug">
                {nextMeal.title}
              </Typography>
              <Typography variant="caption" color="muted" className="mt-1 block leading-relaxed">
                {nextMeal.menuItems.join(' · ')}
              </Typography>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <Typography variant="caption" color="warning" className="font-medium">
                  Booking closes in 45 min
                </Typography>
              </div>
              {isNextMealBooked ? (
                <Link href="/dashboard/student/qr">
                  <Button variant="primary" size="sm" leftIcon={<QrCode className="w-4 h-4" />}>
                    Show QR Pass
                  </Button>
                </Link>
              ) : (
                <Link href={`/dashboard/student/book?meal=${nextMeal.type}`}>
                  <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                    Book Lunch
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </Card>

        {/* 4. Today's Meals Timeline */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <Typography variant="label" color="muted">
              Today&apos;s meals
            </Typography>
            <Link
              href="/dashboard/student/history"
              className="text-blue-600 hover:underline flex items-center gap-0.5"
            >
              <Typography variant="caption" color="info" className="font-semibold">
                History
              </Typography>
              <ChevronRight className="w-3.5 h-3.5 text-blue-600" />
            </Link>
          </div>

          <Card className="overflow-hidden p-0 divide-y divide-slate-100">
            {displayMeals.map((meal) => {
              const booking = studentBookings.find((b) => b.mealType === meal.type);
              const isBooked = booking?.status === 'Booked';
              const isConsumed = booking?.status === 'Consumed';
              const isNext = meal.id === nextMeal.id;

              return (
                <div
                  key={meal.id}
                  className={`flex items-center gap-3 px-5 py-3.5 ${
                    isConsumed ? 'opacity-60' : ''
                  } ${isNext ? 'bg-blue-50/50' : ''}`}
                >
                  {/* Status dot */}
                  <span
                    className={`status-dot mt-0.5 self-start ${
                      isConsumed
                        ? 'status-dot--success'
                        : isNext
                        ? 'status-dot--primary animate-pulse'
                        : 'status-dot--muted'
                    }`}
                  />

                  {/* Meal info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2">
                      <Typography variant="body-small" color={isConsumed ? 'muted' : 'primary'} className="font-bold">
                        {meal.type}
                      </Typography>
                      <Typography variant="caption" color="subtle" className="font-medium">
                        {meal.startTime} – {meal.endTime}
                      </Typography>
                    </div>
                    <Typography variant="caption" color={isConsumed ? 'subtle' : 'muted'} className="mt-0.5 truncate block">
                      {meal.title}
                    </Typography>
                  </div>

                  {/* Action */}
                  <div className="shrink-0">
                    {isConsumed ? (
                      <Badge variant="secondary" size="sm">
                        <CheckCircle2 className="w-3 h-3" />
                        Consumed
                      </Badge>
                    ) : isBooked ? (
                      <Link href="/dashboard/student/qr">
                        <Button variant="tertiary" size="sm" leftIcon={<QrCode className="w-3.5 h-3.5" />}>
                          View Pass
                        </Button>
                      </Link>
                    ) : (
                      <Link href={`/dashboard/student/book?meal=${meal.type}`}>
                        <Button variant="outline" size="sm" rightIcon={<ArrowRight className="w-3 h-3" />}>
                          Book
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </Card>
        </div>

        {/* 5. Info Footer */}
        <div className="space-y-2">
          <Card className="flex items-center gap-2.5 p-3">
            <Users className="w-4 h-4 text-slate-400 shrink-0" />
            <Typography variant="caption" color="muted">
              <Typography as="span" variant="caption" color="secondary" className="font-semibold">Dining hall</Typography>
              {' · '}Low crowd · 28% capacity
            </Typography>
          </Card>
          <Card variant="muted" className="flex items-start gap-2.5 p-3">
            <Bell className="w-4 h-4 text-slate-400 shrink-0 mt-px" />
            <Typography variant="caption" color="muted">
              <Typography as="span" variant="caption" color="secondary" className="font-semibold">Notice:</Typography>{' '}
              Night canteen open until 11:30 PM during end-semester exams.
            </Typography>
          </Card>
        </div>

      </div>
    </StudentShell>
  );
}
