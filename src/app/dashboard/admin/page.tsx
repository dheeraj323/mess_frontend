'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AdminShell } from '@/components/shells/AdminShell';
import { KpiCard } from '@/components/ui/KpiCard';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Typography } from '@/components/ui/Typography';
import { mockTokenAttempts } from '@/data/mockData';
import {
  Utensils,
  CheckCircle2,
  DollarSign,
  AlertTriangle,
  ArrowRight,
  Calendar,
  RefreshCw,
  Activity,
  TrendingUp,
  Clock3,
  ChevronRight,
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
      <div className="space-y-6">
        {/* Operations toolbar */}
        <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
              <Calendar className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Typography variant="body-small" color="primary" className="font-semibold">
                  Mess operations
                </Typography>
                <Badge variant="primary" size="sm">Visvesvaraya Mess</Badge>
              </div>
              <Typography variant="caption" color="muted">
                Daily operational snapshot
              </Typography>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              options={[
                { value: '2026-08-25', label: 'Today · 25 Aug' },
                { value: '2026-08-24', label: 'Yesterday · 24 Aug' },
                { value: '2026-08-23', label: 'Sunday · 23 Aug' },
              ]}
            />
            <Button
              variant="outline"
              size="sm"
              leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
              className="bg-white"
            >
              Refresh
            </Button>
          </div>
        </div>

        {/* KPI overview */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <Typography variant="h5" color="primary" className="font-bold">
                Today at a glance
              </Typography>
              <Typography variant="caption" color="muted">
                Key performance indicators for the selected operating day
              </Typography>
            </div>
            <div className="hidden items-center gap-1.5 text-xs font-medium text-emerald-600 sm:flex">
              <Activity className="h-3.5 w-3.5" />
              Live operations
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard title="Total Bookings" value="1,240" change={{ value: '+8.4%', type: 'increase' }} subtitle="vs yesterday" icon={<Utensils className="w-4 h-4" />} />
            <KpiCard title="Meals Consumed" value="1,180" change={{ value: '+95.1%', type: 'increase' }} subtitle="fulfillment rate" icon={<CheckCircle2 className="w-4 h-4" />} />
            <KpiCard title="Unused Passes" value="60" change={{ value: '-2.1%', type: 'decrease' }} subtitle="4.9% unclaimed" icon={<AlertTriangle className="w-4 h-4" />} />
            <KpiCard title="Revenue Collected" value="₹78,500" change={{ value: '+12.1%', type: 'increase' }} subtitle="direct digital" icon={<DollarSign className="w-4 h-4" />} />
          </div>
        </section>

        {/* Analytics */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <section className="xl:col-span-8">
            <div className="mb-3 flex items-end justify-between">
              <div>
                <Typography variant="h5" color="primary" className="font-bold">Meal sessions</Typography>
                <Typography variant="caption" color="muted">
                  Booking, consumption and revenue by session
                </Typography>
              </div>
              <Badge variant="secondary" size="sm">3 sessions</Badge>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {mealBreakdown.map((m, index) => {
                const rate = Math.round((m.consumed / m.bookings) * 100);
                const sessionTone =
                  index === 0
                    ? 'bg-amber-50 text-amber-700 ring-amber-100'
                    : index === 1
                      ? 'bg-emerald-50 text-emerald-700 ring-emerald-100'
                      : 'bg-indigo-50 text-indigo-700 ring-indigo-100';

                return (
                  <Card
                    key={m.type}
                    className="group overflow-hidden border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className={`flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold ring-1 ${sessionTone}`}>
                          {m.type.charAt(0)}
                        </div>
                        <div>
                          <Typography variant="h6" color="primary" className="font-bold">{m.type}</Typography>
                          <Typography variant="caption" color="muted">{m.timing}</Typography>
                        </div>
                      </div>
                      <div className="text-right">
                        <Typography variant="caption" color="muted">Revenue</Typography>
                        <Typography variant="body-small" color="primary" className="font-bold">
                          ₹{m.revenue.toLocaleString()}
                        </Typography>
                      </div>
                    </div>

                    <div className="mt-5 grid grid-cols-3 gap-2">
                      <div className="rounded-xl border border-slate-100 bg-slate-50 px-2 py-2.5 text-center">
                        <Typography variant="caption" color="muted" className="text-[10px] uppercase tracking-wide">Booked</Typography>
                        <div className="mt-0.5 text-sm font-bold text-slate-900">{m.bookings}</div>
                      </div>
                      <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 px-2 py-2.5 text-center">
                        <Typography variant="caption" color="success" className="text-[10px] uppercase tracking-wide">Used</Typography>
                        <div className="mt-0.5 text-sm font-bold text-emerald-700">{m.consumed}</div>
                      </div>
                      <div className="rounded-xl border border-amber-100 bg-amber-50/70 px-2 py-2.5 text-center">
                        <Typography variant="caption" color="warning" className="text-[10px] uppercase tracking-wide">Left</Typography>
                        <div className="mt-0.5 text-sm font-bold text-amber-700">{m.unused}</div>
                      </div>
                    </div>

                    <div className="mt-5">
                      <div className="mb-1.5 flex items-center justify-between">
                        <Typography variant="caption" color="muted">Fulfillment</Typography>
                        <span className="text-xs font-bold text-slate-700">{rate}%</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${rate}%` }} />
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>

          <section className="xl:col-span-4">
            <Card className="h-full border-slate-200 bg-white shadow-sm">
              <CardHeader
                title="Weekly demand"
                subtitle="Booked vs consumed"
                action={
                  <div className="flex items-center gap-1 text-xs font-medium text-emerald-600">
                    <TrendingUp className="h-3.5 w-3.5" />
                    +8.4%
                  </div>
                }
              />
              <CardContent className="pt-1">
                <div className="mb-4 flex items-end justify-between">
                  <div>
                    <div className="text-2xl font-bold tracking-tight text-slate-900">1,240</div>
                    <Typography variant="caption" color="muted">Sunday bookings</Typography>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-slate-200" />Booked</span>
                    <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-blue-600" />Used</span>
                  </div>
                </div>

                <div className="flex h-40 items-end gap-2 border-b border-slate-100 pb-1">
                  {chartBars.map((bar) => (
                    <div key={bar.day} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                      <div className="relative h-[126px] w-full">
                        <div className="absolute bottom-0 left-1/2 w-full -translate-x-1/2 rounded-t-md bg-slate-100" style={{ height: `${(bar.bookings / maxBar) * 100}%` }} />
                        <div className="absolute bottom-0 left-1/2 z-10 w-[68%] -translate-x-1/2 rounded-t-md bg-blue-600" style={{ height: `${(bar.consumed / maxBar) * 100}%` }} />
                      </div>
                      <Typography variant="caption" color="muted" className="text-[10px]">{bar.day}</Typography>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <Clock3 className="h-3.5 w-3.5 text-slate-400" />
                    <Typography variant="caption" color="muted">Peak demand</Typography>
                  </div>
                  <Typography variant="caption" color="primary" className="font-semibold">Sunday</Typography>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>

        {/* Activity feed */}
        <Card className="overflow-hidden border-slate-200 bg-white shadow-sm">
          <CardHeader
            title="Live gate activity"
            subtitle="Recent student pass verifications at Station A"
            action={
              <Link href="/dashboard/admin/token-attempts">
                <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                  View all
                </Button>
              </Link>
            }
          />
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              {mockTokenAttempts.slice(0, 6).map((att) => (
                <div key={att.id} className="group flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-slate-50/80">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${att.status === 'Success' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                      <span className={`h-2 w-2 rounded-full ${att.status === 'Success' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                    </span>
                    <div className="min-w-0">
                      <Typography variant="body-small" color="primary" className="truncate font-semibold">{att.studentName}</Typography>
                      <Typography variant="caption" color="muted" className="truncate">{att.rollNumber} · {att.hostel} · {att.mealType}</Typography>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <div className="hidden items-center gap-1.5 text-xs text-slate-400 md:flex">
                      <Clock3 className="h-3 w-3" />
                      <span className="font-mono">{att.scannedAt}</span>
                    </div>
                    <Badge variant={att.status === 'Success' ? 'secondary' : 'error'} size="sm">
                      {att.status === 'Success' ? 'Allowed' : 'Denied'}
                    </Badge>
                    <ChevronRight className="hidden h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 sm:block" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}
