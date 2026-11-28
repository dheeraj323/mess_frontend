'use client';

import React, { useState, useEffect } from 'react';
import { AdminShell } from '@/components/shells/AdminShell';
import { Card } from '@/components/ui/Card';
import { KpiCard } from '@/components/ui/KpiCard';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Search } from '@/components/ui/Search';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { CheckCircle2, AlertTriangle, RefreshCw, CreditCard, Download } from 'lucide-react';
import { exportToPdf, exportToCsv } from '@/lib/exportUtils';

export interface PaymentRecord {
  id: string | number;
  transactionId?: string;
  gatewayPaymentId?: string;
  studentName?: string;
  rollNumber?: string;
  purpose?: string;
  paymentMethod?: string;
  timestamp?: string;
  created_at?: string;
  amount: number | string;
  status: string;
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {    async function fetchPayments() {
      setIsLoading(true);
      try {
        const baseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/$/, '');
        const response = await fetch(`${baseUrl}/admin/payments`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        });

        if (response.ok) {
          const data = await response.json();
          const list = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : data?.payments || [];
          setPayments(list);
        } else {
          setPayments([]);
        }
      } catch (err) {
        console.warn('[AdminPaymentsPage] Error loading payments from backend:', err);
        setPayments([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchPayments();
  }, []);

  const filtered = payments.filter((p) => {
    const txnId = p.transactionId || p.gatewayPaymentId || String(p.id);
    const matchesSearch =
      txnId.toLowerCase().includes(search.toLowerCase()) ||
      (p.studentName && p.studentName.toLowerCase().includes(search.toLowerCase())) ||
      (p.rollNumber && p.rollNumber.toLowerCase().includes(search.toLowerCase()));
    const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalSuccessAmount = payments
    .filter((p) => p.status === 'Completed' || p.status === 'SUCCESS' || p.status === 'Paid')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const handleExportLedger = () => {
    const now = new Date().toISOString().split('T')[0];
    // Export full payments list (not filtered) as both PDF and CSV
    exportToPdf({
      title: 'Payments & Revenue Ledger',
      subtitle: `Exported on ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`,
      filename: `mess-payments-ledger-${now}`,
      summary: [
        { label: 'Total Transactions', value: payments.length },
        { label: 'Successful Revenue', value: `₹${totalSuccessAmount.toFixed(2)}` },
        { label: 'Applied Filter', value: statusFilter === 'ALL' ? 'All Statuses' : statusFilter },
        { label: 'Visible Records', value: filtered.length },
      ],
      sections: [
        {
          title: 'Payment Transactions',
          headers: ['Txn Ref', 'Student', 'Roll No.', 'Purpose', 'Method', 'Timestamp', 'Amount (₹)', 'Status'],
          rows: filtered.map((p) => [
            p.transactionId || p.gatewayPaymentId || `#${p.id}`,
            p.studentName || 'Student',
            p.rollNumber || 'N/A',
            p.purpose || 'Meal Booking Pass',
            p.paymentMethod || 'Razorpay UPI',
            p.timestamp || p.created_at || '',
            String(p.amount),
            p.status,
          ]),
        },
      ],
    });
  };

  const handleExportCsv = () => {
    const now = new Date().toISOString().split('T')[0];
    exportToCsv({
      filename: `mess-payments-${now}`,
      headers: ['Transaction Ref', 'Student Name', 'Roll Number', 'Purpose', 'Payment Method', 'Timestamp', 'Amount', 'Status'],
      rows: filtered.map((p) => [
        p.transactionId || p.gatewayPaymentId || `#${p.id}`,
        p.studentName || 'Student',
        p.rollNumber || '',
        p.purpose || 'Meal Booking Pass',
        p.paymentMethod || 'Razorpay UPI',
        p.timestamp || p.created_at || '',
        p.amount,
        p.status,
      ]),
    });
  };

  return (
    <AdminShell
      title="Payments & Revenue Ledger"
      subtitle="Track meal pass payments, plan subscriptions, refunds, and gateway transactions"
    >
      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Successful Revenue"
          value={`₹${totalSuccessAmount.toFixed(2)}`}
          subtitle={`${payments.length} total transaction(s)`}
          icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />}
          variant="secondary"
        />
        <KpiCard
          title="Pending Payments"
          value="₹0.00"
          subtitle="0 active gateway locks"
          icon={<CreditCard className="w-5 h-5 text-blue-600" />}
        />
        <KpiCard
          title="Failed Payments"
          value="₹0.00"
          subtitle="0 user bank timeouts"
          icon={<AlertTriangle className="w-5 h-5 text-red-600" />}
        />
        <KpiCard
          title="Refunded Payments"
          value="₹0.00"
          subtitle="0 cancellations"
          icon={<RefreshCw className="w-5 h-5 text-amber-600" />}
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
            <Button variant="outline" size="md" leftIcon={<Download className="w-4 h-4" />} onClick={handleExportLedger} disabled={isLoading}>
              Export Ledger PDF
            </Button>
            <Button variant="outline" size="md" leftIcon={<Download className="w-4 h-4" />} onClick={handleExportCsv} disabled={isLoading}>
              Export CSV
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-xs text-slate-500">Loading payment ledger...</div>
        ) : filtered.length > 0 ? (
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
                  <TableCell className="font-mono text-xs font-semibold text-blue-700">
                    {p.transactionId || p.gatewayPaymentId || `#${p.id}`}
                  </TableCell>
                  <TableCell>
                    <div className="font-semibold text-gray-900">{p.studentName || 'Student'}</div>
                    <div className="text-xs text-gray-500 font-mono">{p.rollNumber || 'N/A'}</div>
                  </TableCell>
                  <TableCell className="text-xs font-semibold text-gray-900">{p.purpose || 'Meal Booking Pass'}</TableCell>
                  <TableCell className="text-xs text-gray-600">{p.paymentMethod || 'Razorpay UPI'}</TableCell>
                  <TableCell className="text-xs text-gray-600 font-mono">{p.timestamp || p.created_at || 'Just now'}</TableCell>
                  <TableCell className="font-semibold text-emerald-700">₹{p.amount}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{p.status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <EmptyState
            icon={<CreditCard className="w-10 h-10 text-gray-400" />}
            title="No Payment Records Found"
            description={
              search
                ? `No transactions match "${search}".`
                : 'No payment ledger records are currently available from the backend.'
            }
          />
        )}
      </Card>
    </AdminShell>
  );
}
