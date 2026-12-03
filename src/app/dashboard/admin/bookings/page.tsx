'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { AdminShell } from '@/components/shells/AdminShell';
import { Card } from '@/components/ui/Card';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Search } from '@/components/ui/Search';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { formatDisplayDate, formatDisplayDateTime } from '@/lib/mealService';
import { Download, Eye, ChevronLeft, ChevronRight, CalendarCheck, RefreshCw, Calendar, Clock, CreditCard, User } from 'lucide-react';
import { exportToCsv } from '@/lib/exportUtils';

interface Booking {
  id: string;
  bookingRef: string;
  studentName: string;
  rollNumber: string;
  hostel: string;
  room?: string;
  roomNumber?: string;
  mealType: string;
  date: string;
  status: string;
  amountPaid: string | number;
  bookedAt?: string;
  activeMealDate?: string;
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [mealFilter, setMealFilter] = useState('ALL');
  const [tokenStatusFilter, setTokenStatusFilter] = useState('ALL');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  const getApiUrl = () =>
    (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/$/, '');

  const fetchBookings = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${getApiUrl()}/admin/bookings`);
      if (response.ok) {
        const data = await response.json();
        const list = Array.isArray(data?.data) ? data.data : [];
        setBookings(list);
      } else {
        setBookings([]);
      }
    } catch (err) {
      console.warn('[AdminBookingsPage] Error loading bookings:', err);
      setBookings([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const filtered = bookings.filter((b) => {
    const matchesSearch =
      (b.studentName || '').toLowerCase().includes(search.toLowerCase()) ||
      (b.rollNumber || '').toLowerCase().includes(search.toLowerCase()) ||
      (b.bookingRef || '').toLowerCase().includes(search.toLowerCase());
    const matchesMeal = mealFilter === 'ALL' || b.mealType === mealFilter;
    const matchesTokenStatus = tokenStatusFilter === 'ALL' || b.status === tokenStatusFilter;
    return matchesSearch && matchesMeal && matchesTokenStatus;
  });

  const handleExportCsv = () => {
    const now = new Date().toISOString().split('T')[0];
    exportToCsv({
      filename: `mess-bookings-${now}`,
      headers: ['Booking Ref', 'Student Name', 'Roll Number', 'Hostel', 'Room Number', 'Meal Session', 'Meal Date', 'Booked At', 'Amount Paid (₹)', 'Pass Status'],
      rows: filtered.map((b) => [
        b.bookingRef,
        b.studentName,
        b.rollNumber,
        b.hostel,
        b.roomNumber || b.room || 'N/A',
        b.mealType,
        b.date,
        b.bookedAt || '',
        b.amountPaid,
        b.status,
      ]),
    });
  };

  return (
    <AdminShell
      title="Meal Bookings Management"
      subtitle="View, filter, and export student meal booking records"
    >
      <Card className="space-y-4">
        {/* Search & Filter Controls Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="w-full sm:w-72">
            <Search
              value={search}
              onChange={setSearch}
              placeholder="Search by student, roll no, ref..."
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
            <div className="w-32">
              <Select
                value={mealFilter}
                onChange={(e) => setMealFilter(e.target.value)}
                options={[
                  { value: 'ALL', label: 'All Meals' },
                  { value: 'Breakfast', label: 'Breakfast' },
                  { value: 'Lunch', label: 'Lunch' },
                  { value: 'Snacks', label: 'Snacks' },
                  { value: 'Dinner', label: 'Dinner' },
                ]}
              />
            </div>
            <div className="w-36">
              <Select
                value={tokenStatusFilter}
                onChange={(e) => setTokenStatusFilter(e.target.value)}
                options={[
                  { value: 'ALL', label: 'All Pass Status' },
                  { value: 'Booked', label: 'Booked' },
                  { value: 'Consumed', label: 'Consumed' },
                  { value: 'Expired', label: 'Expired' },
                ]}
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
              onClick={fetchBookings}
              disabled={isLoading}
            >
              Refresh
            </Button>
            <Button variant="outline" size="md" leftIcon={<Download className="w-4 h-4" />} onClick={handleExportCsv} disabled={isLoading || filtered.length === 0}>
              Export CSV
            </Button>
          </div>
        </div>

        {/* Table View / Loading / Empty State */}
        {isLoading ? (
          <div className="p-8 text-center text-xs text-slate-500">Loading bookings...</div>
        ) : filtered.length > 0 ? (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Booking Ref</TableHead>
                  <TableHead>Student Details</TableHead>
                  <TableHead>Meal Session</TableHead>
                  <TableHead>Meal Serving Date</TableHead>
                  <TableHead>Booked At</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Pass Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="font-mono text-xs font-bold text-emerald-800">
                      {b.bookingRef}
                    </TableCell>
                    <TableCell>
                      <div className="font-bold text-slate-900">{b.studentName}</div>
                      <div className="text-xs text-slate-500">
                        {b.rollNumber} • {b.hostel}{b.roomNumber && b.roomNumber !== 'N/A' ? ` (Rm ${b.roomNumber})` : ''}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="primary" size="sm">{b.mealType}</Badge>
                    </TableCell>
                    <TableCell className="text-xs font-semibold text-slate-800">{formatDisplayDate(b.date)}</TableCell>
                    <TableCell className="text-xs text-slate-500 whitespace-nowrap">
                      {b.bookedAt ? formatDisplayDateTime(b.bookedAt) : '—'}
                    </TableCell>
                    <TableCell>
                      <span className="font-bold text-emerald-700 text-xs">₹{b.amountPaid} (Paid)</span>
                    </TableCell>
                    <TableCell>
                      {b.status === 'Booked' ? (
                        <Badge variant="secondary">Booked</Badge>
                      ) : b.status === 'Consumed' ? (
                        <Badge variant="neutral">Consumed</Badge>
                      ) : (
                        <Badge variant="error">Expired</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<Eye className="w-3.5 h-3.5" />}
                        onClick={() => setSelectedBooking(b)}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Pagination */}
            <div className="flex items-center justify-between pt-3 border-t border-[#e2e8f0] text-xs text-[#777587]">
              <span>Showing 1 to {filtered.length} of {filtered.length} records</span>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" disabled leftIcon={<ChevronLeft className="w-3.5 h-3.5" />}>
                  Previous
                </Button>
                <span className="font-bold text-[#0b1c30]">Page 1 of 1</span>
                <Button variant="outline" size="sm" disabled rightIcon={<ChevronRight className="w-3.5 h-3.5" />}>
                  Next
                </Button>
              </div>
            </div>
          </>
        ) : (
          <EmptyState
            icon={<CalendarCheck className="w-10 h-10" />}
            title="No Bookings Found"
            description={
              search
                ? `No booking matched your search query "${search}".`
                : 'No booking records are currently available.'
            }
            action={
              <Button
                variant="outline"
                size="sm"
                leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
                onClick={() => {
                  setSearch('');
                  setMealFilter('ALL');
                  setTokenStatusFilter('ALL');
                }}
              >
                Clear Search & Filters
              </Button>
            }
          />
        )}
      </Card>

      {/* Booking Details Modal */}
      <Modal
        isOpen={Boolean(selectedBooking)}
        onClose={() => setSelectedBooking(null)}
        title="Meal Pass Booking Details"
        maxWidth="md"
      >
        {selectedBooking && (
          <div className="space-y-4">
            <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-2.5 text-xs">
              <div className="flex justify-between items-center pb-2 border-b border-emerald-200/60">
                <span className="text-slate-500 font-semibold">Booking Reference:</span>
                <span className="font-mono font-bold text-slate-900 text-sm">{selectedBooking.bookingRef}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-semibold">Student Name:</span>
                <span className="font-bold text-slate-900">{selectedBooking.studentName}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-semibold">Roll Number:</span>
                <span className="font-mono text-slate-700">{selectedBooking.rollNumber}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-semibold">Hostel & Room:</span>
                <span className="text-slate-700">
                  {selectedBooking.hostel}{selectedBooking.roomNumber && selectedBooking.roomNumber !== 'N/A' ? ` • Room ${selectedBooking.roomNumber}` : ''}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-semibold">Meal Session:</span>
                <Badge variant="primary" size="sm">{selectedBooking.mealType}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-semibold">Meal Serving Date:</span>
                <span className="font-bold text-slate-900">{formatDisplayDate(selectedBooking.date)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-semibold">Booking Created Time:</span>
                <span className="font-semibold text-slate-900">
                  {selectedBooking.bookedAt ? formatDisplayDateTime(selectedBooking.bookedAt) : '—'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-semibold">Amount Paid:</span>
                <span className="font-bold text-emerald-700">₹{selectedBooking.amountPaid}</span>
              </div>
              <div className="flex justify-between items-center pt-1 border-t border-emerald-200/60">
                <span className="text-slate-500 font-semibold">Pass Status:</span>
                <Badge
                  variant={
                    selectedBooking.status === 'Booked'
                      ? 'secondary'
                      : selectedBooking.status === 'Consumed'
                        ? 'neutral'
                        : 'error'
                  }
                  size="sm"
                >
                  {selectedBooking.status}
                </Badge>
              </div>
            </div>

            <Button
              variant="outline"
              fullWidth
              size="md"
              onClick={() => setSelectedBooking(null)}
            >
              Close
            </Button>
          </div>
        )}
      </Modal>
    </AdminShell>
  );
}
