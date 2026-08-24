'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { StudentShell } from '@/components/shells/StudentShell';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { mockBookings, todayMeals } from '@/data/mockData';
import { Calendar, Clock, QrCode, CheckCircle2, ArrowLeft, ShieldCheck, MapPin } from 'lucide-react';

export default function StudentHistoryDetailPage() {
  const params = useParams();
  const bookingId = (params?.id as string) || 'bk_901';
  const booking = mockBookings.find((b) => b.id === bookingId) || mockBookings[0];
  const meal = todayMeals.find((m) => m.type === booking.mealType) || todayMeals[1];

  return (
    <StudentShell title="Booking Details" showBack>
      <div className="space-y-4">
        <Card className="border-t-4 border-t-[#4f46e5] space-y-4">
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
            <div className="p-3.5 bg-[#f8f9ff] border border-[#e2e8f0] rounded-xl space-y-2">
              <div className="flex items-center gap-2 font-bold text-[#0b1c30]">
                <Calendar className="w-4 h-4 text-[#4f46e5]" />
                <span>Date: {booking.date}</span>
              </div>
              <div className="flex items-center gap-2 text-[#464555]">
                <Clock className="w-4 h-4 text-[#4f46e5]" />
                <span>Session: {meal.startTime} - {meal.endTime}</span>
              </div>
              <div className="flex items-center gap-2 text-[#464555]">
                <MapPin className="w-4 h-4 text-[#4f46e5]" />
                <span>Venue: Main Mess Hall - Station A</span>
              </div>
            </div>

            {/* Menu Items */}
            <div className="space-y-1.5">
              <span className="block font-bold text-[#0b1c30] uppercase text-[11px] tracking-wider">
                Included Items
              </span>
              <div className="p-3 bg-[#eff4ff] rounded-xl font-medium text-[#0b1c30]">
                {meal.menuItems.join(' • ')}
              </div>
            </div>

            {/* Payment Info Box */}
            <div className="p-3.5 bg-white border border-[#e2e8f0] rounded-xl space-y-1.5">
              <span className="block font-bold text-[#0b1c30] text-[11px] uppercase tracking-wider pb-1 border-b border-[#e2e8f0]">
                Payment Receipt
              </span>
              <div className="flex justify-between text-[#464555] pt-1">
                <span>Meal Pass Fee:</span>
                <span className="font-bold text-[#0b1c30]">₹{booking.amountPaid}.00</span>
              </div>
              <div className="flex justify-between text-[#464555]">
                <span>Payment Method:</span>
                <span className="font-bold text-[#006c49]">Mess Wallet Credits</span>
              </div>
              <div className="flex justify-between text-[#464555]">
                <span>Token Code:</span>
                <span className="font-mono font-bold text-[#3525cd]">{booking.qrToken}</span>
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex-col gap-2">
            {booking.status === 'Booked' && (
              <Link href="/student/qr" className="w-full">
                <Button fullWidth variant="primary" leftIcon={<QrCode className="w-4 h-4" />}>
                  View Active Pass QR
                </Button>
              </Link>
            )}
            <Link href="/student/history" className="w-full">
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
