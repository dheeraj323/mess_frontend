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
  Filter,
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
      title="Dashboard"
      subtitle="Today's overview — 25 Aug 2026"
    >
      {/* Filters Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-gray-400" />
          <span className="text-sm font-medium text-gray-700">Showing data for</span>
        </div>
        <div className="flex items-center gap-2">
          <Select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            options={[
              { value: '2026-08-25', label: 'Today (25 Aug)' },
              { value: '2026-08-24', label: 'Yesterday (24 Aug)' },
              { value: '2026-08-23', label: 'Sunday (23 Aug)' },
            ]}
          />
          <Button variant="outline" size="sm" leftIcon={<Filter className="w-4 h-4" />}>
            Filter
          </Button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard
          title="Total Bookings"
          value="1,240"
          change={{ value: '+8.4%', type: 'increase' }}
          subtitle="vs yesterday"
          icon={<Utensils className="w-4 h-4" />}
          iconColor="bg-blue-50 text-blue-600"
        />
        <KpiCard
          title="Meals Consumed"
          value="1,180"
          change={{ value: '+5.2%', type: 'increase' }}
          subtitle="95.1% rate"
          icon={<CheckCircle2 className="w-4 h-4" />}
          iconColor="bg-emerald-50 text-emerald-600"
        />
        <KpiCard
          title="Unused Passes"
          value="60"
          change={{ value: '-2.1%', type: 'decrease' }}
          subtitle="4.9% unclaimed"
          icon={<AlertTriangle className="w-4 h-4" />}
          iconColor="bg-amber-50 text-amber-600"
        />
        <KpiCard
          title="Revenue"
          value="₹78,500"
          change={{ value: '+12.1%', type: 'increase' }}
          subtitle="wallet + online"
          icon={<DollarSign className="w-4 h-4" />}
          iconColor="bg-violet-50 text-violet-600"
        />
      </div>

      {/* Meal Breakdown + Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-6">
        {/* Meal Breakdown */}
        <div className="lg:col-span-3 space-y-3">
          <h3 className="text-sm font-semibold text-gray-700">Session Breakdown</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {mealBreakdown.map((m) => {
              const rate = Math.round((m.consumed / m.bookings) * 100);
              return (
                <div key={m.type} className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{m.type}</p>
                      <p className="text-xs text-gray-400">{m.timing}</p>
                    </div>
                    <span className="text-sm font-bold text-gray-700">₹{m.revenue.toLocaleString()}</span>
                  </div>

                  <div className="flex gap-2 text-center">
                    <div className="flex-1 bg-gray-50 rounded-lg py-1.5">
                      <p className="text-xs text-gray-400">Booked</p>
                      <p className="text-sm font-bold text-gray-900">{m.bookings}</p>
                    </div>
                    <div className="flex-1 bg-emerald-50 rounded-lg py-1.5">
                      <p className="text-xs text-emerald-600">Used</p>
                      <p className="text-sm font-bold text-emerald-700">{m.consumed}</p>
                    </div>
                    <div className="flex-1 bg-amber-50 rounded-lg py-1.5">
                      <p className="text-xs text-amber-600">Unused</p>
                      <p className="text-sm font-bold text-amber-700">{m.unused}</p>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-gray-400 mb-1">
                      <span>Fulfillment</span>
                      <span className="font-semibold text-gray-700">{rate}%</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${rate}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Weekly Demand Chart */}
        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader title="Weekly demand" subtitle="Bookings vs consumed" />
            <CardContent>
              <div className="flex items-end gap-2 h-36 mt-2">
                {chartBars.map((bar) => (
                  <div key={bar.day} className="flex-1 flex flex-col items-center gap-1">
                    <div className="relative w-full flex flex-col items-center justify-end" style={{ height: '120px' }}>
                      <div
                        className="w-full bg-blue-100 rounded-sm absolute bottom-0"
                        style={{ height: `${(bar.bookings / maxBar) * 100}%` }}
                      />
                      <div
                        className="w-3/4 bg-blue-500 rounded-sm absolute bottom-0 z-10"
                        style={{ height: `${(bar.consumed / maxBar) * 100}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-gray-400">{bar.day}</span>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-2 bg-blue-100 rounded-sm inline-block" />
                  Booked
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-2 bg-blue-500 rounded-sm inline-block" />
                  Consumed
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader
          title="Recent activity"
          subtitle="Live scanner feed"
          action={
            <Link href="/admin/token-attempts">
              <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                View all
              </Button>
            </Link>
          }
        />
        <CardContent>
          <div className="divide-y divide-gray-100">
            {mockTokenAttempts.slice(0, 6).map((att) => (
              <div key={att.id} className="py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${att.status === 'Success' ? 'bg-emerald-500' : 'bg-red-400'}`} />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{att.studentName}</p>
                    <p className="text-xs text-gray-400">{att.rollNumber} · {att.mealType}</p>
                  </div>
                </div>
                <Badge variant={att.status === 'Success' ? 'secondary' : 'error'} size="sm">
                  {att.status === 'Success' ? 'Allowed' : 'Denied'}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </AdminShell>
  );
}
