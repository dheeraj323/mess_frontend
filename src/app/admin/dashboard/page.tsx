'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AdminShell } from '@/components/shells/AdminShell';
import { KpiCard } from '@/components/ui/KpiCard';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { mockTokenAttempts } from '@/data/mockData';
import {
  Utensils,
  CheckCircle2,
  DollarSign,
  AlertTriangle,
  ArrowRight,
  Calendar,
  RefreshCw,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [dateFilter, setDateFilter] = useState('2026-08-25');

  const mealBreakdown = [
    { type: 'Breakfast', timing: '7:30–9:30 AM', bookings: 520, consumed: 495, unused: 25, revenue: 23400 },
    { type: 'Lunch', timing: '12:30–2:30 PM', bookings: 680, consumed: 650, unused: 30, revenue: 51000 },
    { type: 'Dinner', timing: '7:30–9:30 PM', bookings: 490, consumed: 485, unused: 5, revenue: 34300 },
  ];

  const chartBars = [
    { day: 'Mon', bookings: 780, consumed: 740 },
    { day: 'Tue', bookings: 820, consumed: 795 },
    { day: 'Wed', bookings: 910, consumed: 870 },
    { day: 'Thu', bookings: 750, consumed: 710 },
    { day: 'Fri', bookings: 1100, consumed: 1050 },
    { day: 'Sat', bookings: 650, consumed: 610 },
    { day: 'Sun', bookings: 1240, consumed: 1180 },
  ];
  const maxBar = Math.max(...chartBars.map((b) => b.bookings));

  return (
    <AdminShell
      title="Admin Operations"
      subtitle="Campus dining metrics & gate verification logs — 25 Aug 2026"
    >
      {/* Date Filter & Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2 text-slate-700 font-medium text-xs sm:text-sm">
          <Calendar className="w-4 h-4 text-blue-600" />
          <span>Active Mess Operations for</span>
          <Badge variant="primary" size="sm">Visvesvaraya Mess</Badge>
        </div>
        <div className="flex items-center gap-2.5">
          <Select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            options={[
              { value: '2026-08-25', label: 'Today (25 Aug)' },
              { value: '2026-08-24', label: 'Yesterday (24 Aug)' },
              { value: '2026-08-23', label: 'Sunday (23 Aug)' },
            ]}
          />
          <Button variant="outline" size="sm" leftIcon={<RefreshCw className="w-3.5 h-3.5" />}>
            Refresh
          </Button>
        </div>
      </div>

      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard
          title="Total Bookings"
          value="1,240"
          change={{ value: '+8.4%', type: 'increase' }}
          subtitle="vs yesterday"
          icon={<Utensils className="w-4 h-4" />}
        />
        <KpiCard
          title="Meals Consumed"
          value="1,180"
          change={{ value: '+95.1%', type: 'increase' }}
          subtitle="fulfillment rate"
          icon={<CheckCircle2 className="w-4 h-4" />}
        />
        <KpiCard
          title="Unused Passes"
          value="60"
          change={{ value: '-2.1%', type: 'decrease' }}
          subtitle="4.9% unclaimed"
          icon={<AlertTriangle className="w-4 h-4" />}
        />
        <KpiCard
          title="Revenue Collected"
          value="₹78,500"
          change={{ value: '+12.1%', type: 'increase' }}
          subtitle="direct digital"
          icon={<DollarSign className="w-4 h-4" />}
        />
      </div>

      {/* Session Breakdown + Weekly Demand Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 mb-6">
        {/* Session Breakdown (3 Cols) */}
        <div className="lg:col-span-3 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Today's Meal Sessions</h3>
            <span className="text-xs text-slate-500">3 Sessions Total</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {mealBreakdown.map((m) => {
              const rate = Math.round((m.consumed / m.bookings) * 100);
              return (
                <div key={m.type} className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-900 leading-none">{m.type}</p>
                      <p className="text-xs text-slate-500 mt-1">{m.timing}</p>
                    </div>
                    <span className="text-xs font-bold text-slate-900">₹{m.revenue.toLocaleString()}</span>
                  </div>

                  <div className="grid grid-cols-3 gap-1 text-center">
                    <div className="bg-slate-50 rounded-md py-1.5 border border-slate-100">
                      <p className="text-[10px] font-semibold text-slate-400 uppercase">Booked</p>
                      <p className="text-xs font-bold text-slate-900">{m.bookings}</p>
                    </div>
                    <div className="bg-emerald-50 rounded-md py-1.5 border border-emerald-100">
                      <p className="text-[10px] font-semibold text-emerald-700 uppercase">Used</p>
                      <p className="text-xs font-bold text-emerald-800">{m.consumed}</p>
                    </div>
                    <div className="bg-amber-50 rounded-md py-1.5 border border-amber-100">
                      <p className="text-[10px] font-semibold text-amber-700 uppercase">Left</p>
                      <p className="text-xs font-bold text-amber-800">{m.unused}</p>
                    </div>
                  </div>

                  <div className="space-y-1 pt-1">
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>Fulfillment</span>
                      <span className="font-semibold text-slate-900">{rate}%</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full"
                        style={{ width: `${rate}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Weekly Demand Chart (2 Cols) */}
        <div className="lg:col-span-2">
          <Card className="h-full flex flex-col justify-between">
            <CardHeader title="Weekly Demand Trend" subtitle="Booked vs Consumed" />
            <CardContent className="pt-2">
              <div className="flex items-end gap-2 h-36 mt-2">
                {chartBars.map((bar) => (
                  <div key={bar.day} className="flex-1 flex flex-col items-center gap-1">
                    <div className="relative w-full flex flex-col items-center justify-end" style={{ height: '120px' }}>
                      <div
                        className="w-full bg-slate-200 rounded-sm absolute bottom-0"
                        style={{ height: `${(bar.bookings / maxBar) * 100}%` }}
                      />
                      <div
                        className="w-3/4 bg-blue-600 rounded-sm absolute bottom-0 z-10"
                        style={{ height: `${(bar.consumed / maxBar) * 100}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-slate-500">{bar.day}</span>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-center gap-5 mt-3 text-xs text-slate-600 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-slate-200 rounded-sm inline-block" />
                  Booked
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-blue-600 rounded-sm inline-block" />
                  Consumed
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Live Scanner Activity Feed */}
      <Card>
        <CardHeader
          title="Live Gate Turnstile Feed"
          subtitle="Real-time student pass verifications at Station A"
          action={
            <Link href="/admin/token-attempts">
              <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                View All Activity
              </Button>
            </Link>
          }
        />
        <CardContent>
          <div className="divide-y divide-slate-100">
            {mockTokenAttempts.slice(0, 6).map((att) => (
              <div key={att.id} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full shrink-0 ${att.status === 'Success' ? 'bg-emerald-600' : 'bg-red-500'}`} />
                  <div>
                    <p className="text-xs sm:text-sm font-semibold text-slate-900">{att.studentName}</p>
                    <p className="text-xs text-slate-500">{att.rollNumber} · {att.hostel} · {att.mealType}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-400 font-mono hidden sm:inline">{att.scannedAt}</span>
                  <Badge variant={att.status === 'Success' ? 'secondary' : 'error'} size="sm">
                    {att.status === 'Success' ? 'Allowed' : 'Denied'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </AdminShell>
  );
}


