'use client';

import React from 'react';
import Link from 'next/link';
import { StudentShell } from '@/components/shells/StudentShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { currentStudent, todayMeals, mockBookings } from '@/data/mockData';
import {
  Utensils,
  QrCode,
  Clock,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';

export default function StudentDashboardPage() {
  const nextMeal = todayMeals[1]; // Lunch
  const hasBookedLunch = mockBookings.some((b) => b.mealType === 'Lunch' && b.status === 'Booked');

  const today = new Date();
  const dateStr = today.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const hour = today.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <StudentShell title="Home">
      <div className="space-y-6">
        {/* Greeting Row */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500">{dateStr}</p>
            <h1 className="text-2xl font-bold text-gray-900 mt-0.5">
              {greeting}, {currentStudent.name.split(' ')[0]}
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {currentStudent.hostel} · Room {currentStudent.roomNumber}
            </p>
          </div>
          <Link href="/student/qr">
            <Button variant="outline" size="sm" leftIcon={<QrCode className="w-4 h-4" />}>
              QR Pass
            </Button>
          </Link>
        </div>

        {/* Meal Plan + Next Meal strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Meal Plan Card */}
          <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-5 text-white flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-200" />
                  <span className="text-sm font-medium text-blue-200">Active Subscription</span>
                </div>
                <Badge variant="secondary" size="sm">Active</Badge>
              </div>
              <div className="text-xl font-bold tracking-tight">Standard Monthly Pass</div>
              <p className="text-sm text-blue-200 mt-1">3 Meals/Day · Valid till end of month</p>
            </div>
            <Link href="/student/profile" className="mt-4 flex items-center gap-1 text-sm font-medium text-white/80 hover:text-white transition-colors">
              Manage subscription <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Next Meal Card */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-500">Upcoming meal</span>
              <span className="flex items-center gap-1 text-xs text-amber-600 font-medium bg-amber-50 px-2 py-0.5 rounded-md">
                <Clock className="w-3 h-3" />
                Cutoff in 45m
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-lg font-bold text-gray-900">{nextMeal.title}</p>
                <p className="text-sm text-gray-500">{nextMeal.startTime}–{nextMeal.endTime}</p>
              </div>
              <span className="text-xl font-bold text-gray-900">₹{nextMeal.price}</span>
            </div>
            <div className="mt-4">
              {hasBookedLunch ? (
                <Link href="/student/qr">
                  <Button fullWidth variant="secondary" size="sm" leftIcon={<QrCode className="w-4 h-4" />}>
                    View QR Pass
                  </Button>
                </Link>
              ) : (
                <Link href={`/student/book?meal=${nextMeal.type}`}>
                  <Button fullWidth variant="primary" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
                    Book now
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Today's Meals */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-gray-900">Today&apos;s schedule</h2>
            <Link href="/student/history" className="text-sm text-blue-600 font-medium hover:text-blue-700">
              View history
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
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
                  className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col gap-3 hover:border-gray-300 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center">
                        <Utensils className="w-4 h-4 text-gray-400" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{meal.type}</p>
                        <p className="text-xs text-gray-400">{meal.startTime}–{meal.endTime}</p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-gray-700">₹{meal.price}</span>
                  </div>

                  <p className="text-xs text-gray-500 leading-relaxed">
                    {meal.menuItems.slice(0, 3).join(', ')}
                    {meal.menuItems.length > 3 && ' …'}
                  </p>

                  <div className="border-t border-gray-100 pt-3">
                    {isConsumed ? (
                      <div className="flex items-center gap-1.5 text-sm text-emerald-600 font-medium">
                        <CheckCircle2 className="w-4 h-4" />
                        Consumed
                      </div>
                    ) : isBooked ? (
                      <Link href="/student/qr" className="block">
                        <Button fullWidth variant="secondary" size="sm">
                          View QR Pass
                        </Button>
                      </Link>
                    ) : (
                      <Link href={`/student/book?meal=${meal.type}`} className="block">
                        <Button fullWidth variant="outline" size="sm">
                          Book meal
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
