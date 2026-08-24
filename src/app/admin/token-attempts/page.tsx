'use client';

import React, { useState } from 'react';
import { AdminShell } from '@/components/shells/AdminShell';
import { Card } from '@/components/ui/Card';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Search } from '@/components/ui/Search';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { mockTokenAttempts } from '@/data/mockData';
import { TokenAttempt } from '@/types';
import { Download, Eye, QrCode, ShieldCheck, XCircle, AlertTriangle } from 'lucide-react';

export default function AdminTokenAttemptsPage() {
  const [search, setSearch] = useState('');
  const [resultFilter, setResultFilter] = useState('ALL');
  const [selectedAttempt, setSelectedAttempt] = useState<TokenAttempt | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const filtered = mockTokenAttempts.filter((att) => {
    const matchesSearch =
      att.tokenCode.toLowerCase().includes(search.toLowerCase()) ||
      att.studentName.toLowerCase().includes(search.toLowerCase()) ||
      att.rollNumber.toLowerCase().includes(search.toLowerCase());

    const isAllowed = att.status === 'Success';
    if (resultFilter === 'ALLOWED') return matchesSearch && isAllowed;
    if (resultFilter === 'DENIED') return matchesSearch && !isAllowed;
    return matchesSearch;
  });

  return (
    <AdminShell
      title="Token Scanning Verification Logs"
      subtitle="Real-time audit log of QR token scan attempts across mess entry stations"
    >
      <Card className="space-y-4">
        {/* Controls Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="w-full sm:w-80">
            <Search
              value={search}
              onChange={setSearch}
              placeholder="Search token code, student..."
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <div className="w-44">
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
            <Button variant="outline" size="md" leftIcon={<Download className="w-4 h-4" />}>
              Export Logs
            </Button>
          </div>
        </div>

        {/* Table View */}
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Token Code</TableHead>
              <TableHead>Student Info</TableHead>
              <TableHead>Meal</TableHead>
              <TableHead>Station / Staff</TableHead>
              <TableHead>Scan Time</TableHead>
              <TableHead>Scan Result</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((att) => {
              const isAllowed = att.status === 'Success';
              return (
                <TableRow key={att.id}>
                  <TableCell className="font-mono text-xs font-bold text-[#3525cd]">
                    {att.tokenCode}
                  </TableCell>
                  <TableCell>
                    <div className="font-bold text-[#0b1c30]">{att.studentName}</div>
                    <div className="text-xs text-[#777587] font-mono">{att.rollNumber} • {att.hostel}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="primary" size="sm">{att.mealType}</Badge>
                  </TableCell>
                  <TableCell className="text-xs text-[#464555]">
                    {att.scannedByStaffName}
                  </TableCell>
                  <TableCell className="text-xs text-[#464555] font-mono">{att.scannedAt}</TableCell>
                  <TableCell>
                    {isAllowed ? (
                      <Badge variant="secondary" size="sm" icon={<ShieldCheck className="w-3 h-3" />}>
                        MEAL ALLOWED
                      </Badge>
                    ) : (
                      <Badge variant="error" size="sm" icon={<XCircle className="w-3 h-3" />}>
                        MEAL DENIED
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<Eye className="w-3.5 h-3.5" />}
                      onClick={() => {
                        setSelectedAttempt(att);
                        setDetailModalOpen(true);
                      }}
                    >
                      Audit
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>

      {/* Audit Detail View Modal */}
      <Modal
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        title="Scan Attempt Audit Detail"
        subtitle={`Token Code: ${selectedAttempt?.tokenCode}`}
        footer={
          <Button variant="outline" size="sm" onClick={() => setDetailModalOpen(false)}>
            Close Audit
          </Button>
        }
      >
        <div className="space-y-3 text-xs">
          <div className="p-3 bg-[#f8f9ff] border border-[#e2e8f0] rounded-xl space-y-2">
            <div className="flex justify-between text-[#464555]">
              <span>Student Name:</span>
              <span className="font-bold text-[#0b1c30]">{selectedAttempt?.studentName}</span>
            </div>
            <div className="flex justify-between text-[#464555]">
              <span>Roll Number:</span>
              <span className="font-mono font-bold text-[#0b1c30]">{selectedAttempt?.rollNumber}</span>
            </div>
            <div className="flex justify-between text-[#464555]">
              <span>Meal Session:</span>
              <span className="font-bold text-[#0b1c30]">{selectedAttempt?.mealType}</span>
            </div>
            <div className="flex justify-between text-[#464555]">
              <span>Scanned By Staff:</span>
              <span className="font-bold text-[#0b1c30]">{selectedAttempt?.scannedByStaffName}</span>
            </div>
            <div className="flex justify-between text-[#464555]">
              <span>Timestamp:</span>
              <span className="font-mono font-bold text-[#0b1c30]">{selectedAttempt?.scannedAt}</span>
            </div>
          </div>

          <div className="p-3.5 bg-white border border-[#e2e8f0] rounded-xl space-y-1">
            <span className="font-bold text-[#0b1c30] block">System Audit Log Message:</span>
            <p className="text-xs text-[#464555]">{selectedAttempt?.message}</p>
          </div>
        </div>
      </Modal>
    </AdminShell>
  );
}
