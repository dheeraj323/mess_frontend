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
import { Download, Eye, ChevronLeft, ChevronRight, CalendarCheck, RefreshCw } from 'lucide-react';

interface Booking {
  id: string;
  bookingRef: string;
  studentName: string;
  rollNumber: string;
  hostel: string;
  mealType: string;
  date: string;
  status: string;
  amountPaid: string | number;
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [mealFilter, setMealFilter] = useState('ALL');
  const [tokenStatusFilter, setTokenStatusFilter] = useState('ALL');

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
            <Button variant="outline" size="md" leftIcon={<Download className="w-4 h-4" />}>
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
                  <TableHead>Date</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Pass Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="font-mono text-xs font-bold text-[#3525cd]">
                      {b.bookingRef}
                    </TableCell>
                    <TableCell>
                      <div className="font-bold text-[#0b1c30]">{b.studentName}</div>
                      <div className="text-xs text-[#777587]">{b.rollNumber} • {b.hostel}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="primary" size="sm">{b.mealType}</Badge>
                    </TableCell>
                    <TableCell className="text-xs text-[#464555]">{b.date}</TableCell>
                    <TableCell>
                      <span className="font-bold text-[#006c49] text-xs">₹{b.amountPaid} (Paid)</span>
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
                      <Button variant="ghost" size="sm" leftIcon={<Eye className="w-3.5 h-3.5" />}>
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
    </AdminShell>
  );
}
