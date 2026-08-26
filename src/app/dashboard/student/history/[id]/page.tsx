'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { StudentShell } from '@/components/shells/StudentShell';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { mockBookings, todayMeals } from '@/data/mockData';
import { Calendar, Clock, QrCode, ArrowLeft, MapPin } from 'lucide-react';

export default function StudentHistoryDetailPage() {
  const params = useParams();
  const bookingId = (params?.id as string) || 'bk_901';
  const booking = mockBookings.find((b) => b.id === bookingId) || mockBookings[0];
  const meal = todayMeals.find((m) => m.type === booking.mealType) || todayMeals[1];

  return (
    <StudentShell title="Booking Details" showBack>
      <div className="space-y-4">
        <Card className="border-t-4 border-t-blue-600 space-y-4">
          <CardHeader
            title={`${booking.mealType} Pass Details`}
            subtitle={`Ref: ${booking.bookingRef}`}
            action={
              <Badge variant={booking.status === 'Booked' ? 'secondary' : 'neutral'}>
                {booking.status}
              </Badge>
            }
          />

          <CardContent className="space-y-4 pt-1 text-xs">
            {/* Venue & Timing Grid */}
            <div className="p-3.5 bg-gray-50 border border-gray-200 rounded-xl space-y-2">
              <div className="flex items-center gap-2 font-semibold text-gray-900">
                <Calendar className="w-4 h-4 text-blue-600" />
                <span>Date: {booking.date}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Clock className="w-4 h-4 text-blue-600" />
                <span>Session: {meal.startTime} - {meal.endTime}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <MapPin className="w-4 h-4 text-blue-600" />
                <span>Venue: Main Mess Hall - Station A</span>
              </div>
            </div>

            {/* Menu Items */}
            <div className="space-y-1.5">
              <span className="block font-semibold text-gray-700 uppercase text-[11px] tracking-wider">
                Included Items
              </span>
              <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl font-medium text-gray-900">
                {meal.menuItems.join(' • ')}
              </div>
            </div>

            {/* Payment Info Box */}
            <div className="p-3.5 bg-white border border-gray-200 rounded-xl space-y-1.5">
              <span className="block font-semibold text-gray-700 text-[11px] uppercase tracking-wider pb-1 border-b border-gray-100">
                Payment Receipt
              </span>
              <div className="flex justify-between text-gray-600 pt-1">
                <span>Meal Pass Fee:</span>
                <span className="font-semibold text-gray-900">₹{booking.amountPaid}.00</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Payment Method:</span>
                <span className="font-semibold text-emerald-700">UPI Online Payment</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Token Code:</span>
                <span className="font-mono font-semibold text-blue-700">{booking.qrToken}</span>
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex-col gap-2">
            {booking.status === 'Booked' && (
              <Link href="/dashboard/student/qr" className="w-full">
                <Button fullWidth variant="primary" leftIcon={<QrCode className="w-4 h-4" />}>
                  View Active Pass QR
                </Button>
              </Link>
            )}
            <Link href="/dashboard/student/history" className="w-full">
              <Button fullWidth variant="outline" leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Back to History List
              </Button>
            </Link>
          </CardFooter>
        </Card>
      </div>
    </StudentShell>
  );
}
