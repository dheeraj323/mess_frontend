'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { StaffShell } from '@/components/shells/StaffShell';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Search } from '@/components/ui/Search';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatDisplayDateTime } from '@/lib/mealService';
import {
  ShieldCheck,
  XCircle,
  History,
  RefreshCw,
  Loader2,
  AlertTriangle,
  QrCode,
} from 'lucide-react';

const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/$/, '');

interface ScanAttemptRecord {
  id: string;
  tokenCode: string;
  scannedAt: string;
  status: string;
  studentName: string;
  rollNumber: string;
  hostel?: string;
  mealType: string;
  message: string;
}

export default function StaffHistoryPage() {
  const [attempts, setAttempts] = useState<ScanAttemptRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [resultFilter, setResultFilter] = useState('ALL');

  const fetchAttempts = useCallback(async (showRefreshing = false) => {
    if (showRefreshing) setIsRefreshing(true);
    else setIsLoading(true);
    setError(null);

    try {
      const res = await fetch(`${API_URL}/admin/token-attempts`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || 'Unable to load scan logs.');
      }
      const list = Array.isArray(data?.data) ? data.data : [];
      setAttempts(list);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to fetch scan logs from backend.';
      setError(msg);
      setAttempts([]);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchAttempts();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchAttempts]);

  const filtered = attempts.filter((att) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (att.studentName || '').toLowerCase().includes(q) ||
      (att.rollNumber || '').toLowerCase().includes(q) ||
      (att.tokenCode || '').toLowerCase().includes(q) ||
      (att.mealType || '').toLowerCase().includes(q);

    const isAllowed = att.status === 'Success';
    if (resultFilter === 'ALLOWED') return matchesSearch && isAllowed;
    if (resultFilter === 'DENIED') return matchesSearch && !isAllowed;
    return matchesSearch;
  });

  const allowedCount = attempts.filter((a) => a.status === 'Success').length;
  const deniedCount = attempts.length - allowedCount;

  return (
    <StaffShell
      title="Scan Logs"
      subtitle="Gate verification attempts and meal pass redemptions."
      action={
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchAttempts(true)}
            disabled={isLoading || isRefreshing}
            leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />}
          >
            Refresh
          </Button>
          <Link href="/dashboard/staff/scanner">
            <Button variant="primary" size="sm" leftIcon={<QrCode className="w-3.5 h-3.5" />}>
              Open Scanner
            </Button>
          </Link>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Compact Summary Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs font-medium text-slate-500">Total Records</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
              {isLoading ? '—' : attempts.length}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs font-medium text-slate-500">Admitted</p>
            <p className="text-2xl font-bold text-emerald-700 tabular-nums mt-1">
              {isLoading ? '—' : allowedCount}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs font-medium text-slate-500">Unused / Expired</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
              {isLoading ? '—' : deniedCount}
            </p>
          </div>
        </div>

        {/* Error Banner */}
        {error && !isLoading && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between gap-3 text-xs text-red-700">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
              <span className="font-medium">{error}</span>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => fetchAttempts()}
              className="border-red-200 text-red-700 hover:bg-red-100 shrink-0"
            >
              Retry
            </Button>
          </div>
        )}

        {/* Filter & Table Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="w-full sm:w-72">
              <Search
                value={search}
                onChange={setSearch}
                placeholder="Search student, roll no, token..."
              />
            </div>

            <div className="w-full sm:w-48">
              <Select
                aria-label="Filter scan results"
                value={resultFilter}
                onChange={(e) => setResultFilter(e.target.value)}
                options={[
                  { value: 'ALL', label: 'All Results' },
                  { value: 'ALLOWED', label: 'Admitted (Used)' },
                  { value: 'DENIED', label: 'Unused / Expired' },
                ]}
              />
            </div>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <Loader2 className="w-7 h-7 text-slate-400 animate-spin" />
              <p className="text-xs text-slate-500 font-medium">Loading scan logs...</p>
            </div>
          ) : filtered.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead>Meal</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((att) => {
                  const isAllowed = att.status === 'Success';
                  return (
                    <TableRow key={att.id}>
                      <TableCell className="font-mono text-xs text-slate-700 whitespace-nowrap">
                        {att.scannedAt ? formatDisplayDateTime(att.scannedAt) : '—'}
                      </TableCell>
                      <TableCell>
                        <div className="font-semibold text-slate-900">{att.studentName}</div>
                        <div className="text-xs text-slate-500 font-mono">{att.rollNumber}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="neutral" size="sm">{att.mealType}</Badge>
                      </TableCell>
                      <TableCell>
                        {isAllowed ? (
                          <Badge
                            variant="primary"
                            size="sm"
                            icon={<ShieldCheck className="w-3 h-3 text-emerald-600" />}
                          >
                            Admitted
                          </Badge>
                        ) : (
                          <Badge
                            variant={att.status === 'Expired' ? 'error' : 'warning'}
                            size="sm"
                            icon={<XCircle className="w-3 h-3" />}
                          >
                            {att.status}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-slate-600">
                        {att.message}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <EmptyState
              icon={<History className="w-9 h-9 text-slate-400" />}
              title={attempts.length === 0 ? 'No Scan Logs Yet' : 'No Matching Records'}
              description={
                attempts.length === 0
                  ? 'Meal pass verifications will appear here once students scan at the gate.'
                  : 'Try adjusting your search query or result filter.'
              }
              action={
                attempts.length > 0 ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSearch('');
                      setResultFilter('ALL');
                    }}
                  >
                    Reset Filters
                  </Button>
                ) : (
                  <Link href="/dashboard/staff/scanner">
                    <Button size="sm" variant="primary" leftIcon={<QrCode className="w-3.5 h-3.5" />}>
                      Go to Scanner
                    </Button>
                  </Link>
                )
              }
            />
          )}
        </div>
      </div>
    </StaffShell>
  );
}
