'use client';

import React, { useState } from 'react';
import { StaffShell } from '@/components/shells/StaffShell';
import { Card } from '@/components/ui/Card';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Search } from '@/components/ui/Search';
import { Select } from '@/components/ui/Select';
import { mockTokenAttempts } from '@/data/mockData';
import { ShieldCheck, XCircle, History, Filter } from 'lucide-react';

export default function StaffHistoryPage() {
  const [search, setSearch] = useState('');
  const [resultFilter, setResultFilter] = useState('ALL');

  const filtered = mockTokenAttempts.filter((att) => {
    const matchesSearch =
      att.studentName.toLowerCase().includes(search.toLowerCase()) ||
      att.rollNumber.toLowerCase().includes(search.toLowerCase()) ||
      att.tokenCode.toLowerCase().includes(search.toLowerCase());

    const isAllowed = att.status === 'Success';
    if (resultFilter === 'ALLOWED') return matchesSearch && isAllowed;
    if (resultFilter === 'DENIED') return matchesSearch && !isAllowed;
    return matchesSearch;
  });

  return (
    <StaffShell title="Station Scan History">
      <div className="space-y-4">
        {/* Top Summary Banner */}
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <History className="w-5 h-5 text-emerald-100" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-100 block">
                Station Scan History
              </span>
              <p className="text-xs text-white/90">
                Logged attendance records and real-time gate entry attempts
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="px-2.5 py-1 bg-white/15 border border-white/20 rounded-lg text-xs font-mono font-bold text-white">
              {filtered.length} Attempts
            </span>
          </div>
        </div>

        <Card className="space-y-4 p-4">
          {/* Search & Filter Header */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="w-full sm:w-72">
              <Search
                value={search}
                onChange={setSearch}
                placeholder="Search student, roll no, token..."
              />
            </div>

            <div className="w-full sm:w-44">
              <Select
                value={resultFilter}
                onChange={(e) => setResultFilter(e.target.value)}
                options={[
                  { value: 'ALL', label: 'All Scan Results' },
                  { value: 'ALLOWED', label: 'Allowed (Valid)' },
                  { value: 'DENIED', label: 'Denied (Invalid)' },
                ]}
              />
            </div>
          </div>

          {/* History Scan Table */}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Student Details</TableHead>
                <TableHead>Meal</TableHead>
                <TableHead>Scan Result</TableHead>
                <TableHead>Reason / Notes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((att) => {
                const isAllowed = att.status === 'Success';
                return (
                  <TableRow key={att.id}>
                    <TableCell className="font-mono text-xs text-slate-800 whitespace-nowrap">
                      {att.scannedAt.split(', ')[1] || att.scannedAt}
                    </TableCell>
                    <TableCell>
                      <div className="font-bold text-slate-900">{att.studentName}</div>
                      <div className="text-xs text-slate-500 font-mono">{att.rollNumber}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="primary" size="sm">{att.mealType}</Badge>
                    </TableCell>
                    <TableCell>
                      {isAllowed ? (
                        <Badge
                          variant="primary"
                          size="sm"
                          className="bg-emerald-50 text-emerald-800 border-emerald-200 font-bold"
                          icon={<ShieldCheck className="w-3 h-3 text-emerald-600" />}
                        >
                          MEAL ALLOWED
                        </Badge>
                      ) : (
                        <Badge variant="error" size="sm" icon={<XCircle className="w-3 h-3 text-red-600" />}>
                          MEAL DENIED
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
        </Card>
      </div>
    </StaffShell>
  );
}
