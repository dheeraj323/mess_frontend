'use client';

import React, { useState } from 'react';
import { AdminShell } from '@/components/shells/AdminShell';
import { Card } from '@/components/ui/Card';
import { KpiCard } from '@/components/ui/KpiCard';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Search } from '@/components/ui/Search';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { mockPayments } from '@/data/mockData';
import { DollarSign, CheckCircle2, AlertTriangle, RefreshCw, CreditCard, Download } from 'lucide-react';

export default function AdminPaymentsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filtered = mockPayments.filter((p) => {
    const matchesSearch =
      p.transactionId.toLowerCase().includes(search.toLowerCase()) ||
      p.studentName.toLowerCase().includes(search.toLowerCase()) ||
      p.rollNumber.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <AdminShell
      title="Payments & Revenue Ledger"
      subtitle="Track mess wallet top-ups, meal deductions, refunds, and gateway transactions"
    >
      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Successful Payments"
          value="₹78,500"
          subtitle="98.2% completion rate"
          icon={<CheckCircle2 className="w-5 h-5 text-[#006c49]" />}
          variant="secondary"
        />
        <KpiCard
          title="Pending Payments"
          value="₹0.00"
          subtitle="0 active gateway locks"
          icon={<CreditCard className="w-5 h-5 text-[#4f46e5]" />}
        />
        <KpiCard
          title="Failed Payments"
          value="₹150.00"
          subtitle="2 user bank timeouts"
          icon={<AlertTriangle className="w-5 h-5 text-[#ba1a1a]" />}
        />
        <KpiCard
          title="Refunded Payments"
          value="₹350.00"
          subtitle="Cancelled before cut-off"
          icon={<RefreshCw className="w-5 h-5 text-[#684000]" />}
          variant="warning"
        />
      </div>

      {/* Table & Filters */}
      <Card className="space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="w-full sm:w-80">
            <Search
              value={search}
              onChange={setSearch}
              placeholder="Search transaction ID, student..."
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <div className="w-44">
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={[
                  { value: 'ALL', label: 'All Statuses' },
                  { value: 'Completed', label: 'Completed' },
                  { value: 'Pending', label: 'Pending' },
                  { value: 'Failed', label: 'Failed' },
                ]}
              />
            </div>
            <Button variant="outline" size="md" leftIcon={<Download className="w-4 h-4" />}>
              Export Ledger
            </Button>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Transaction Ref</TableHead>
              <TableHead>Student</TableHead>
              <TableHead>Purpose</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Timestamp</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-mono text-xs font-bold text-[#3525cd]">
                  {p.transactionId}
                </TableCell>
                <TableCell>
                  <div className="font-bold text-[#0b1c30]">{p.studentName}</div>
                  <div className="text-xs text-[#777587] font-mono">{p.rollNumber}</div>
                </TableCell>
                <TableCell className="text-xs font-bold text-[#0b1c30]">{p.purpose}</TableCell>
                <TableCell className="text-xs text-[#464555]">{p.paymentMethod}</TableCell>
                <TableCell className="text-xs text-[#464555] font-mono">{p.timestamp}</TableCell>
                <TableCell className="font-bold text-[#006c49]">₹{p.amount}.00</TableCell>
                <TableCell>
                  <Badge variant="secondary">{p.status}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </AdminShell>
  );
}
