'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { AdminShell } from '@/components/shells/AdminShell';
import { KpiCard } from '@/components/ui/KpiCard';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Typography } from '@/components/ui/Typography';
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

interface MealBreakdown {
  type: string;
  timing: string;
  bookings: number;
  consumed: number;
  unused: number;
  revenue: number;
}

interface ChartBar {
  day: string;
  bookings: number;
  consumed: number;
}

interface DashboardStats {
  date: string;
  totalBookings: number;
  mealsConsumed: number;
  unusedPasses: number;
  revenue: number;
  fulfillmentRate: number;
  mealBreakdown: MealBreakdown[];
  chartBars: ChartBar[];
}

interface TokenAttempt {
  id: string;
  tokenCode: string;
  studentName: string;
  rollNumber: string;
  hostel: string;
  room?: string;
  roomNumber?: string;
  mealType: string;
  scannedByStaffName: string;
  scannedAt: string;
  status: string;
}

function getTodayString() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function formatDateLabel(dateStr: string) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function AdminDashboardPage() {
  const [dateFilter, setDateFilter] = useState(getTodayString());
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentAttempts, setRecentAttempts] = useState<TokenAttempt[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const getApiUrl = () =>
    (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/$/, '');

  const fetchData = useCallback(async (date: string, showRefreshing = false) => {
    if (showRefreshing) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      const baseUrl = getApiUrl();
      const [statsRes, attemptsRes] = await Promise.all([
        fetch(`${baseUrl}/admin/dashboard-stats?date=${date}`),
        fetch(`${baseUrl}/admin/token-attempts`),
      ]);

      if (statsRes.ok) {
        const data = await statsRes.json();
        setStats(data?.data || null);
      }

      if (attemptsRes.ok) {
        const data = await attemptsRes.json();
        const list = Array.isArray(data?.data) ? data.data : [];
        setRecentAttempts(list.slice(0, 6));
      }
    } catch (err) {
      console.warn('[AdminDashboard] Fetch error:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData(dateFilter);
  }, [dateFilter, fetchData]);

  // Build date options: today + 6 previous days + All-Time option
  const dateOptions = [
    ...Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const pad = (n: number) => String(n).padStart(2, '0');
      const val = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      const label = i === 0 ? `Today · ${formatDateLabel(val)}` : formatDateLabel(val);
      return { value: val, label };
    }),
    { value: 'all', label: 'All-Time Cumulative' },
  ];

  const mealBreakdown: MealBreakdown[] = stats?.mealBreakdown || [];
  const chartBars: ChartBar[] = stats?.chartBars || [];
  const maxBar = Math.max(...chartBars.map((b) => b.bookings), 1);

  // Find peak day
  const peakDay = chartBars.reduce(
    (peak, bar) => (bar.bookings > (peak?.bookings || 0) ? bar : peak),
    chartBars[0] || { day: 'N/A', bookings: 0, consumed: 0 }
  );

  if (isLoading) {
    return (
      <AdminShell title="Admin Operations" subtitle="Loading dashboard data...">
        <div className="flex items-center justify-center py-20">
          <RefreshCw className="h-6 w-6 animate-spin text-blue-600" />
        </div>
      </AdminShell>
    );
  }

  return (
    <AdminShell
      title="Admin Operations"
      subtitle={`Campus dining metrics & gate verification logs — ${formatDateLabel(dateFilter)}`}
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
                <Badge variant="primary" size="sm">Campus Mess</Badge>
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
              options={dateOptions}
            />
            <Button
              variant="outline"
              size="sm"
              leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />}
              className="bg-white"
              onClick={() => fetchData(dateFilter, true)}
              disabled={isRefreshing}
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
            <KpiCard
              title="Total Bookings"
              value={stats?.totalBookings?.toLocaleString() || '0'}
              subtitle="meal passes issued"
              icon={<Utensils className="w-4 h-4" />}
            />
            <KpiCard
              title="Meals Consumed"
              value={stats?.mealsConsumed?.toLocaleString() || '0'}
              subtitle={`${stats?.fulfillmentRate ?? 0}% fulfillment rate`}
              icon={<CheckCircle2 className="w-4 h-4" />}
            />
            <KpiCard
              title="Unused Passes"
              value={stats?.unusedPasses?.toLocaleString() || '0'}
              subtitle="unclaimed passes"
              icon={<AlertTriangle className="w-4 h-4" />}
            />
            <KpiCard
              title="Revenue Collected"
              value={`₹${(stats?.revenue || 0).toLocaleString()}`}
              subtitle="direct digital"
              icon={<DollarSign className="w-4 h-4" />}
            />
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
              <Badge variant="secondary" size="sm">{mealBreakdown.length} sessions</Badge>
            </div>

            {mealBreakdown.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-400">
                No meal booking data for this date.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {mealBreakdown.map((m, index) => {
                  const rate = m.bookings > 0 ? Math.round((m.consumed / m.bookings) * 100) : 0;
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
            )}
          </section>

          <section className="xl:col-span-4">
            <Card className="h-full border-slate-200 bg-white shadow-sm">
              <CardHeader
                title="Weekly demand"
                subtitle="Booked vs consumed"
                action={
                  <div className="flex items-center gap-1 text-xs font-medium text-emerald-600">
                    <TrendingUp className="h-3.5 w-3.5" />
                    7-day
                  </div>
                }
              />
              <CardContent className="pt-1">
                <div className="mb-4 flex items-end justify-between">
                  <div>
                    <div className="text-2xl font-bold tracking-tight text-slate-900">
                      {stats?.totalBookings?.toLocaleString() || '0'}
                    </div>
                    <Typography variant="caption" color="muted">Today's bookings</Typography>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-slate-200" />Booked</span>
                    <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-blue-600" />Used</span>
                  </div>
                </div>

                <div className="flex h-40 items-end gap-2 border-b border-slate-100 pb-1">
                  {chartBars.length === 0 ? (
                    <div className="flex flex-1 items-center justify-center text-xs text-slate-400">No data</div>
                  ) : (
                    chartBars.map((bar, i) => (
                      <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                        <div className="relative h-[126px] w-full">
                          <div className="absolute bottom-0 left-1/2 w-full -translate-x-1/2 rounded-t-md bg-slate-100" style={{ height: `${(bar.bookings / maxBar) * 100}%` }} />
                          <div className="absolute bottom-0 left-1/2 z-10 w-[68%] -translate-x-1/2 rounded-t-md bg-blue-600" style={{ height: `${(bar.consumed / maxBar) * 100}%` }} />
                        </div>
                        <Typography variant="caption" color="muted" className="text-[10px]">{bar.day}</Typography>
                      </div>
                    ))
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <Clock3 className="h-3.5 w-3.5 text-slate-400" />
                    <Typography variant="caption" color="muted">Peak demand</Typography>
                  </div>
                  <Typography variant="caption" color="primary" className="font-semibold">{peakDay?.day || 'N/A'}</Typography>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>

        {/* Activity feed */}
        <Card className="overflow-hidden border-slate-200 bg-white shadow-sm">
          <CardHeader
            title="Live gate activity"
            subtitle="Recent student pass verifications at mess entry stations"
            action={
              <Link href="/dashboard/admin/token-attempts">
                <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                  View all
                </Button>
              </Link>
            }
          />
          <CardContent className="p-0">
            {recentAttempts.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-slate-400">
                No token scan activity found.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentAttempts.map((att) => (
                  <div key={att.id} className="group flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-slate-50/80">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${att.status === 'Success' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                        <span className={`h-2 w-2 rounded-full ${att.status === 'Success' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                      </span>
                      <div className="min-w-0">
                        <Typography variant="body-small" color="primary" className="truncate font-semibold">{att.studentName}</Typography>
                        <Typography variant="caption" color="muted" className="truncate">{att.rollNumber} · {att.hostel}{att.roomNumber && att.roomNumber !== 'N/A' ? ` (Rm ${att.roomNumber})` : ''} · {att.mealType}</Typography>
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
            )}
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}
