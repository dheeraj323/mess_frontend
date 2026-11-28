'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { AdminShell } from '@/components/shells/AdminShell';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { KpiCard } from '@/components/ui/KpiCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Tabs } from '@/components/ui/Tabs';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import { BarChart3, Download, Calendar, TrendingUp, AlertTriangle, Utensils, RefreshCw } from 'lucide-react';
import { exportToPdf } from '@/lib/exportUtils';

interface ReportData {
  date: string;
  totalBookings: number;
  totalMealsServed: number;
  totalRevenue: number;
  unusedPasses: number;
  fulfillmentRate: number;
  topMeals: Array<{ name: string; count: number }>;
  history: Array<{
    date: string;
    bookings: number;
    consumed: number;
    unused: number;
    revenue: number;
    status: string;
  }>;
}

function getTodayString() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function AdminReportsPage() {
  const [period, setPeriod] = useState('daily');
  const [reportDate, setReportDate] = useState(getTodayString());
  const [report, setReport] = useState<ReportData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const getApiUrl = () =>
    (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/$/, '');

  const fetchReport = useCallback(async (date: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${getApiUrl()}/admin/reports?date=${date}`);
      if (response.ok) {
        const data = await response.json();
        setReport(data?.data || null);
      } else {
        setReport(null);
      }
    } catch (err) {
      console.warn('[AdminReports] Error loading report:', err);
      setReport(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReport(reportDate);
  }, [reportDate, fetchReport]);

  const totalMealsServed = report?.totalMealsServed || 0;
  const topMeals = report?.topMeals || [];
  const history = report?.history || [];

  const displayDate = reportDate
    ? new Date(reportDate).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '—';

  const handleExportPdf = () => {
    setIsExporting(true);
    try {
      exportToPdf({
        title: 'Mess Operations Reports & Analytics',
        subtitle: `Report Period: ${displayDate} ${period === 'monthly' ? '(Monthly view)' : '(Daily)'}`,
        filename: `mess-report-${reportDate || 'latest'}`,
        summary: [
          { label: 'Total Meal Bookings', value: (report?.totalBookings || 0).toLocaleString() },
          { label: 'Consumed Meals', value: (report?.totalMealsServed || 0).toLocaleString() },
          { label: 'Unused Passes', value: (report?.unusedPasses || 0).toLocaleString() },
          { label: 'Total Revenue', value: `₹${(report?.totalRevenue || 0).toLocaleString()}` },
          { label: 'Fulfillment Rate', value: `${report?.fulfillmentRate ?? 0}%` },
        ],
        sections: [
          {
            title: 'Meal Demand Distribution',
            headers: ['Meal Session', 'Count', '% of Total'],
            rows: (report?.topMeals || []).map((m) => [
              m.name,
              m.count,
              report?.totalMealsServed
                ? `${Math.round((m.count / report.totalMealsServed) * 100)}%`
                : '—',
            ]),
          },
          {
            title: 'Operational History Ledger',
            headers: ['Date', 'Bookings', 'Consumed', 'Unused', 'Revenue (₹)', 'Status'],
            rows: (report?.history || []).map((h) => [
              h.date,
              h.bookings,
              h.consumed,
              h.unused,
              (h.revenue || 0).toLocaleString(),
              h.status,
            ]),
          },
        ],
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <AdminShell
      title="Mess Operations Reports & Analytics"
      subtitle="Comprehensive campus mess consumption, meal demand, food wastage & revenue analytics"
    >
      <div className="space-y-6">
        {/* Top Control Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 bg-white border border-[#e2e8f0] rounded-xl shadow-soft">
          <div>
            <h2 className="text-base font-bold text-[#0b1c30]">Mess Operations & Consumption Analytics</h2>
            <p className="text-xs text-[#464555]">
              Report Period: {displayDate} {period === 'monthly' ? '(Monthly view)' : '(Daily)'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Tabs
              tabs={[
                { id: 'daily', label: 'Daily View' },
                { id: 'monthly', label: 'Monthly View' },
              ]}
              activeTab={period}
              onChange={setPeriod}
            />
            <input
              type="date"
              value={reportDate}
              onChange={(e) => setReportDate(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <Button
              variant="outline"
              size="sm"
              leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />}
              onClick={() => fetchReport(reportDate)}
              disabled={isLoading}
            >
              Refresh
            </Button>
            <Button variant="primary" size="sm" leftIcon={<Download className="w-4 h-4" />} onClick={handleExportPdf} disabled={isExporting || isLoading}>
              {isExporting ? 'Exporting...' : 'Export Report PDF'}
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-sm text-slate-500">Loading analytics...</div>
        ) : (
          <>
            {/* Analytics KPI Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <KpiCard
                title="Total Meal Bookings"
                value={(report?.totalBookings || 0).toLocaleString()}
                subtitle="Issued meal passes"
                icon={<Utensils className="w-5 h-5 text-[#4f46e5]" />}
              />
              <KpiCard
                title="Consumed Meals"
                value={(report?.totalMealsServed || 0).toLocaleString()}
                subtitle={`${report?.fulfillmentRate ?? 0}% fulfillment`}
                icon={<BarChart3 className="w-5 h-5 text-[#006c49]" />}
                variant="secondary"
              />
              <KpiCard
                title="Unused Passes"
                value={(report?.unusedPasses || 0).toLocaleString()}
                subtitle="unclaimed"
                icon={<AlertTriangle className="w-5 h-5 text-[#d97706]" />}
                variant="warning"
              />
              <KpiCard
                title="Total Revenue"
                value={`₹${(report?.totalRevenue || 0).toLocaleString()}`}
                subtitle="Gross collection"
                icon={<TrendingUp className="w-5 h-5 text-[#3525cd]" />}
              />
            </div>

            {/* Visual Charts & Trends Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Meal Demand & Consumption Distribution */}
              <Card>
                <CardHeader title="Meal Demand Distribution" subtitle="Session wise breakdown" />
                <CardContent className="space-y-4 pt-2">
                  {topMeals.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 text-center">No meal data for this date.</p>
                  ) : (
                    <div className="space-y-3">
                      {topMeals.map((meal, idx) => {
                        const percentage = totalMealsServed > 0
                          ? Math.round((meal.count / totalMealsServed) * 100)
                          : 0;
                        return (
                          <div key={idx} className="space-y-1">
                            <div className="flex justify-between text-xs font-bold text-[#0b1c30]">
                              <span>{meal.name}</span>
                              <span>{meal.count} meals ({percentage}%)</span>
                            </div>
                            <div className="w-full h-3 bg-[#eff4ff] rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#4f46e5] rounded-full"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Revenue Trend Visual */}
              <Card>
                <CardHeader title="Daily Revenue Trend" subtitle="Collection breakdown" />
                <CardContent className="space-y-3 pt-2 text-xs">
                  {history.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 text-center">No revenue history available.</p>
                  ) : (
                    <div className="space-y-3">
                      {history.slice(0, 5).map((day, idx) => (
                        <div key={idx} className="flex justify-between items-center p-3 bg-[#f8f9ff] border border-[#e2e8f0] rounded-xl">
                          <div>
                            <span className="font-bold text-[#0b1c30] block">{day.date}</span>
                            <span className="text-[#777587]">{day.bookings} bookings · {day.consumed} consumed</span>
                          </div>
                          <span className="font-extrabold text-[#006c49] text-sm">₹{(day.revenue || 0).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Report Data Table */}
            <Card>
              <CardHeader title="Operational History Ledger Table" subtitle="Daily historical record" />
              <CardContent className="pt-1">
                {history.length === 0 ? (
                  <p className="text-xs text-slate-400 py-6 text-center">No historical records found.</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Bookings</TableHead>
                        <TableHead>Consumed</TableHead>
                        <TableHead>Unused</TableHead>
                        <TableHead>Revenue</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {history.map((row, idx) => (
                        <TableRow key={idx}>
                          <TableCell className="font-bold text-[#0b1c30] text-xs">{row.date}</TableCell>
                          <TableCell className="text-xs font-bold text-[#4f46e5]">{row.bookings}</TableCell>
                          <TableCell className="text-xs font-bold text-[#006c49]">{row.consumed}</TableCell>
                          <TableCell className="text-xs font-bold text-[#d97706]">{row.unused}</TableCell>
                          <TableCell className="font-extrabold text-[#0b1c30]">₹{(row.revenue || 0).toLocaleString()}</TableCell>
                          <TableCell><Badge variant="secondary">{row.status}</Badge></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </AdminShell>
  );
}
