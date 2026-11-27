'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { StudentShell } from '@/components/shells/StudentShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Tabs } from '@/components/ui/Tabs';
import { Search } from '@/components/ui/Search';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useUserStore } from '@/store/useUserStore';
import { ArrowRight, CheckCircle2, XCircle, History, Loader2, RefreshCw, CalendarPlus } from 'lucide-react';

interface StudentBooking {
  id: string;
  mealBookingId: number;
  bookingRef: string;
  mealId: number;
  userId: number;
  mealType: string;
  date: string;
  activeMealDate: string;
  status: 'Booked' | 'Consumed' | 'Expired';
  tokenStatus: string;
  tokenHash: string | null;
  amountPaid: string | number;
  paymentStatus: string;
  bookedAt?: string;
  createdAt?: string;
}

export default function StudentHistoryPage() {
  const { user, isSynced } = useUserStore();
  const userId = user?.user_id ?? user?.userId ?? (user as any)?.id;

  const [bookings, setBookings] = useState<StudentBooking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  const getApiUrl = () =>
    (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/$/, '');

  const fetchHistory = useCallback(async (showRefreshing = false) => {
    if (!userId) {
      setIsLoading(false);
      return;
    }

    if (showRefreshing) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      const res = await fetch(`${getApiUrl()}/user/meal-bookings/history?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data?.bookings) ? data.bookings : [];
        setBookings(list);
      } else {
        setBookings([]);
      }
    } catch (err) {
      console.warn('[StudentHistoryPage] Error loading history:', err);
      setBookings([]);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!isSynced) return;
    fetchHistory();
  }, [isSynced, fetchHistory]);

  const filtered = bookings.filter((b) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      b.bookingRef.toLowerCase().includes(q) ||
      b.mealType.toLowerCase().includes(q) ||
      (b.date || '').includes(q);

    if (activeTab === 'booked') return matchesSearch && b.status === 'Booked';
    if (activeTab === 'consumed') return matchesSearch && b.status === 'Consumed';
    if (activeTab === 'expired') return matchesSearch && b.status === 'Expired';
    return matchesSearch;
  });

  const bookedCount = bookings.filter((b) => b.status === 'Booked').length;
  const consumedCount = bookings.filter((b) => b.status === 'Consumed').length;
  const expiredCount = bookings.filter((b) => b.status === 'Expired').length;

  return (
    <StudentShell title="Booking History" showBack>
      <div className="space-y-4 pb-8">
        {/* Search & Refresh Bar */}
        <div className="flex gap-2 items-center">
          <div className="flex-1">
            <Search
              value={search}
              onChange={setSearch}
              placeholder="Search by meal, ref, date..."
            />
          </div>
          <Button
            variant="outline"
            size="md"
            onClick={() => fetchHistory(true)}
            disabled={isLoading || isRefreshing}
            leftIcon={<RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />}
            className="shrink-0"
          >
            Refresh
          </Button>
        </div>

        {/* Filter Tabs */}
        <Tabs
          tabs={[
            { id: 'all', label: 'All', count: bookings.length },
            { id: 'booked', label: 'Active', count: bookedCount },
            { id: 'consumed', label: 'Consumed', count: consumedCount },
            { id: 'expired', label: 'Expired', count: expiredCount },
          ]}
          activeTab={activeTab}
          onChange={setActiveTab}
        />

        {/* Loading state */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            <p className="text-sm text-slate-500 font-medium">Loading your booking history...</p>
          </div>
        ) : filtered.length > 0 ? (
          /* Bookings List */
          <div className="space-y-3">
            {filtered.map((b) => (
              <Card key={b.mealBookingId} className="hover:border-slate-300 transition-all p-4 bg-white border-slate-200 shadow-xs">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="primary" size="sm">
                        {b.mealType}
                      </Badge>
                      <span className="text-xs text-slate-500 font-medium">{b.date}</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">{b.mealType} Meal Pass</h3>
                    <p className="text-xs text-slate-500 font-mono">Ref: {b.bookingRef}</p>
                    <div className="flex items-center gap-2 pt-1 text-xs">
                      <span className="font-semibold text-slate-900">Paid: ₹{b.amountPaid}</span>
                      <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-50 border border-emerald-200/60 px-1.5 py-0.5 rounded">
                        Paid Online
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    {b.status === 'Booked' ? (
                      <Badge variant="secondary">Active Pass</Badge>
                    ) : b.status === 'Consumed' ? (
                      <Badge variant="neutral" icon={<CheckCircle2 className="w-3 h-3 text-emerald-600" />}>
                        Consumed
                      </Badge>
                    ) : (
                      <Badge variant="error" icon={<XCircle className="w-3 h-3 text-red-500" />}>
                        Expired
                      </Badge>
                    )}

                    <Link href={`/dashboard/student/booking-details?mealBookingId=${b.mealBookingId}`}>
                      <Button size="sm" variant="outline" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                        Details
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : bookings.length === 0 ? (
          /* No bookings at all for this student */
          <EmptyState
            icon={<History className="w-10 h-10 text-slate-400" />}
            title="No Meal Bookings Yet"
            description="You have not booked any meals yet. Book your meal passes in advance to dine in the hostel mess."
            action={
              <Link href="/dashboard/student/book">
                <Button size="sm" variant="primary" leftIcon={<CalendarPlus className="w-4 h-4" />}>
                  Book a Meal Pass
                </Button>
              </Link>
            }
          />
        ) : (
          /* Filtered search has 0 results */
          <EmptyState
            icon={<History className="w-10 h-10 text-slate-400" />}
            title="No Bookings Found"
            description={search ? `No booking history matches your query "${search}".` : `No bookings in the "${activeTab}" category.`}
            action={
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setSearch('');
                  setActiveTab('all');
                }}
              >
                Reset Filters
              </Button>
            }
          />
        )}
      </div>
    </StudentShell>
  );
}
