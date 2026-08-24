'use client';

import React, { useState } from 'react';
import { AdminShell } from '@/components/shells/AdminShell';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { KpiCard } from '@/components/ui/KpiCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Tabs } from '@/components/ui/Tabs';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import { mockAdminReport } from '@/data/mockData';
import { BarChart3, Download, Calendar, TrendingUp, AlertTriangle, Utensils } from 'lucide-react';

export default function AdminReportsPage() {
  const [period, setPeriod] = useState('daily');

  const reportTableData = [
    { date: '25 Aug 2026', bookings: 1240, consumed: 1180, unused: 60, revenue: 78500, status: 'Completed' },
    { date: '24 Aug 2026', bookings: 1190, consumed: 1140, unused: 50, revenue: 74200, status: 'Completed' },
    { date: '23 Aug 2026', bookings: 1210, consumed: 1165, unused: 45, revenue: 76000, status: 'Completed' },
    { date: '22 Aug 2026', bookings: 1150, consumed: 1100, unused: 50, revenue: 71500, status: 'Completed' },
  ];

  return (
    <AdminShell
      title="Mess Operations Reports & Analytics"
      subtitle="Comprehensive campus mess consumption, meal demand, food wastage & revenue analytics"
    >
      <div className="space-y-6">
        {/* Top Control Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 bg-white border border-[#e2e8f0] rounded-xl shadow-soft">
          <div>
            <h2 className="text-base font-bold text-[#0b1c30]">{mockAdminReport.title}</h2>
            <p className="text-xs text-[#464555]">Report Period: {period === 'daily' ? '25 Aug 2026 (Daily)' : 'August 2026 (Monthly)'}</p>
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
            <Button variant="outline" size="sm" leftIcon={<Calendar className="w-4 h-4" />}>
              Select Dates
            </Button>
            <Button variant="primary" size="sm" leftIcon={<Download className="w-4 h-4" />}>
              Export Report PDF
            </Button>
          </div>
        </div>

        {/* Analytics KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            title="Total Meal Bookings"
            value="1,240"
            subtitle="Issued meal passes"
            icon={<Utensils className="w-5 h-5 text-[#4f46e5]" />}
          />
          <KpiCard
            title="Consumed Meals"
            value="1,180"
            subtitle="95.1% fulfillment"
            icon={<BarChart3 className="w-5 h-5 text-[#006c49]" />}
            variant="secondary"
          />
          <KpiCard
            title="Unused Passes"
            value="60"
            subtitle="4.9% unclaimed"
            icon={<AlertTriangle className="w-5 h-5 text-[#d97706]" />}
            variant="warning"
          />
          <KpiCard
            title="Total Revenue"
            value="₹78,500"
            subtitle="Gross daily collection"
            icon={<TrendingUp className="w-5 h-5 text-[#3525cd]" />}
          />
        </div>

        {/* Visual Charts & Trends Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Meal Demand & Consumption Distribution */}
          <Card>
            <CardHeader title="Meal Demand Distribution" subtitle="Session wise breakdown" />
            <CardContent className="space-y-4 pt-2">
              <div className="space-y-3">
                {mockAdminReport.topMeals.map((meal, idx) => {
                  const percentage = Math.round((meal.count / mockAdminReport.totalMealsServed) * 100);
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
            </CardContent>
          </Card>

          {/* Revenue Trend Visual */}
          <Card>
            <CardHeader title="Daily Revenue Trend" subtitle="Collection breakdown" />
            <CardContent className="space-y-3 pt-2 text-xs">
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-[#f8f9ff] border border-[#e2e8f0] rounded-xl">
                  <div>
                    <span className="font-bold text-[#0b1c30] block">Lunch Session Revenue</span>
                    <span className="text-[#777587]">680 Passes @ ₹75</span>
                  </div>
                  <span className="font-extrabold text-[#006c49] text-sm">₹51,000</span>
                </div>

                <div className="flex justify-between items-center p-3 bg-[#f8f9ff] border border-[#e2e8f0] rounded-xl">
                  <div>
                    <span className="font-bold text-[#0b1c30] block">Dinner Session Revenue</span>
                    <span className="text-[#777587]">490 Passes @ ₹70</span>
                  </div>
                  <span className="font-extrabold text-[#006c49] text-sm">₹34,300</span>
                </div>

                <div className="flex justify-between items-center p-3 bg-[#f8f9ff] border border-[#e2e8f0] rounded-xl">
                  <div>
                    <span className="font-bold text-[#0b1c30] block">Breakfast Session Revenue</span>
                    <span className="text-[#777587]">520 Passes @ ₹45</span>
                  </div>
                  <span className="font-extrabold text-[#006c49] text-sm">₹23,400</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Report Data Table */}
        <Card>
          <CardHeader title="Operational History Ledger Table" subtitle="Daily historical record" />
          <CardContent className="pt-1">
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
                {reportTableData.map((row, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="font-bold text-[#0b1c30] text-xs">{row.date}</TableCell>
                    <TableCell className="text-xs font-bold text-[#4f46e5]">{row.bookings}</TableCell>
                    <TableCell className="text-xs font-bold text-[#006c49]">{row.consumed}</TableCell>
                    <TableCell className="text-xs font-bold text-[#d97706]">{row.unused}</TableCell>
                    <TableCell className="font-extrabold text-[#0b1c30]">₹{row.revenue.toLocaleString()}</TableCell>
                    <TableCell><Badge variant="secondary">{row.status}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}
